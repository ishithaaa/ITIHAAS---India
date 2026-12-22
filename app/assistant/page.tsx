"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

type ChatMessage = {
    role: "user" | "assistant";
    content: string;
};

type ChatConversation = {
    id: string;
    title: string;
    updated_at: string;
};

export default function AssistantPage() {
    const router = useRouter();
    const supabase = useMemo(() => createClient(), []);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [userId, setUserId] = useState<string | null>(null);
    const [conversations, setConversations] = useState<ChatConversation[]>([]);
    const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [historyReady, setHistoryReady] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [deletingConversationId, setDeletingConversationId] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        const loadHistory = async () => {
            try {
                const {
                    data: { user },
                    error: authError,
                } = await supabase.auth.getUser();

                if (cancelled) return;

                if (authError) {
                    if (authError.message.toLowerCase().includes("session missing")) {
                        router.replace("/login");
                    } else {
                        console.error("Could not verify chat user:", authError);
                        setError("Couldn't verify your account. Please sign in again.");
                    }
                    return;
                }

                if (!user) {
                    router.replace("/login");
                    return;
                }

                setUserId(user.id);

                const { data: savedConversations, error: conversationsError } =
                    await supabase
                        .from("chat_conversations")
                        .select("id, title, updated_at")
                        .eq("user_id", user.id)
                        .order("updated_at", { ascending: false });

                if (cancelled) return;

                if (conversationsError) {
                    console.error("Could not load chat history:", conversationsError);
                    setError(
                        "Chat history isn't set up yet. Run supabase/chat-history.sql in your Supabase SQL Editor."
                    );
                    return;
                }

                const loadedConversations =
                    (savedConversations ?? []) as ChatConversation[];
                setConversations(loadedConversations);
                setHistoryReady(true);

                const latestConversation = loadedConversations[0];
                if (latestConversation) {
                    const { data: savedMessages, error: messagesError } =
                        await supabase
                            .from("chat_messages")
                            .select("role, content")
                            .eq("conversation_id", latestConversation.id)
                            .eq("user_id", user.id)
                            .order("created_at", { ascending: true });

                    if (cancelled) return;

                    if (messagesError) {
                        console.error("Could not load chat messages:", messagesError);
                        setError("Couldn't load this conversation. Please try again.");
                    } else {
                        setActiveConversationId(latestConversation.id);
                        setMessages((savedMessages ?? []) as ChatMessage[]);
                    }
                }
            } catch (loadError) {
                console.error("Could not initialize chat history:", loadError);
                if (!cancelled) {
                    setError("Couldn't load chat history. Please refresh and try again.");
                }
            } finally {
                if (!cancelled) setHistoryLoading(false);
            }
        };

        void loadHistory();

        return () => {
            cancelled = true;
        };
    }, [router, supabase]);

    function startNewChat() {
        setError("");
        setMessage("");
        setMessages([]);
        setActiveConversationId(null);
    }

    async function openConversation(conversation: ChatConversation) {
        if (!userId || loading || historyLoading || deletingConversationId) return;

        setError("");
        setHistoryLoading(true);
        setMessages([]);
        setActiveConversationId(conversation.id);

        try {
            const { data: savedMessages, error: messagesError } = await supabase
                .from("chat_messages")
                .select("role, content")
                .eq("conversation_id", conversation.id)
                .eq("user_id", userId)
                .order("created_at", { ascending: true });

            if (messagesError) throw messagesError;

            setMessages((savedMessages ?? []) as ChatMessage[]);
        } catch (loadError) {
            console.error("Could not load chat conversation:", loadError);
            setError("Couldn't load this conversation. Please try again.");
        } finally {
            setHistoryLoading(false);
        }
    }

    async function deleteConversation(conversation: ChatConversation) {
        if (!userId || loading || historyLoading || deletingConversationId) return;

        const confirmed = window.confirm(
            `Delete "${conversation.title}" and all its messages? This cannot be undone.`
        );
        if (!confirmed) return;

        setError("");
        setDeletingConversationId(conversation.id);

        try {
            const { error: deleteError } = await supabase
                .from("chat_conversations")
                .delete()
                .eq("id", conversation.id)
                .eq("user_id", userId);

            if (deleteError) throw deleteError;

            setConversations((current) =>
                current.filter((item) => item.id !== conversation.id)
            );

            if (activeConversationId === conversation.id) {
                setActiveConversationId(null);
                setMessages([]);
            }
        } catch (deleteError) {
            console.error("Could not delete chat:", deleteError);
            setError("Couldn't delete this conversation. Please try again.");
        } finally {
            setDeletingConversationId(null);
        }
    }

    async function sendMessage(question?: string) {
        const text = (question ?? message).trim();

        if (!text || loading || historyLoading || !historyReady || !userId) return;

        const previousMessages = messages;

        setMessages((previous) => [
            ...previous,
            { role: "user", content: text },
        ]);

        setMessage("");
        setError("");
        setLoading(true);

        try {
            let conversationId = activeConversationId;

            if (!conversationId) {
                const title = text.length > 60 ? `${text.slice(0, 57)}...` : text;
                const { data: conversation, error: createError } = await supabase
                    .from("chat_conversations")
                    .insert({ user_id: userId, title })
                    .select("id, title, updated_at")
                    .single();

                if (createError) throw createError;
                if (!conversation) throw new Error("Couldn't create a new chat.");

                conversationId = conversation.id;
                setActiveConversationId(conversationId);
                setConversations((current) => [
                    conversation as ChatConversation,
                    ...current.filter((item) => item.id !== conversationId),
                ]);
            }

            const { error: saveUserError } = await supabase
                .from("chat_messages")
                .insert({
                    conversation_id: conversationId,
                    user_id: userId,
                    role: "user",
                    content: text,
                });

            if (saveUserError) throw saveUserError;

            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    message: text,
                    history: previousMessages.slice(-12),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to get a response.");
            }

            const assistantMessage: ChatMessage = {
                role: "assistant",
                content: data.reply,
            };

            setMessages((previous) => [
                ...previous,
                assistantMessage,
            ]);

            const { error: saveAssistantError } = await supabase
                .from("chat_messages")
                .insert({
                    conversation_id: conversationId,
                    user_id: userId,
                    role: "assistant",
                    content: assistantMessage.content,
                });

            if (saveAssistantError) {
                console.error("Could not save assistant reply:", saveAssistantError);
                setError("The reply was generated, but couldn't be saved to chat history.");
                return;
            }

            const updatedAt = new Date().toISOString();
            const { error: updateConversationError } = await supabase
                .from("chat_conversations")
                .update({ updated_at: updatedAt })
                .eq("id", conversationId)
                .eq("user_id", userId);

            if (updateConversationError) {
                console.error("Could not update chat activity:", updateConversationError);
                setError("Your reply was saved, but the chat history order couldn't be updated.");
                return;
            }

            setConversations((current) =>
                current
                    .map((conversation) =>
                        conversation.id === conversationId
                            ? { ...conversation, updated_at: updatedAt }
                            : conversation
                    )
                    .sort(
                        (first, second) =>
                            new Date(second.updated_at).getTime() -
                            new Date(first.updated_at).getTime()
                    )
            );
        } catch (err) {
            console.error("Chat request failed:", err);
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    const suggestedQuestions = [
        "Tell me about the history of Hampi",
        "What is the best time to visit Hampi?",
        "What is Dravidian architecture?",
        "Who built the Taj Mahal?",
        "What makes Hoysala temples unique?",
    ];

    return (
        <main className="heritage-page heritage-page--crimson min-h-screen text-[#F5EFE3]">

            {/* NAVBAR */}
            <nav className="border-b border-[#B08A4A]/30 px-6 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">

                    <button
                        onClick={() => router.push("/explore")}
                        className="font-serif text-2xl tracking-wide text-[#D5AF62]"
                    >
                        ITIHAAS
                    </button>

                    <div className="hidden items-center gap-7 text-sm md:flex">
                        <button onClick={() => router.push("/explore")} className="hover:text-[#B83268]">
                            Explore
                        </button>

                        <button onClick={() => router.push("/search")} className="hover:text-[#B83268]">
                            Search
                        </button>

                        <button onClick={() => router.push("/favourites")} className="hover:text-[#B83268]">
                            Favourites
                        </button>

                        <button onClick={() => router.push("/recommendations")} className="hover:text-[#B83268]">
                            Recommendations
                        </button>

                        <span className="font-semibold text-[#D5AF62]">
                            Assistant
                        </span>
                    </div>

                    <button
                        onClick={async () => {
                            await supabase.auth.signOut();
                            router.push("/login");
                        }}
                        className="rounded-full border border-[#D5AF62]/50 px-5 py-2 text-sm text-[#D5AF62] hover:border-[#D5AF62] hover:text-[#FFF7E8]"
                    >
                        Logout
                    </button>

                </div>
            </nav>

            {/* CHAT PAGE */}
            <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-4 py-8 lg:flex-row lg:items-start lg:px-8">

                <aside
                    aria-label="Chat history"
                    className="w-full shrink-0 rounded-2xl border border-[#B08A4A]/40 bg-[#F5EFE3] p-4 text-[#291522] lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:w-72"
                >
                    <button
                        type="button"
                        onClick={startNewChat}
                        disabled={loading || historyLoading || deletingConversationId !== null}
                        className="w-full rounded-xl bg-[#541B35] px-4 py-3 text-left text-sm text-[#F5EFE3] transition hover:bg-[#B83268] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        + New chat
                    </button>

                    <h2 className="mb-3 mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#9A493C]">
                        Recent chats
                    </h2>

                    <div className="max-h-44 space-y-2 overflow-y-auto lg:max-h-[calc(100vh-13rem)]">
                        {historyLoading ? (
                            <p className="px-3 py-2 text-sm text-[#291522]/55">
                                Loading your chats...
                            </p>
                        ) : conversations.length === 0 ? (
                            <p className="px-3 py-2 text-sm text-[#291522]/55">
                                Your conversations will appear here.
                            </p>
                        ) : (
                            conversations.map((conversation) => (
                                <div key={conversation.id} className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => void openConversation(conversation)}
                                        disabled={loading || historyLoading || deletingConversationId !== null}
                                        className={`min-w-0 flex-1 rounded-xl px-3 py-3 text-left transition disabled:cursor-wait disabled:opacity-60 ${
                                            conversation.id === activeConversationId
                                                ? "bg-[#B83268]/10 text-[#541B35]"
                                                : "text-[#291522]/75 hover:bg-[#B83268]/5"
                                        }`}
                                    >
                                        <span className="block truncate text-sm">
                                            {conversation.title}
                                        </span>
                                        <span className="mt-1 block text-[10px] text-[#291522]/45">
                                            {new Date(conversation.updated_at).toLocaleDateString()}
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => void deleteConversation(conversation)}
                                        disabled={loading || historyLoading || deletingConversationId !== null}
                                        aria-label={`Delete ${conversation.title}`}
                                        title="Delete chat"
                                        className="shrink-0 rounded-lg p-2 text-[#291522]/45 transition hover:bg-red-100 hover:text-red-700 disabled:cursor-wait disabled:opacity-40"
                                    >
                                        <svg
                                            aria-hidden="true"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.8"
                                            className="h-4 w-4"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" />
                                        </svg>
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </aside>

                <section className="min-w-0 flex-1 px-1 py-4 md:py-8">

                {/* HEADING */}
                <div className="text-center">

                    <p className="text-xs uppercase tracking-[0.3em] text-[#D5AF62]">
                        Your Cultural Companion
                    </p>

                    <h1 className="mt-4 font-serif text-4xl text-[#FFF7E8] md:text-6xl">
                        Ask ITIHAAS
                    </h1>

                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#F5EFE3]/75 md:text-base">
                        Discover the stories behind India&apos;s monuments, ancient
                        civilizations, architecture and living traditions, and get practical
                        tips for planning your visits.
                    </p>

                    <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#B08A4A]/40 bg-[#F5EFE3] px-4 py-2 text-xs text-[#541B35]">
                        <span className="h-2 w-2 rounded-full bg-[#B83268]" />
                        Dedicated exclusively to Indian heritage
                    </div>

                </div>

                {/* CHAT WINDOW */}
                <div className="mt-12 overflow-hidden rounded-2xl border border-[#B08A4A]/40 bg-[#FBF8F1] text-[#291522] shadow-sm">

                    {/* CHAT HEADER */}
                    <div className="flex items-center gap-4 border-b border-[#B08A4A]/25 bg-[#291522] px-6 py-5 text-[#F5EFE3]">

                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#B83268]/30 text-2xl">
                            🏛️
                        </div>

                        <div>
                            <h2 className="font-serif text-xl">
                                Heritage Assistant
                            </h2>

                            <p className="mt-1 text-xs text-[#F5EFE3]/65">
                                Indian history · Monuments · Culture · Architecture
                            </p>
                        </div>

                    </div>

                    {/* CONVERSATION */}

                    <div className="min-h-[300px] px-5 py-8 md:px-8">

                        {messages.length === 0 ? (
                            <div className="flex items-start gap-3">

                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#541B35] text-sm text-white">
                                    I
                                </div>

                                <div className="max-w-xl rounded-2xl rounded-tl-sm border border-[#B08A4A]/20 bg-[#F5EFE3] px-5 py-4">

                                    <p className="text-sm leading-7">
                                        Namaste! Welcome to ITIHAAS. 🙏
                                    </p>

                                    <p className="mt-2 text-sm leading-7 text-[#291522]/70">
                                        I&apos;m here to help you explore India&apos;s monuments,
                                        history, architecture, art, cultural heritage and visitor tips.
                                    </p>

                                    <p className="mt-3 text-sm font-medium text-[#541B35]">
                                        What would you like to discover?
                                    </p>

                                </div>

                            </div>
                        ) : (
                            <div className="space-y-6">

                                {messages.map((item, index) => (
                                    <div
                                        key={`${index}-${item.role}`}
                                        className={`flex items-start gap-3 ${item.role === "user"
                                            ? "justify-end"
                                            : "justify-start"
                                            }`}
                                    >

                                        {item.role === "assistant" && (
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#541B35] text-sm text-white">
                                                I
                                            </div>
                                        )}

                                        <div
                                            className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-5 py-4 text-sm leading-7 ${item.role === "user"
                                                ? "rounded-tr-sm bg-[#541B35] text-[#F5EFE3]"
                                                : "rounded-tl-sm border border-[#B08A4A]/20 bg-[#F5EFE3] text-[#291522]"
                                                }`}
                                        >
                                            {item.content}
                                        </div>

                                    </div>
                                ))}

                            </div>
                        )}

                        {loading && (
                            <div className="mt-6 flex items-center gap-3 text-sm text-[#541B35]/70">

                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#541B35] text-white">
                                    I
                                </div>

                                <p>Exploring India&apos;s heritage...</p>

                            </div>
                        )}

                        {error && (
                            <p className="mt-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {error}
                            </p>
                        )}

                        {/* SUGGESTIONS */}

                        {messages.length === 0 && (
                            <div className="mt-10">

                                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#9A493C]">
                                    Explore these questions
                                </p>

                                <div className="grid gap-3 sm:grid-cols-2">

                                    {suggestedQuestions.map((question) => (
                                        <button
                                            key={question}
                                            onClick={() => void sendMessage(question)}
                                            disabled={loading || historyLoading || !historyReady}
                                            className="rounded-xl border border-[#B08A4A]/30 bg-white/50 px-5 py-4 text-left text-sm leading-6 transition hover:border-[#B83268]/50 hover:bg-[#B83268]/5 disabled:opacity-50"
                                        >
                                            <span className="mr-2 text-[#B83268]">
                                                ↗
                                            </span>

                                            {question}
                                        </button>
                                    ))}

                                </div>

                            </div>
                        )}

                    </div>

                    {/* MESSAGE INPUT */}
                    <div className="border-t border-[#B08A4A]/25 bg-[#FBF8F1] p-5 md:p-6">

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                void sendMessage();
                            }}
                            className="flex items-center gap-3 rounded-xl border border-[#B08A4A]/40 bg-white px-4 py-3 focus-within:border-[#B83268]"
                        >

                            <input
                                type="text"
                                value={message}
                                onChange={(event) => setMessage(event.target.value)}
                                placeholder="Ask about a heritage site or plan a visit..."
                                disabled={!historyReady || historyLoading}
                                className="min-w-0 flex-1 bg-transparent text-sm text-[#291522] outline-none placeholder:text-[#291522]/40"
                            />

                            <button
                                type="submit"
                                disabled={!message.trim() || loading || historyLoading || !historyReady}
                                className="rounded-lg bg-[#541B35] px-5 py-3 text-sm text-[#F5EFE3] transition hover:bg-[#B83268] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {loading ? "Thinking..." : "Send →"}
                            </button>

                        </form>

                        <p className="mt-3 text-center text-[10px] leading-5 text-[#291522]/45">
                            ITIHAAS is designed to answer questions about Indian heritage only.
                        </p>

                    </div>

                </div>

                </section>
            </div>

            {/* FOOTER */}
            <footer className="border-t border-[#B08A4A]/30 px-6 py-6 text-center text-xs text-[#F5EFE3]/70">
                ITIHAAS · Preserving India&apos;s heritage through technology
            </footer>

        </main>
    );
}


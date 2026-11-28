"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AssistantPage() {
    const router = useRouter();
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState<
        { role: "user" | "assistant"; content: string }[]
    >([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    async function sendMessage(question?: string) {
        const text = (question ?? message).trim();

        if (!text || loading) return;

        setMessages((previous) => [
            ...previous,
            { role: "user", content: text },
        ]);

        setMessage("");
        setError("");
        setLoading(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message: text }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to get a response.");
            }

            setMessages((previous) => [
                ...previous,
                {
                    role: "assistant",
                    content: data.reply,
                },
            ]);
        } catch (err) {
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
        "What is Dravidian architecture?",
        "Who built the Taj Mahal?",
        "What makes Hoysala temples unique?",
    ];

    return (
        <main className="min-h-screen bg-[#F5EFE3] text-[#291522]">

            {/* NAVBAR */}
            <nav className="border-b border-[#B08A4A]/30 bg-[#F5EFE3] px-6 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">

                    <button
                        onClick={() => router.push("/explore")}
                        className="font-serif text-2xl tracking-wide text-[#541B35]"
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

                        <span className="font-semibold text-[#B83268]">
                            Assistant
                        </span>
                    </div>

                    <button
                        onClick={async () => {
                            const { createClient } = await import("@/lib/supabase");
                            const supabase = createClient();
                            await supabase.auth.signOut();
                            router.push("/login");
                        }}
                        className="rounded-full border border-[#541B35]/20 px-5 py-2 text-sm text-[#541B35] hover:border-[#B83268]"
                    >
                        Logout
                    </button>

                </div>
            </nav>

            {/* CHAT PAGE */}
            <section className="mx-auto max-w-5xl px-5 py-12 md:py-16">

                {/* HEADING */}
                <div className="text-center">

                    <p className="text-xs uppercase tracking-[0.3em] text-[#B83268]">
                        Your Cultural Companion
                    </p>

                    <h1 className="mt-4 font-serif text-4xl text-[#541B35] md:text-6xl">
                        Ask ITIHAAS
                    </h1>

                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#291522]/65 md:text-base">
                        Discover the stories behind India's monuments, ancient
                        civilizations, architecture and living traditions.
                    </p>

                    <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#B08A4A]/30 bg-white/40 px-4 py-2 text-xs text-[#541B35]">
                        <span className="h-2 w-2 rounded-full bg-[#B83268]" />
                        Dedicated exclusively to Indian heritage
                    </div>

                </div>

                {/* CHAT WINDOW */}
                <div className="mt-12 overflow-hidden rounded-2xl border border-[#B08A4A]/30 bg-white/50 shadow-sm">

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
                                        I'm here to help you explore India's monuments,
                                        history, architecture, art and cultural heritage.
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

                                <p>Exploring India's heritage...</p>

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
                                            disabled={loading || !message.trim()}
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
                                placeholder="Ask about Indian heritage..."
                                className="min-w-0 flex-1 bg-transparent text-sm text-[#291522] outline-none placeholder:text-[#291522]/40"
                            />

                            <button
                                type="submit"
                                disabled={!message.trim() || loading}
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

            {/* FOOTER */}
            <footer className="border-t border-[#B08A4A]/25 px-6 py-6 text-center text-xs text-[#291522]/50">
                ITIHAAS · Preserving India's heritage through technology
            </footer>

        </main>
    );
}
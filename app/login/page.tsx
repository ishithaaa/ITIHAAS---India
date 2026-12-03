"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import SignInArtworkBackdrop from "@/components/SignInArtworkBackdrop";

export default function LoginPage() {
    const router = useRouter();
    const supabase = createClient();

    const [mode, setMode] = useState<"signin" | "signup">("signin");

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const switchMode = (newMode: "signin" | "signup") => {
        setMode(newMode);
        setError("");
        setSuccess("");
        setPassword("");
        setConfirmPassword("");
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        // =========================
        // SIGN IN
        // =========================
        if (mode === "signin") {
            const { error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password,
            });

            if (error) {
                setError(
                    "Email or password is incorrect. Please check your details and try again."
                );
                setLoading(false);
                return;
            }

            router.push("/explore");
            router.refresh();
            return;
        }

        // =========================
        // SIGN UP VALIDATION
        // =========================

        if (!name.trim()) {
            setError("Please enter your full name.");
            setLoading(false);
            return;
        }

        if (!email.trim()) {
            setError("Please enter your email address.");
            setLoading(false);
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            setLoading(false);
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            setLoading(false);
            return;
        }

        // =========================
        // CREATE ACCOUNT
        // =========================

        const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
                data: {
                    full_name: name.trim(),
                },
            },
        });

        if (error) {
            if (
                error.message.toLowerCase().includes("already") ||
                error.message.toLowerCase().includes("registered")
            ) {
                setError(
                    "An account with this email already exists. Please sign in instead."
                );
            } else {
                setError(error.message);
            }

            setLoading(false);
            return;
        }

        setSuccess(
            data.session
                ? "Account created successfully! You can sign in now."
                : "Account created successfully! Check your email to confirm your account before you sign in."
        );

        setName("");
        setPassword("");
        setConfirmPassword("");
        setMode("signin");

        setLoading(false);
    };

    return (
        <main className="heritage-page min-h-screen bg-[#F5EFE3] text-[#291522]">

            {/* NAVBAR */}
            <nav className="border-b border-[#B08A4A]/30 px-8 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <Link
                        href="/"
                        className="font-serif text-2xl tracking-wide text-[#541B35]"
                    >
                        ITIHAAS
                    </Link>

                    <Link
                        href="/"
                        className="text-sm text-[#541B35] hover:text-[#B83268]"
                    >
                        ← Back to Home
                    </Link>
                </div>
            </nav>

            {/* MAIN */}
            <section className="flex min-h-[calc(100vh-81px)] items-center justify-center px-6 py-12">

                <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-[#B08A4A]/30 bg-[#F5EFE3] shadow-2xl md:grid-cols-2">

                    {/* LEFT SIDE */}
                    <div className="relative flex min-h-[600px] flex-col justify-between overflow-hidden bg-[#4A0D20] p-10 text-[#F5EFE3]">

                        <SignInArtworkBackdrop />

                        <div className="relative z-10">
                            <p className="mb-6 text-xs uppercase tracking-[0.3em] text-[#C8B7C9]">
                                The Heritage Archive
                            </p>

                            <h1 className="max-w-md font-serif text-5xl leading-tight">
                                Your journey
                                <br />
                                begins here.
                            </h1>

                            <p className="mt-6 max-w-sm text-sm leading-7 text-[#F5EFE3]/75">
                                Explore India's heritage, discover forgotten
                                stories and journey through centuries of
                                architecture and culture.
                            </p>
                        </div>

                        <div className="relative z-10 border-t border-[#B08A4A]/40 pt-5">
                            <p className="font-serif text-lg italic text-[#C8B7C9]">
                                "Every monument has a story."
                            </p>
                        </div>
                    </div>

                    {/* RIGHT SIDE */}
                    <div className="p-8 sm:p-12">

                        {/* MODE SWITCH */}
                        <div className="mb-8 flex rounded-full border border-[#541B35]/20 bg-[#C8B7C9]/20 p-1">

                            <button
                                type="button"
                                onClick={() => switchMode("signin")}
                                className={`flex-1 rounded-full px-5 py-3 text-sm transition ${mode === "signin"
                                        ? "bg-[#541B35] text-[#F5EFE3]"
                                        : "text-[#541B35] hover:bg-[#C8B7C9]/40"
                                    }`}
                            >
                                Sign In
                            </button>

                            <button
                                type="button"
                                onClick={() => switchMode("signup")}
                                className={`flex-1 rounded-full px-5 py-3 text-sm transition ${mode === "signup"
                                        ? "bg-[#541B35] text-[#F5EFE3]"
                                        : "text-[#541B35] hover:bg-[#C8B7C9]/40"
                                    }`}
                            >
                                Create Account
                            </button>

                        </div>

                        {/* HEADING */}
                        <div className="mb-8">
                            <p className="mb-2 text-xs uppercase tracking-[0.25em] text-[#B83268]">
                                {mode === "signin"
                                    ? "Welcome back"
                                    : "Begin your journey"}
                            </p>

                            <h2 className="font-serif text-4xl text-[#291522]">
                                {mode === "signin"
                                    ? "Enter the Archive"
                                    : "Create your account"}
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-[#291522]/60">
                                {mode === "signin"
                                    ? "Sign in to continue exploring India's heritage."
                                    : "Create an account to save and personalize your heritage journey."}
                            </p>
                        </div>

                        {/* ERROR */}
                        {error && (
                            <div className="mb-5 rounded-lg border border-[#9A493C]/30 bg-[#9A493C]/10 px-4 py-3 text-sm text-[#9A493C]">
                                {error}
                            </div>
                        )}

                        {/* SUCCESS */}
                        {success && (
                            <div
                                role="status"
                                aria-live="polite"
                                className="mb-5 rounded-lg border border-[#B08A4A]/40 bg-[#B08A4A]/10 px-4 py-3 text-sm text-[#541B35]"
                            >
                                {success}
                            </div>
                        )}

                        {/* FORM */}
                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* NAME — SIGN UP ONLY */}
                            {mode === "signup" && (
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[#291522]">
                                        Full Name
                                    </label>

                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) =>
                                            setName(e.target.value)
                                        }
                                        placeholder="Your name"
                                        className="w-full rounded-lg border border-[#541B35]/20 bg-white/50 px-4 py-3 text-sm outline-none transition placeholder:text-[#291522]/35 focus:border-[#B83268] focus:ring-1 focus:ring-[#B83268]"
                                    />
                                </div>
                            )}

                            {/* EMAIL */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#291522]">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    placeholder="you@example.com"
                                    required
                                    className="w-full rounded-lg border border-[#541B35]/20 bg-white/50 px-4 py-3 text-sm outline-none transition placeholder:text-[#291522]/35 focus:border-[#B83268] focus:ring-1 focus:ring-[#B83268]"
                                />
                            </div>

                            {/* PASSWORD */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[#291522]">
                                    Password
                                </label>

                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="••••••••"
                                    required
                                    className="w-full rounded-lg border border-[#541B35]/20 bg-white/50 px-4 py-3 text-sm outline-none transition placeholder:text-[#291522]/35 focus:border-[#B83268] focus:ring-1 focus:ring-[#B83268]"
                                />
                            </div>

                            {/* CONFIRM PASSWORD */}
                            {mode === "signup" && (
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[#291522]">
                                        Confirm Password
                                    </label>

                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) =>
                                            setConfirmPassword(e.target.value)
                                        }
                                        placeholder="••••••••"
                                        required
                                        className="w-full rounded-lg border border-[#541B35]/20 bg-white/50 px-4 py-3 text-sm outline-none transition placeholder:text-[#291522]/35 focus:border-[#B83268] focus:ring-1 focus:ring-[#B83268]"
                                    />
                                </div>
                            )}

                            {/* SUBMIT */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-lg bg-[#541B35] px-5 py-3.5 text-sm font-medium text-[#F5EFE3] transition hover:bg-[#B83268] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? "Please wait..."
                                    : mode === "signin"
                                        ? "Enter the Archive →"
                                        : "Create Account"}
                            </button>

                        </form>

                        {/* SWITCH TEXT */}
                        <p className="mt-7 text-center text-sm text-[#291522]/60">

                            {mode === "signin" ? (
                                <>
                                    Don't have an account?{" "}
                                    <button
                                        type="button"
                                        onClick={() => switchMode("signup")}
                                        className="font-medium text-[#B83268] hover:underline"
                                    >
                                        Create one
                                    </button>
                                </>
                            ) : (
                                <>
                                    Already have an account?{" "}
                                    <button
                                        type="button"
                                        onClick={() => switchMode("signin")}
                                        className="font-medium text-[#B83268] hover:underline"
                                    >
                                        Sign in
                                    </button>
                                </>
                            )}

                        </p>

                        {/* SECURITY */}
                        <p className="mt-8 text-center text-xs text-[#291522]/40">
                            Secure access • Powered by Supabase
                        </p>

                    </div>
                </div>
            </section>
        </main>
    );
}
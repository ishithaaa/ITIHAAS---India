"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"signin" | "signup">("signin");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function switchMode(newMode: "signin" | "signup") {
    setMode(newMode);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    const supabase = createClient();

    /* =====================================================
       SIGN IN
       ===================================================== */

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError("Invalid email or password. Please try again.");
        setLoading(false);
        return;
      }

      router.push("/explore");
      router.refresh();

      return;
    }

    /* =====================================================
       SIGN UP
       ===================================================== */

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(
      "Your account has been created successfully. You can now sign in."
    );

    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");

    setLoading(false);

    setTimeout(() => {
      setMode("signin");
      setSuccess("");
    }, 1800);
  }

  return (
    <main className="min-h-screen bg-[#F5EFE3] text-[#291522]">

      {/* =====================================================
                NAVBAR
               ===================================================== */}

      <header className="border-b border-[#291522]/15 bg-[#F5EFE3]">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-5">

          <Link
            href="/"
            className="font-serif text-2xl tracking-[0.35em] text-[#541B35]"
          >
            ITIHAAS
          </Link>

          <Link
            href="/"
            className="text-sm text-[#541B35] transition-colors hover:text-[#B83268]"
          >
            ← Back to Home
          </Link>

        </div>

      </header>


      {/* =====================================================
                AUTHENTICATION AREA
               ===================================================== */}

      <section className="flex min-h-[calc(100vh-81px)] items-center justify-center px-6 py-16">

        <div className="grid w-full max-w-5xl overflow-hidden border border-[#291522]/10 bg-[#EFE5D5] shadow-2xl md:grid-cols-2">


          {/* =================================================
                        LEFT SIDE
                       ================================================= */}

          <div className="relative hidden min-h-[650px] bg-[#541B35] md:block">

            <div className="absolute inset-8 border border-[#F5EFE3]/25" />

            <div className="relative flex h-full flex-col justify-between p-14 text-[#F5EFE3]">

              <div>

                <p className="text-xs uppercase tracking-[0.35em] text-[#C8B7C9]">
                  The Archive
                </p>

                <h2 className="mt-8 font-serif text-6xl leading-[0.95]">

                  {mode === "signin" ? (
                    <>
                      Your
                      <br />
                      journey
                      <br />
                      begins
                      <br />
                      here.
                    </>
                  ) : (
                    <>
                      Begin
                      <br />
                      your
                      <br />
                      journey
                      <br />
                      here.
                    </>
                  )}

                </h2>

              </div>


              <div>

                <p className="font-serif text-2xl italic text-[#E6B2C8]">
                  India • History • Culture
                </p>

                <p className="mt-4 max-w-xs text-sm leading-6 text-[#F5EFE3]/60">
                  Enter the ITIHAAS archive and begin
                  exploring the heritage of India.
                </p>

              </div>

            </div>

          </div>


          {/* =================================================
                        RIGHT SIDE
                       ================================================= */}

          <div className="flex min-h-[650px] items-center justify-center bg-[#F5EFE3] p-10 md:p-16">

            <div className="w-full max-w-md">


              {/* INTRO */}

              <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">
                Welcome to ITIHAAS
              </p>

              <h1 className="mt-5 font-serif text-5xl text-[#541B35]">

                {mode === "signin"
                  ? "Sign in"
                  : "Create account"}

              </h1>

              <p className="mt-4 leading-7 text-[#291522]/60">

                {mode === "signin"
                  ? "Continue your journey through India's heritage."
                  : "Create your account and begin exploring India's heritage."}

              </p>


              {/* =================================================
                                SIGN IN / SIGN UP SWITCH
                               ================================================= */}

              <div className="mt-8 grid grid-cols-2 border-b border-[#541B35]/20">

                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className={`relative pb-3 text-sm font-medium transition-colors ${mode === "signin"
                    ? "text-[#541B35]"
                    : "text-[#291522]/40 hover:text-[#541B35]"
                    }`}
                >
                  Sign In

                  {mode === "signin" && (
                    <span className="absolute bottom-[-1px] left-0 h-[2px] w-full bg-[#B83268]" />
                  )}

                </button>


                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className={`relative pb-3 text-sm font-medium transition-colors ${mode === "signup"
                    ? "text-[#541B35]"
                    : "text-[#291522]/40 hover:text-[#541B35]"
                    }`}
                >
                  Create Account

                  {mode === "signup" && (
                    <span className="absolute bottom-[-1px] left-0 h-[2px] w-full bg-[#B83268]" />
                  )}

                </button>

              </div>


              {/* =================================================
                                FORM
                               ================================================= */}

              <form
                onSubmit={handleSubmit}
                className="mt-8 space-y-5"
              >


                {/* FULL NAME — SIGN UP ONLY */}

                {mode === "signup" && (
                  <div>

                    <label
                      htmlFor="name"
                      className="mb-2 block text-xs uppercase tracking-[0.2em] text-[#541B35]"
                    >
                      Full Name
                    </label>

                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(event) =>
                        setName(event.target.value)
                      }
                      placeholder="Your name"
                      required
                      autoComplete="name"
                      className="w-full border-b border-[#541B35]/30 bg-transparent px-1 py-3 text-[#291522] outline-none transition-colors placeholder:text-[#291522]/30 focus:border-[#B83268]"
                    />

                  </div>
                )}


                {/* EMAIL */}

                <div>

                  <label
                    htmlFor="email"
                    className="mb-2 block text-xs uppercase tracking-[0.2em] text-[#541B35]"
                  >
                    Email
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    className="w-full border-b border-[#541B35]/30 bg-transparent px-1 py-3 text-[#291522] outline-none transition-colors placeholder:text-[#291522]/30 focus:border-[#B83268]"
                  />

                </div>


                {/* PASSWORD */}

                <div>

                  <label
                    htmlFor="password"
                    className="mb-2 block text-xs uppercase tracking-[0.2em] text-[#541B35]"
                  >
                    Password
                  </label>

                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="••••••••"
                    required
                    autoComplete={
                      mode === "signin"
                        ? "current-password"
                        : "new-password"
                    }
                    className="w-full border-b border-[#541B35]/30 bg-transparent px-1 py-3 text-[#291522] outline-none transition-colors placeholder:text-[#291522]/30 focus:border-[#B83268]"
                  />

                </div>


                {/* CONFIRM PASSWORD — SIGN UP ONLY */}

                {mode === "signup" && (
                  <div>

                    <label
                      htmlFor="confirmPassword"
                      className="mb-2 block text-xs uppercase tracking-[0.2em] text-[#541B35]"
                    >
                      Confirm Password
                    </label>

                    <input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(
                          event.target.value
                        )
                      }
                      placeholder="••••••••"
                      required
                      autoComplete="new-password"
                      className="w-full border-b border-[#541B35]/30 bg-transparent px-1 py-3 text-[#291522] outline-none transition-colors placeholder:text-[#291522]/30 focus:border-[#B83268]"
                    />

                  </div>
                )}


                {/* ERROR */}

                {error && (
                  <div className="border border-[#9A493C]/30 bg-[#9A493C]/5 px-4 py-3">

                    <p className="text-sm text-[#9A493C]">
                      {error}
                    </p>

                  </div>
                )}


                {/* SUCCESS */}

                {success && (
                  <div className="border border-[#541B35]/20 bg-[#541B35]/5 px-4 py-3">

                    <p className="text-sm text-[#541B35]">
                      {success}
                    </p>

                  </div>
                )}


                {/* SUBMIT BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-4 flex w-full items-center justify-center gap-3 bg-[#541B35] px-6 py-4 text-sm font-medium text-[#F5EFE3] transition-all duration-300 hover:bg-[#B83268] disabled:cursor-not-allowed disabled:opacity-60"
                >

                  {loading ? (
                    mode === "signin"
                      ? "Signing in..."
                      : "Creating account..."
                  ) : (
                    <>
                      {mode === "signin"
                        ? "Enter the Archive"
                        : "Create Account"}

                      <span>→</span>
                    </>
                  )}

                </button>

              </form>


              {/* BOTTOM MESSAGE */}

              <div className="mt-7 text-center">

                {mode === "signin" ? (
                  <p className="text-sm text-[#291522]/50">
                    New to ITIHAAS?{" "}
                    <button
                      type="button"
                      onClick={() =>
                        switchMode("signup")
                      }
                      className="font-medium text-[#8F3658] transition-colors hover:text-[#541B35]"
                    >
                      Create an account
                    </button>
                  </p>
                ) : (
                  <p className="text-sm text-[#291522]/50">
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() =>
                        switchMode("signin")
                      }
                      className="font-medium text-[#8F3658] transition-colors hover:text-[#541B35]"
                    >
                      Sign in
                    </button>
                  </p>
                )}

              </div>


              {/* SECURITY NOTE */}

              <p className="mt-5 text-center text-xs text-[#291522]/35">
                Secure access • Powered by Supabase
              </p>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
}
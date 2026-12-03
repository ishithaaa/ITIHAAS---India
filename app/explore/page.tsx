"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IndiaMap } from "vardhan-maps/react";
import { createClient } from "@/lib/supabase";
import { getStateById } from "@/lib/state";

export default function ExplorePage() {
    const router = useRouter();
    const supabase = createClient();

    const [checkingAuth, setCheckingAuth] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);
    // =========================
    // AUTHENTICATION CHECK
    // =========================

    useEffect(() => {
        const checkUser = async () => {
            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (!user) {
                router.replace("/login");
                return;
            }

            setCheckingAuth(false);
        };

        checkUser();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!session) {
                router.replace("/login");
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [router, supabase]);

    // =========================
    // LOGOUT
    // =========================

    const handleLogout = async () => {
        setLoggingOut(true);

        await supabase.auth.signOut();

        router.replace("/login");
    };

    // =========================
    // STATE CLICK
    // =========================

    const handleStateClick = (stateId: string) => {
        const state = getStateById(stateId);

        if (state) {
            router.push(`/explore/${state.slug}`);
        }
    };

    // =========================
    // AUTH LOADING SCREEN
    // =========================

    if (checkingAuth) {
        return (
            <main className="heritage-page flex min-h-screen items-center justify-center bg-[#F5EFE3]">
                <div className="text-center">
                    <p className="font-serif text-2xl text-[#541B35]">
                        Opening the archive...
                    </p>

                    <p className="mt-2 text-sm text-[#291522]/50">
                        Preparing your journey through India&apos;s heritage.
                    </p>
                </div>
            </main>
        );
    }

    // =========================
    // MAIN EXPLORE PAGE
    // =========================

    return (
        <main className="heritage-page heritage-page--crimson min-h-screen text-[#F5EFE3]">

            {/* =========================
                NAVBAR
            ========================= */}

            <nav className="border-b border-[#B08A4A]/30 bg-[#3A0918]/50 px-6 py-4 sm:px-8">
                <div className="mx-auto flex max-w-7xl items-center justify-between">

                    {/* LOGO */}
                    <button
                        onClick={() => router.push("/")}
                        className="font-serif text-2xl tracking-wide text-[#D5AF62]"
                    >
                        ITIHAAS
                    </button>

                    {/* NAV LINKS */}
                    <div className="hidden items-center gap-8 md:flex">
                        <button
                            onClick={() => router.push("/explore")}
                            className="text-sm font-medium text-[#D5AF62] underline decoration-[#B08A4A] underline-offset-8 transition-colors hover:text-[#F5EFE3]"
                        >
                            Explore
                        </button>

                        <button
                            onClick={() => router.push("/search")}
                            className="text-sm font-medium text-[#F5EFE3]/75 transition-colors hover:text-[#D5AF62]"
                        >
                            Search
                        </button>

                        <button
                            onClick={() => router.push("/favourites")}
                            className="text-sm font-medium text-[#F5EFE3]/75 transition-colors hover:text-[#D5AF62]"
                        >
                            Favourites
                        </button>

                        <button
                            onClick={() => router.push("/recommendations")}
                            className="text-sm font-medium text-[#F5EFE3]/75 transition-colors hover:text-[#D5AF62]"
                        >
                            Recommendations
                        </button>

                        <button
                            onClick={() => router.push("/assistant")}
                            className="text-sm font-medium text-[#F5EFE3]/75 transition-colors hover:text-[#D5AF62]"
                        >
                            Assistant
                        </button>
                    </div>

                    {/* LOGOUT */}
                    <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="rounded-full border border-[#B08A4A]/70 px-5 py-2 text-sm text-[#D5AF62] transition hover:border-[#F5EFE3] hover:text-[#F5EFE3] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loggingOut ? "Signing out..." : "Logout"}
                    </button>

                </div>
            </nav>

            {/* =========================
                PAGE HEADER
            ========================= */}

            <section className="px-6 pb-10 pt-12 text-center sm:pt-16">
                <div className="mx-auto max-w-7xl">

                    <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#D5AF62]">
                        Explore India
                    </p>

                    <h1 className="font-serif text-4xl leading-tight text-[#F5EFE3] sm:text-5xl md:text-6xl">
                        Discover India&apos;s Heritage
                    </h1>

                    <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#F5EFE3]/75 sm:text-base">
                        Explore centuries of history, architecture and culture.
                        Select a state on the map to begin your journey.
                    </p>

                    <div aria-hidden="true" className="mx-auto mt-6 flex w-40 items-center gap-3 text-[#D5AF62]">
                        <span className="h-px flex-1 bg-[#B08A4A]/70" />
                        <span className="text-xs">✦</span>
                        <span className="h-px flex-1 bg-[#B08A4A]/70" />
                    </div>

                </div>
            </section>

            {/* =========================
                MAP SECTION
            ========================= */}

            <section className="px-4 pb-16 sm:px-6 sm:pb-20">
                <div className="mx-auto max-w-[1440px]">

                    <div className="grid overflow-hidden rounded-2xl border border-[#B08A4A]/70 bg-transparent shadow-[0_24px_70px_rgba(20,3,10,0.35)] lg:grid-cols-[minmax(0,2.4fr)_minmax(260px,0.8fr)]">

                        {/* MAP */}
                        <div className="flex min-h-[520px] items-center justify-center border-b border-[#B08A4A]/60 bg-[radial-gradient(ellipse_at_50%_25%,#fff5d9_0%,#f2e3bf_72%,#ead7ad_100%)] p-4 sm:p-6 lg:border-b-0 lg:border-r">

                            <div className="india-map-wrapper w-full">

                                <IndiaMap
                                    mode="svg"
                                    level="state"
                                    width={800}
                                    height={850}
                                    stateStyle={{
                                        fill: "#F1E3C3",
                                        stroke: "#9B713A",
                                        strokeWidth: 1.5,
                                    }}
                                    onStateClick={(_name, state) => {
                                        if (state.code) {
                                            handleStateClick(state.code);
                                        }
                                    }}
                                    tooltip
                                    tooltipClassName="india-map-tooltip"
                                />

                                <p className="mt-1 text-right text-[10px] leading-none text-[#6B5236]">
                                    ©{" "}
                                    <a
                                        href="https://www.openstreetmap.org/copyright"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="underline underline-offset-2"
                                    >
                                        OpenStreetMap contributors
                                    </a>
                                </p>

                            </div>

                        </div>

                        {/* SIDE INFORMATION */}
                        <aside className="flex flex-col justify-center bg-transparent p-7 text-[#F5EFE3] sm:p-9">

                            <div>

                                <p className="text-xs uppercase tracking-[0.25em] text-[#C8B7C9]">
                                    Begin your journey
                                </p>

                                <h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">
                                    Choose a state
                                </h2>

                                <p className="mt-5 text-sm leading-7 text-[#F5EFE3]/70">
                                    Select a state from the map to discover its
                                    monuments, historic sites, architecture and
                                    cultural heritage.
                                </p>

                            </div>

                        </aside>

                    </div>

                </div>
            </section>

            {/* =========================
                FOOTER
            ========================= */}

            <footer className="bg-[#291522] px-6 pb-8 text-[#F5EFE3]">

                <div className="mx-auto max-w-7xl border-t border-[#B08A4A]/30 pt-8">

                    <div className="flex flex-col justify-between gap-4 md:flex-row">

                        <p className="font-serif text-lg">
                            ITIHAAS
                        </p>

                        <p className="text-xs text-[#F5EFE3]/40">
                            Interactive Technology for Indian Heritage Archive
                            and Exploration System
                        </p>

                    </div>

                </div>

            </footer>

        </main>
    );
}
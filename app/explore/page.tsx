"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IndiaMap } from "@vishalvoid/react-india-map";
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
            <main className="flex min-h-screen items-center justify-center bg-[#F5EFE3]">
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
        <main className="min-h-screen bg-[#F5EFE3] text-[#291522]">

            {/* =========================
                NAVBAR
            ========================= */}

            <nav className="border-b border-[#B08A4A]/30 bg-[#F5EFE3] px-8 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">

                    {/* LOGO */}
                    <button
                        onClick={() => router.push("/")}
                        className="font-serif text-2xl tracking-wide text-[#541B35]"
                    >
                        ITIHAAS
                    </button>

                    {/* NAV LINKS */}
                    <div className="hidden items-center gap-8 md:flex">
                        <button
                            onClick={() => router.push("/explore")}
                            className="text-sm font-medium text-[#541B35] transition-colors hover:text-[#B83268]"
                        >
                            Explore
                        </button>

                        <button
                            onClick={() => router.push("/search")}
                            className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]"
                        >
                            Search
                        </button>

                        <button
                            onClick={() => router.push("/favourites")}
                            className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]"
                        >
                            Favourites
                        </button>

                        <button
                            onClick={() => router.push("/recommendations")}
                            className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]"
                        >
                            Recommendations
                        </button>

                        <button
                            onClick={() => router.push("/assistant")}
                            className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]"
                        >
                            Assistant
                        </button>
                    </div>

                    {/* LOGOUT */}
                    <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="rounded-full border border-[#541B35]/20 px-5 py-2 text-sm text-[#541B35] transition hover:border-[#B83268] hover:text-[#B83268] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loggingOut ? "Signing out..." : "Logout"}
                    </button>

                </div>
            </nav>

            {/* =========================
                PAGE HEADER
            ========================= */}

            <section className="px-6 pb-8 pt-14">
                <div className="mx-auto max-w-7xl">

                    <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#B83268]">
                        Explore India
                    </p>

                    <h1 className="font-serif text-5xl leading-tight text-[#291522] md:text-6xl">
                        Discover India&apos;s Heritage
                    </h1>

                    <p className="mt-5 max-w-2xl text-base leading-7 text-[#291522]/60">
                        Explore centuries of history, architecture and culture.
                        Select a state on the map to begin your journey.
                    </p>

                </div>
            </section>

            {/* =========================
                MAP SECTION
            ========================= */}

            <section className="px-6 pb-20">
                <div className="mx-auto max-w-7xl">

                    <div className="grid overflow-hidden rounded-2xl border border-[#B08A4A]/30 bg-[#F5EFE3] shadow-sm lg:grid-cols-[1fr_320px]">

                        {/* MAP */}
                        <div className="flex min-h-[650px] items-center justify-center border-b border-[#B08A4A]/20 p-6 lg:border-b-0 lg:border-r">

                            <div className="india-map-wrapper w-full">

                                <IndiaMap
                                    mapStyle={{
                                        backgroundColor: "#C8B7C9",
                                        hoverColor: "#B83268",
                                        stroke: "#541B35",
                                        strokeWidth: 1.5,
                                        tooltipConfig: {
                                            backgroundColor: "#291522",
                                            textColor: "#F5EFE3",
                                        },
                                    }}
                                    onStateClick={handleStateClick}
                                />

                            </div>

                        </div>

                        {/* SIDE INFORMATION */}
                        <aside className="flex flex-col justify-between bg-[#541B35] p-8 text-[#F5EFE3]">

                            <div>

                                <p className="text-xs uppercase tracking-[0.25em] text-[#C8B7C9]">
                                    Begin your journey
                                </p>

                                <h2 className="mt-4 font-serif text-4xl leading-tight">
                                    Choose a state
                                </h2>

                                <p className="mt-5 text-sm leading-7 text-[#F5EFE3]/70">
                                    Select a state from the map to discover its
                                    monuments, historic sites, architecture and
                                    cultural heritage.
                                </p>

                            </div>

                            <div className="mt-12 border-t border-[#B08A4A]/40 pt-6">

                                <p className="text-xs uppercase tracking-[0.2em] text-[#C8B7C9]">
                                    Featured region
                                </p>

                                <button
                                    onClick={() =>
                                        router.push("/explore/karnataka")
                                    }
                                    className="mt-4 flex w-full items-center justify-between rounded-lg border border-[#F5EFE3]/20 px-4 py-4 text-left transition hover:border-[#B83268] hover:bg-[#B83268]/20"
                                >
                                    <div>

                                        <p className="font-serif text-xl">
                                            Karnataka
                                        </p>

                                        <p className="mt-1 text-xs text-[#F5EFE3]/50">
                                            Hampi • Pattadakal • Mysore
                                        </p>

                                    </div>

                                    <span className="text-xl">
                                        →
                                    </span>

                                </button>

                            </div>

                        </aside>

                    </div>

                </div>
            </section>

            {/* =========================
                EXPLORE INTRO
            ========================= */}

            <section className="border-t border-[#B08A4A]/20 bg-[#291522] px-6 py-20 text-[#F5EFE3]">

                <div className="mx-auto max-w-7xl">

                    <div className="grid gap-12 md:grid-cols-3">

                        <div>

                            <p className="text-xs uppercase tracking-[0.25em] text-[#C8B7C9]">
                                01
                            </p>

                            <h3 className="mt-4 font-serif text-3xl">
                                Explore
                            </h3>

                            <p className="mt-4 text-sm leading-7 text-[#F5EFE3]/60">
                                Discover heritage sites through an interactive
                                geographical journey across India.
                            </p>

                        </div>

                        <div>

                            <p className="text-xs uppercase tracking-[0.25em] text-[#C8B7C9]">
                                02
                            </p>

                            <h3 className="mt-4 font-serif text-3xl">
                                Learn
                            </h3>

                            <p className="mt-4 text-sm leading-7 text-[#F5EFE3]/60">
                                Explore stories, architecture, timelines and
                                historical context for each heritage site.
                            </p>

                        </div>

                        <div>

                            <p className="text-xs uppercase tracking-[0.25em] text-[#C8B7C9]">
                                03
                            </p>

                            <h3 className="mt-4 font-serif text-3xl">
                                Experience
                            </h3>

                            <p className="mt-4 text-sm leading-7 text-[#F5EFE3]/60">
                                Build your own heritage journey with favourites,
                                recommendations and interactive experiences.
                            </p>

                        </div>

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
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase";
import { heritageSites, HeritageSite } from "@/lib/heritageSites";
import { fetchHeritageImage, type HeritageImage } from "@/lib/heritageImages";

/* =========================================================
   HELPERS
   ========================================================= */

/** Extract the state name from a location string */
function stateFrom(location: string): string {
    return location.split(",").pop()?.trim() ?? location.trim();
}

/** Extract broad period bucket from a period string */
function periodBucket(period?: string): string {
    if (!period) return "";
    const p = period.toLowerCase();
    if (p.includes("1st") || p.includes("2nd") || p.includes("3rd") || p.includes("ancient") || p.includes("bc")) return "ancient";
    if (p.includes("4th") || p.includes("5th") || p.includes("6th") || p.includes("7th") || p.includes("8th")) return "early-medieval";
    if (p.includes("9th") || p.includes("10th") || p.includes("11th") || p.includes("12th") || p.includes("13th")) return "medieval";
    if (p.includes("14th") || p.includes("15th") || p.includes("16th") || p.includes("17th")) return "late-medieval";
    if (p.includes("18th") || p.includes("19th") || p.includes("20th") || p.includes("modern")) return "modern";
    return "unknown";
}

/** Pull the dynasty string out of an archive object if present */
function dynastyOf(site: HeritageSite): string {
    return site.archive?.dynasty?.toLowerCase() ?? "";
}

/** Pull architectural style tokens */
function styleTokens(site: HeritageSite): string[] {
    const raw = site.archive?.architecturalStyle ?? "";
    return raw.toLowerCase().split(/[\s,/–-]+/).filter(Boolean);
}

/* =========================================================
   SCORING ENGINE
   =========================================================
   For each candidate site (not yet visited / favourited by
   the user), compute a relevance score against the signals
   extracted from the user's viewed + favourited sites.

   Score breakdown (max ~20):
     +4  same state as a viewed/favourited site
     +3  same period bucket
     +3  same dynasty (partial match counts)
     +2  overlapping architectural style token
     +1  per additional view of a related site (up to +3)
   Higher score → earlier in the list.
   ========================================================= */

interface ScoredSite {
    site: HeritageSite;
    score: number;
    reasons: string[];
}

function scoreSites(
    candidates: HeritageSite[],
    interactedSites: HeritageSite[],
    viewCounts: Record<string, number>
): ScoredSite[] {
    if (interactedSites.length === 0) {
        // No history yet — return in catalogue order with score 0
        return candidates.map((s) => ({ site: s, score: 0, reasons: [] }));
    }

    // Build signal sets from interacted sites
    const likedStates = new Set(interactedSites.map((s) => stateFrom(s.location)));
    const likedPeriods = new Set(interactedSites.map((s) => periodBucket(s.period)));
    const likedDynasties = interactedSites.map(dynastyOf).filter(Boolean);
    const likedStyleTokens = new Set(interactedSites.flatMap(styleTokens));

    return candidates.map((candidate) => {
        let score = 0;
        const reasons: string[] = [];

        // State match
        if (likedStates.has(stateFrom(candidate.location))) {
            score += 4;
            reasons.push(`in ${stateFrom(candidate.location)}`);
        }

        // Period match
        const cp = periodBucket(candidate.period);
        if (cp && likedPeriods.has(cp)) {
            score += 3;
            reasons.push(`${candidate.period ?? "similar period"}`);
        }

        // Dynasty match
        const cd = dynastyOf(candidate);
        if (cd) {
            const dynastyMatch = likedDynasties.some(
                (d) => d.includes(cd.split(" ")[0]) || cd.includes(d.split(" ")[0])
            );
            if (dynastyMatch) {
                score += 3;
                reasons.push(candidate.archive!.dynasty);
            }
        }

        // Architectural style match
        const cTokens = styleTokens(candidate);
        const matchedTokens = cTokens.filter((t) => likedStyleTokens.has(t));
        if (matchedTokens.length > 0) {
            score += Math.min(matchedTokens.length * 2, 4);
            reasons.push(`${matchedTokens.slice(0, 2).join(", ")} architecture`);
        }

        // Boost for related sites that were viewed multiple times
        const relatedViewBoost = interactedSites
            .filter((s) => stateFrom(s.location) === stateFrom(candidate.location))
            .reduce((acc, s) => acc + Math.min((viewCounts[s.href] ?? 1) - 1, 2), 0);
        score += Math.min(relatedViewBoost, 3);

        return { site: candidate, score, reasons };
    });
}

/* =========================================================
   SECTION BREAKDOWN
   Show recommendations in labelled groups so the user
   understands why they're being suggested.
   ========================================================= */

interface Section {
    label: string;
    eyebrow: string;
    sites: ScoredSite[];
}

function buildSections(scored: ScoredSite[], hasHistory: boolean): Section[] {
    if (!hasHistory) {
        return [
            {
                label: "Start your journey",
                eyebrow: "EXPLORE INDIA'S HERITAGE",
                sites: scored.slice(0, 24),
            },
        ];
    }

    const top = scored.filter((s) => s.score >= 6).slice(0, 12);
    const similar = scored.filter((s) => s.score >= 2 && s.score < 6).slice(0, 12);
    const discover = scored.filter((s) => s.score < 2).slice(0, 12);

    const sections: Section[] = [];

    if (top.length > 0) {
        sections.push({
            label: "Based on your interests",
            eyebrow: "HIGHLY RELEVANT",
            sites: top,
        });
    }

    if (similar.length > 0) {
        sections.push({
            label: "In a similar vein",
            eyebrow: "RELATED HERITAGE",
            sites: similar,
        });
    }

    if (discover.length > 0) {
        sections.push({
            label: "Broaden your horizons",
            eyebrow: "DISCOVER SOMETHING NEW",
            sites: discover,
        });
    }

    return sections;
}

/* =========================================================
   SITE CARD
   ========================================================= */

function SiteCard({ item }: { item: ScoredSite }) {
    const { site, reasons } = item;
    const state = stateFrom(site.location);
    const imageRef = useRef<HTMLDivElement>(null);
    const [image, setImage] = useState<HeritageImage | null>(null);
    const [imageStatus, setImageStatus] = useState<"loading" | "failed">("loading");

    useEffect(() => {
        let active = true;

        const loadImage = async () => {
            try {
                const result = await fetchHeritageImage(
                    site.name,
                    site.wikiTitle,
                    site.location
                );

                if (!active) return;
                setImage(result);
                if (!result) setImageStatus("failed");
            } catch (imageError) {
                console.error(`Could not load image for ${site.name}:`, imageError);
                if (active) setImageStatus("failed");
            }
        };

        const element = imageRef.current;
        if (!element || typeof IntersectionObserver === "undefined") {
            void loadImage();
            return () => {
                active = false;
            };
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                observer.disconnect();
                void loadImage();
            },
            { rootMargin: "200px" }
        );
        observer.observe(element);

        return () => {
            active = false;
            observer.disconnect();
        };
    }, [site]);

    return (
        <article className="flex flex-col overflow-hidden rounded-2xl border border-[#B08A4A]/25 bg-[#FBF8F1] transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#541B35]/8">

            <div
                ref={imageRef}
                className="relative h-44 overflow-hidden bg-[#291522]/10"
            >
                {image?.url || site.image ? (
                    <img
                        src={image?.url || site.image || ""}
                        alt={site.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                        onError={() => {
                            setImage(null);
                            setImageStatus("failed");
                        }}
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[#541B35]/55">
                        {imageStatus === "loading"
                            ? "Loading photo..."
                            : "Photo unavailable"}
                    </div>
                )}
                {image?.url && (
                    <a
                        href={image.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute bottom-3 right-3 max-w-[70%] truncate rounded bg-[#291522]/75 px-2 py-1 text-[9px] text-[#F5EFE3]"
                    >
                        Photo: {image.credit}
                        {image.license ? ` · ${image.license}` : ""}
                    </a>
                )}
                <span className="absolute bottom-3 left-3 rounded bg-[#291522]/65 px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-[#F5EFE3]">
                    {state}
                </span>
            </div>

            {/* CONTENT */}
            <div className="flex flex-1 flex-col p-6">
                {site.period && (
                    <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-[#A18F8E]">
                        {site.period}
                    </p>
                )}

                <h3 className="font-serif text-xl text-[#541B35]">{site.name}</h3>

                <p className="mt-2 flex-1 text-sm leading-6 text-[#291522]/65 line-clamp-3">
                    {site.description}
                </p>

                {/* WHY RECOMMENDED */}
                {reasons.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                        {reasons.slice(0, 2).map((r, i) => (
                            <span
                                key={i}
                                className="rounded-full bg-[#B83268]/8 px-3 py-1 text-[10px] text-[#B83268]"
                            >
                                {r}
                            </span>
                        ))}
                    </div>
                )}

                <Link
                    href={site.href}
                    className="mt-5 self-start text-xs uppercase tracking-[0.15em] text-[#9A493C] hover:text-[#541B35]"
                >
                    Explore Archive →
                </Link>
            </div>

        </article>
    );
}

/* =========================================================
   MAIN PAGE
   ========================================================= */

export default function RecommendationsPage() {
    const [loading, setLoading] = useState(true);
    const [sections, setSections] = useState<Section[]>([]);
    const [hasHistory, setHasHistory] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [allExplored, setAllExplored] = useState(false);

    useEffect(() => {
        const supabase = createClient();
        let cancelled = false;

        async function load() {
            /* ---- auth ---- */
            const {
                data: { user },
                error: authError,
            } = await supabase.auth.getUser();

            if (cancelled) return;

            if (authError || !user) {
                window.location.replace("/login");
                return;
            }

            /* ---- fetch viewed hrefs + counts ---- */
            // If the site_views table doesn't exist yet (table not created in
            // Supabase), we get an error — treat it as zero views and continue.
            const { data: viewRows } = await supabase
                .from("site_views")
                .select("site_href")
                .eq("user_id", user.id);

            /* ---- fetch favourited hrefs ---- */
            const { data: favRows, error: favError } = await supabase
                .from("favourites")
                .select("site_href")
                .eq("user_id", user.id);

            if (cancelled) return;

            if (favError) {
                setErrorMessage("Could not personalise your recommendations right now.");
                setLoading(false);
                return;
            }

            // Build view count map  { href → count }
            const viewCounts: Record<string, number> = {};
            for (const row of viewRows ?? []) {
                viewCounts[row.site_href] = (viewCounts[row.site_href] ?? 0) + 1;
            }

            const viewedHrefs = new Set(Object.keys(viewCounts));
            const favouritedHrefs = new Set((favRows ?? []).map((r) => r.site_href));

            // Union of everything the user has interacted with
            const interactedHrefs = new Set([...viewedHrefs, ...favouritedHrefs]);

            const userHasHistory = interactedHrefs.size > 0;
            setHasHistory(userHasHistory);

            // Catalogue lookup by href
            const catalogueMap = new Map(heritageSites.map((s) => [s.href, s]));

            // Sites the user has already interacted with (for signal extraction)
            const interactedSites = [...interactedHrefs]
                .map((h) => catalogueMap.get(h))
                .filter(Boolean) as HeritageSite[];

            // Candidates = everything the user has NOT yet seen or favourited
            const candidates = heritageSites.filter(
                (s) => !interactedHrefs.has(s.href)
            );

            // Score and sort
            const scored = scoreSites(candidates, interactedSites, viewCounts);
            scored.sort((a, b) => b.score - a.score);

            const builtSections = buildSections(scored, userHasHistory);

            if (!cancelled) {
                setSections(builtSections);
                setAllExplored(candidates.length === 0);
                setLoading(false);
            }
        }

        load();
        return () => { cancelled = true; };
    }, []);

    /* -------------------------------------------------------
       RENDER
       ------------------------------------------------------- */

    return (
        <main className="heritage-page heritage-page--crimson min-h-screen text-[#F5EFE3]">

            {/* NAVBAR */}
            <nav className="border-b border-[#B08A4A]/30 px-8 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <Link href="/explore" className="font-serif text-2xl tracking-wide text-[#D5AF62]">
                        ITIHAAS
                    </Link>
                    <div className="hidden items-center gap-8 md:flex">
                        <Link href="/explore" className="text-sm font-medium text-[#F5EFE3]/80 transition-colors hover:text-[#D5AF62]">Explore</Link>
                        <Link href="/search" className="text-sm font-medium text-[#F5EFE3]/80 transition-colors hover:text-[#D5AF62]">Search</Link>
                        <Link href="/favourites" className="text-sm font-medium text-[#F5EFE3]/80 transition-colors hover:text-[#D5AF62]">Favourites</Link>
                        <span className="text-sm font-medium text-[#D5AF62]">Recommendations</span>
                        <Link href="/assistant" className="text-sm font-medium text-[#F5EFE3]/80 transition-colors hover:text-[#D5AF62]">Assistant</Link>
                    </div>
                    <Link href="/login" className="rounded-full border border-[#D5AF62]/50 px-5 py-2 text-sm text-[#D5AF62] transition hover:border-[#D5AF62] hover:text-[#FFF7E8]">
                        Logout
                    </Link>
                </div>
            </nav>

            {/* HEADER */}
            <section className="mx-auto max-w-4xl px-8 pb-12 pt-16 text-center">
                <p className="text-xs uppercase tracking-[0.3em] text-[#D5AF62]">
                    {hasHistory ? "Personalised for you" : "Curated for your journey"}
                </p>
                <h1 className="mt-4 font-serif text-5xl text-[#FFF7E8] md:text-6xl">
                    {hasHistory ? "Your Recommendations" : "Discover Something New"}
                </h1>
                <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[#F5EFE3]/75">
                    {hasHistory
                        ? "Based on the monuments you've visited and saved, here's what India's heritage archive has in store for you next."
                        : "Start exploring heritage sites and your recommendations will personalise to your interests."}
                </p>
            </section>

            {/* CONTENT */}
            <div className="mx-auto max-w-7xl px-8 pb-24">

                {errorMessage && (
                    <div className="mb-8 rounded-2xl border border-[#9A493C]/30 bg-[#FBF8F1] p-6 text-center text-sm text-[#541B35]">
                        {errorMessage}
                    </div>
                )}

                {loading ? (
                    <div className="py-24 text-center">
                        <p className="text-sm text-[#F5EFE3]/70">
                            Personalising your recommendations...
                        </p>
                    </div>
                ) : allExplored ? (
                    <div className="py-24 text-center">
                        <p className="font-serif text-2xl text-[#FFF7E8]">
                            You&apos;ve explored everything!
                        </p>
                        <p className="mt-3 text-sm text-[#F5EFE3]/70">
                            All available sites are in your history. Keep an eye out as the archive grows.
                        </p>
                        <Link href="/search" className="mt-8 inline-block rounded-full bg-[#541B35] px-7 py-3 text-sm text-white hover:bg-[#B83268]">
                            Search Heritage →
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-16">
                        {sections.map((section) => (
                            <div key={section.label}>

                                {/* SECTION HEADER */}
                                <div className="mb-8 flex items-end justify-between border-b border-[#B08A4A]/40 pb-5">
                                    <div>
                                        <p className="text-[10px] uppercase tracking-[0.3em] text-[#D5AF62]">
                                            {section.eyebrow}
                                        </p>
                                        <h2 className="mt-2 font-serif text-3xl text-[#FFF7E8]">
                                            {section.label}
                                        </h2>
                                    </div>
                                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#F5EFE3]/60">
                                        {section.sites.length} site{section.sites.length !== 1 ? "s" : ""}
                                    </span>
                                </div>

                                {/* GRID */}
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {section.sites.map((item) => (
                                        <SiteCard key={item.site.href} item={item} />
                                    ))}
                                </div>

                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* FOOTER */}
            <footer className="border-t border-[#B08A4A]/30 px-8 py-8 text-center text-sm text-[#F5EFE3]/70">
                ITIHAAS — Interactive Technology for Indian Heritage Archive and Exploration System
            </footer>

        </main>
    );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { createClient } from "@/lib/supabase";
import { trackView } from "@/lib/trackView";

/* =========================================================
   TYPES
   ========================================================= */

type WikiSummary = {
    title?: string;
    description?: string;
    extract?: string;
    thumbnail?: { source?: string };
    content_urls?: { desktop?: { page?: string } };
};

type WikiArticle = {
    title?: string;
    html?: string;
    license?: { title?: string; url?: string };
};

/* =========================================================
   SITE CONSTANTS
   ========================================================= */

const SITE_LAT = 13.1651;
const SITE_LNG = 75.8656;
const KARNATAKA_CENTER: [number, number] = [15.3173, 75.7139];

/* =========================================================
   CLEAN WIKIMEDIA HTML
   ========================================================= */

function cleanWikiHtml(rawHtml: string): string {
    if (typeof window === "undefined") return rawHtml;

    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, "text/html");

    ["base", "script", "iframe", "form", "style", "link", "meta"].forEach(
        (sel) => doc.querySelectorAll(sel).forEach((el) => el.remove())
    );

    doc.querySelectorAll("*").forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
            if (attr.name.toLowerCase().startsWith("on")) el.removeAttribute(attr.name);
        });
    });

    doc.querySelectorAll("a").forEach((a) => {
        const href = a.getAttribute("href");
        if (!href) return;
        if (href.startsWith("//")) a.setAttribute("href", `https:${href}`);
        const finalHref = a.getAttribute("href") || "";
        if (finalHref.startsWith("http://") || finalHref.startsWith("https://")) {
            a.setAttribute("target", "_blank");
            a.setAttribute("rel", "noreferrer noopener");
        }
    });

    const heading = doc.querySelector("#firstHeading, .mw-first-heading");
    if (heading) heading.remove();

    return doc.body.innerHTML;
}

/* =========================================================
   LOCATION MAP
   ========================================================= */

function LocationMap({ type }: { type: "india" | "karnataka" }) {
    const mapRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        let map: any = null;
        let cancelled = false;

        async function createMap() {
            const container = mapRef.current;
            if (!container || cancelled) return;

            const L = await import("leaflet");
            if (cancelled || !mapRef.current) return;

            if ((container as HTMLDivElement & { _leaflet_id?: number })._leaflet_id) return;

            const isIndia = type === "india";

            map = L.map(container, {
                center: isIndia ? [22.5, 79.0] : KARNATAKA_CENTER,
                zoom: isIndia ? 4.7 : 7.5,
                zoomControl: false,
                scrollWheelZoom: false,
                dragging: true,
                doubleClickZoom: false,
                touchZoom: false,
            });

            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
            }).addTo(map);

            const marker = L.circleMarker([SITE_LAT, SITE_LNG], {
                radius: 9,
                color: "#F5EFE3",
                weight: 3,
                fillColor: "#B83268",
                fillOpacity: 1,
            }).addTo(map);

            marker.bindTooltip("<strong>Belur</strong><br/>Hassan, Karnataka", {
                direction: "top",
                offset: [0, -8],
            });

            marker.bindPopup("<strong>Chennakeshava Temple</strong><br/>Belur, Hassan district, Karnataka, India");

            requestAnimationFrame(() => {
                if (!cancelled && map) map.invalidateSize();
            });
        }

        void createMap();

        return () => {
            cancelled = true;
            if (map) { map.remove(); map = null; }
        };
    }, [type]);

    return (
        <div className="relative overflow-hidden rounded-2xl border border-[#B08A4A]/30 bg-[#E8E0D2]">
            <div ref={mapRef} className="h-[310px] w-full" />
            <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-[#B08A4A]/40 bg-[#F5EFE3]/95 px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#541B35] shadow-sm">
                {type === "india" ? "India" : "Karnataka"}
            </div>
        </div>
    );
}

/* =========================================================
   FACT ROW
   ========================================================= */

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="border-b border-[#DFD3C2] py-4 last:border-b-0">
            <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A18F8E]">
                {label}
            </p>
            <p className="text-[13px] leading-[1.55] text-[#541B35]">{children}</p>
        </div>
    );
}

/* =========================================================
   MAIN PAGE
   ========================================================= */

export default function BelurPage() {
    const supabase = createClient();
    useEffect(() => { trackView("/sites/belur", "Belur"); }, []);

    const [isFavourite, setIsFavourite] = useState(false);
    const [savingFavourite, setSavingFavourite] = useState(false);
    const [favouriteMessage, setFavouriteMessage] = useState("");

    const [summary, setSummary] = useState<WikiSummary | null>(null);
    const [article, setArticle] = useState<WikiArticle | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;
        const checkFavourite = async () => {
            const { data: { user }, error: authError } = await supabase.auth.getUser();
            if (cancelled || authError || !user) return;
            const { data, error: fetchError } = await supabase
                .from("favourites").select("id")
                .eq("user_id", user.id).eq("site_href", "/sites/belur").maybeSingle();
            if (cancelled) return;
            if (fetchError) { console.error("Could not check favourite:", fetchError); return; }
            setIsFavourite(!!data);
        };
        checkFavourite();
        return () => { cancelled = true; };
    }, []);

    const toggleFavourite = async () => {
        setSavingFavourite(true);
        setFavouriteMessage("");
        try {
            const { data: { user }, error: authError } = await supabase.auth.getUser();
            if (authError || !user) { setFavouriteMessage("Please log in to save favourites."); return; }
            if (isFavourite) {
                const { error } = await supabase.from("favourites").delete()
                    .eq("user_id", user.id).eq("site_href", "/sites/belur");
                if (error) throw error;
                setIsFavourite(false);
                setFavouriteMessage("Removed from favourites.");
            } else {
                const { error } = await supabase.from("favourites").insert({
                    user_id: user.id, site_name: "Belur", site_href: "/sites/belur",
                });
                if (error) {
                    if (error.code === "23505") { setIsFavourite(true); setFavouriteMessage("Belur is already in your favourites."); }
                    else throw error;
                } else { setIsFavourite(true); setFavouriteMessage("Belur added to favourites!"); }
            }
        } catch (err) {
            console.error("Favourite update failed:", err);
            setFavouriteMessage("Something went wrong. Please try again.");
        } finally {
            setSavingFavourite(false);
        }
    };

    useEffect(() => {
        async function loadWikipedia() {
            try {
                const [summaryResponse, articleResponse] = await Promise.all([
                    fetch("https://en.wikipedia.org/api/rest_v1/page/summary/Chennakeshava_Temple,_Belur"),
                    fetch("https://en.wikipedia.org/w/rest.php/v1/page/Chennakeshava_Temple,_Belur/with_html"),
                ]);
                if (!summaryResponse.ok || !articleResponse.ok) throw new Error("Unable to load Wikipedia content.");
                const summaryData = await summaryResponse.json();
                const articleData = await articleResponse.json();
                if (articleData.html) articleData.html = cleanWikiHtml(articleData.html);
                setSummary(summaryData);
                setArticle(articleData);
            } catch (err) {
                console.error(err);
                setError("Unable to load the heritage archive right now.");
            } finally {
                setLoading(false);
            }
        }
        loadWikipedia();
    }, []);

    return (
        <main className="min-h-screen bg-[#F5EFE3] text-[#291522]">

            {/* NAVBAR */}
            <nav className="border-b border-[#B08A4A]/30 bg-[#F5EFE3] px-8 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <Link href="/explore" className="font-serif text-2xl tracking-wide text-[#541B35]">
                        ITIHAAS
                    </Link>
                    <div className="hidden items-center gap-8 md:flex">
                        <Link href="/explore" className="text-sm font-medium text-[#541B35] transition-colors hover:text-[#B83268]">Explore</Link>
                        <Link href="/search" className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]">Search</Link>
                        <Link href="/favourites" className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]">Favourites</Link>
                        <Link href="/recommendations" className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]">Recommendations</Link>
                        <Link href="/assistant" className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]">Assistant</Link>
                    </div>
                    <Link href="/login" className="rounded-full border border-[#541B35]/20 px-5 py-2 text-sm text-[#541B35] transition hover:border-[#B83268] hover:text-[#B83268]">
                        Logout
                    </Link>
                </div>
            </nav>

            {/* BREADCRUMB */}
            <div className="mx-auto max-w-7xl px-8 pt-8">
                <Link href="/explore/karnataka" className="text-xs uppercase tracking-[0.25em] text-[#9A493C] hover:text-[#541B35]">
                    ← Karnataka Heritage
                </Link>
            </div>

            {/* HERO */}
            <section className="mx-auto max-w-7xl px-8 pb-14 pt-10">
                <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center">

                    {/* IMAGE */}
                    <div className="relative min-h-[500px] overflow-hidden rounded-2xl bg-[#C8B7C9]">
                        {summary?.thumbnail?.source ? (
                            <img src={summary.thumbnail.source} alt="Belur" className="absolute inset-0 h-full w-full object-cover" />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <p className="text-sm text-[#541B35]/60">{loading ? "Loading Belur image..." : "Image unavailable"}</p>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#291522]/80 via-transparent to-transparent" />
                        <div className="absolute bottom-8 left-8 text-[#F5EFE3]">
                            <p className="text-xs uppercase tracking-[0.3em]">Karnataka</p>
                            <p className="mt-2 font-serif text-3xl">Hoysala Heritage</p>
                        </div>
                    </div>

                    {/* TITLE */}
                    <div>
                        <p className="text-sm uppercase tracking-[0.3em] text-[#9A493C]">Heritage Archive</p>
                        <h1 className="mt-4 font-serif text-6xl leading-tight text-[#541B35]">Belur</h1>
                        <p className="mt-5 text-lg leading-8 text-[#291522]/70">
                            {summary?.description || "Explore the history, architecture and cultural heritage of Belur."}
                        </p>

                        <div className="mt-8 border-l-2 border-[#B83268] bg-[#FBF8F1] px-6 py-5">
                            <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">Heritage Site</p>
                            <p className="mt-3 font-serif text-2xl text-[#541B35]">Chennakeshava Temple, Belur</p>
                            <p className="mt-3 text-sm leading-7 text-[#291522]/65">
                                A celebrated Hoysala temple in Belur, Hassan district, Karnataka, renowned for its intricate stone carvings and extraordinary sculptural detail.
                            </p>
                        </div>

                        <div className="mt-7 flex flex-wrap gap-3">
                            <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">Karnataka</span>
                            <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">Hoysala</span>
                            <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">Architecture</span>
                            <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">History</span>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <button onClick={toggleFavourite} disabled={savingFavourite} className="rounded-full bg-[#541B35] px-7 py-3 text-sm text-white transition hover:bg-[#B83268] disabled:opacity-60">
                                {savingFavourite ? "Saving..." : isFavourite ? "♥ Remove from Favourites" : "♡ Add to Favourites"}
                            </button>
                            {favouriteMessage && <p role="status" className="text-sm text-[#541B35]">{favouriteMessage}</p>}
                            <Link href="/assistant" className="rounded-full border border-[#541B35] px-7 py-3 text-sm text-[#541B35] transition hover:bg-[#541B35] hover:text-white">
                                Ask ITIHAAS
                            </Link>
                        </div>
                    </div>

                </div>
            </section>

            {/* LOCATION */}
            <section className="border-y border-[#B08A4A]/30 bg-[#FBF8F1]">
                <div className="mx-auto max-w-7xl px-8 py-16">
                    <div className="mb-10">
                        <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">Location</p>
                        <h2 className="mt-3 font-serif text-4xl text-[#541B35]">Where is Belur?</h2>
                        <p className="mt-4 max-w-2xl text-[#291522]/60">
                            Explore Belur&apos;s position within India and its location within Karnataka.
                        </p>
                    </div>

                    <div className="grid gap-8 lg:grid-cols-2">
                        <div>
                            <div className="mb-4 flex items-end justify-between">
                                <div>
                                    <p className="text-xs uppercase tracking-[0.2em] text-[#9A493C]">National Location</p>
                                    <h3 className="mt-1 font-serif text-2xl text-[#541B35]">Location within India</h3>
                                </div>
                                <span className="text-xs text-[#291522]/45">📍 Belur</span>
                            </div>
                            <LocationMap type="india" />
                        </div>
                        <div>
                            <div className="mb-4 flex items-end justify-between">
                                <div>
                                    <p className="text-xs uppercase tracking-[0.2em] text-[#9A493C]">State Location</p>
                                    <h3 className="mt-1 font-serif text-2xl text-[#541B35]">Location within Karnataka</h3>
                                </div>
                                <span className="text-xs text-[#291522]/45">📍 Belur</span>
                            </div>
                            <LocationMap type="karnataka" />
                        </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#B08A4A]/25 pt-6">
                        <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-[#291522]/45">Coordinates</p>
                            <p className="mt-1 font-serif text-xl text-[#541B35]">13.16510° N, 75.86560° E</p>
                        </div>
                        <p className="text-sm text-[#291522]/55">Hassan district, Karnataka, India</p>
                    </div>
                </div>
            </section>

            {/* MAIN READING AREA */}
            <section className="bg-[#FBF8F1]">
                <div className="mx-auto grid max-w-7xl gap-12 px-8 py-16 lg:grid-cols-[minmax(0,1fr)_390px]">

                    {/* LEFT — WIKIPEDIA */}
                    <article>
                        <div className="mb-10">
                            <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">Heritage Documentation</p>
                            <h2 className="mt-3 font-serif text-4xl text-[#541B35]">About Belur</h2>
                            <p className="mt-3 text-sm text-[#291522]/50">Wikipedia content retrieved through the Wikimedia API.</p>
                        </div>
                        {loading && <div className="rounded-2xl border border-[#B08A4A]/30 p-8"><p className="text-[#291522]/60">Loading the heritage archive...</p></div>}
                        {error && <div className="rounded-2xl border border-[#9A493C]/40 bg-[#9A493C]/5 p-8"><p className="text-[#541B35]">{error}</p></div>}
                        {article?.html && !loading && <div className="wiki-content" dangerouslySetInnerHTML={{ __html: article.html }} />}
                    </article>

                    {/* RIGHT — KNOWLEDGE PANEL */}
                    <aside className="lg:sticky lg:top-6 lg:h-[calc(100vh-48px)] lg:self-start">
                        <div className="flex h-full max-h-[calc(100vh-48px)] flex-col overflow-hidden rounded-2xl border border-[#B08A4A]/40 bg-[#F5EFE3] shadow-[0_18px_45px_rgba(41,21,34,0.08)]">

                            {summary?.thumbnail?.source && (
                                <div className="h-52 shrink-0 overflow-hidden">
                                    <img src={summary.thumbnail.source} alt="Belur" className="h-full w-full object-cover" />
                                </div>
                            )}

                            <div className="min-h-0 flex-1 overflow-y-auto px-7 py-7">
                                <div className="border-b border-[#DDCFBA] pb-6">
                                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">BELUR AT A GLANCE</p>
                                    <h3 className="font-serif text-[30px] font-medium leading-tight text-[#541B35]">Belur</h3>
                                    <p className="mt-2 text-[13px] leading-6 text-[#7D7074]">Chennakeshava Temple, Belur</p>
                                </div>

                                <div>
                                    <Fact label="LOCATION">Belur, Hassan district, Karnataka, India</Fact>
                                    <Fact label="HISTORIC PERIOD">12th century CE</Fact>
                                    <Fact label="DYNASTY">Hoysala dynasty</Fact>
                                    <Fact label="PATRON">Vishnuvardhana</Fact>
                                    <Fact label="ARCHITECTURAL STYLE">Hoysala architecture</Fact>
                                    <Fact label="MAIN MATERIAL">Chloritic schist (soapstone)</Fact>
                                    <Fact label="DEDICATION">Vishnu (Chennakeshava)</Fact>
                                    <Fact label="COORDINATES">13.16510° N, 75.86560° E</Fact>
                                    <Fact label="SIGNIFICANCE">One of the finest surviving examples of Hoysala temple architecture and sculptural craftsmanship</Fact>
                                </div>

                                <div className="mt-5 border-y border-[#D8C9B5] py-6">
                                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">WHY IT MATTERS</p>
                                    <p className="text-[12px] leading-[1.75] text-[#665A5E]">
                                        Belur's Chennakeshava Temple preserves an outstanding example of Hoysala artistry. Its exterior is covered in thousands of sculpted figures, friezes and decorative panels, representing a defining achievement of medieval South Indian craftsmanship.
                                    </p>
                                </div>

                                <div className="border-b border-[#D8C9B5] py-6">
                                    <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">QUICK TIMELINE</p>
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-xs font-semibold text-[#541B35]">1117 CE</p>
                                            <p className="mt-1 text-[11px] leading-5 text-[#665A5E]">Chennakeshava Temple commissioned by Hoysala king Vishnuvardhana.</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-[#541B35]">12th–13th century</p>
                                            <p className="mt-1 text-[11px] leading-5 text-[#665A5E]">Further additions and embellishments made by later Hoysala rulers.</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-[#541B35]">Medieval period</p>
                                            <p className="mt-1 text-[11px] leading-5 text-[#665A5E]">Belur continues as an important religious and cultural centre.</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-[#541B35]">Present</p>
                                            <p className="mt-1 text-[11px] leading-5 text-[#665A5E]">An active temple and major heritage site, nominated for UNESCO World Heritage consideration.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="py-6">
                                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">SOURCES</p>
                                    <a href="https://en.wikipedia.org/wiki/Chennakeshava_Temple,_Belur" target="_blank" rel="noopener noreferrer" className="block border-b border-[#E2D7C7] py-2.5 text-xs text-[#8F3658] hover:text-[#541B35]">Wikipedia ↗</a>
                                    <a href="https://asi.nic.in/" target="_blank" rel="noopener noreferrer" className="block py-2.5 text-xs text-[#8F3658] hover:text-[#541B35]">Archaeological Survey of India ↗</a>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center justify-between bg-[#291522] px-7 py-3 text-[8px] font-semibold tracking-[0.18em] text-[#E8D9C5]">
                                <span>ITIHAAS HERITAGE ARCHIVE</span>
                                <span>INDIA</span>
                            </div>
                        </div>
                    </aside>

                </div>
            </section>

            {/* 3D PLACEHOLDER */}
            <section className="border-t border-[#B08A4A]/30 px-8 py-16">
                <div className="mx-auto max-w-5xl text-center">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">Interactive Experience</p>
                    <h2 className="mt-3 font-serif text-4xl text-[#541B35]">Explore Belur in 3D</h2>
                    <p className="mx-auto mt-4 max-w-2xl text-[#291522]/60">Selected heritage sites can later include interactive 3D models for deeper exploration.</p>
                    <button className="mt-7 rounded-full border border-[#541B35] px-7 py-3 text-sm text-[#541B35]">3D Experience — Coming Soon</button>
                </div>
            </section>

            {/* LICENSE */}
            <section className="border-t border-[#B08A4A]/30 bg-[#FBF8F1] px-8 py-10">
                <div className="mx-auto max-w-5xl text-center">
                    <p className="text-xs leading-6 text-[#291522]/50">Heritage article content and media are retrieved from Wikimedia/Wikipedia. Appropriate attribution and licensing information will be preserved in the final implementation.</p>
                    {article?.license?.title && <p className="mt-2 text-xs text-[#291522]/50">Article license: {article.license.title}</p>}
                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-[#B08A4A]/30 px-8 py-8 text-center text-sm text-[#291522]/60">
                ITIHAAS — Interactive Technology for Indian Heritage Archive and Exploration System
            </footer>

            <style jsx global>{`
                html { scroll-behavior: smooth; }
                .wiki-content { color: #291522; font-size: 16px; line-height: 1.9; }
                .wiki-content h1,.wiki-content h2,.wiki-content h3,.wiki-content h4 { font-family: Georgia, serif; color: #541b35; line-height: 1.3; margin-top: 2.5rem; margin-bottom: 1rem; }
                .wiki-content h1 { font-size: 2.25rem; }
                .wiki-content h2 { font-size: 1.9rem; border-bottom: 1px solid rgba(176,138,74,0.35); padding-bottom: 0.5rem; }
                .wiki-content h3 { font-size: 1.5rem; }
                .wiki-content p { margin-bottom: 1.25rem; }
                .wiki-content a { color: #b83268; text-decoration: none; }
                .wiki-content a:hover { text-decoration: underline; }
                .wiki-content ul,.wiki-content ol { margin: 1rem 0 1.5rem 1.5rem; }
                .wiki-content li { margin-bottom: 0.5rem; }
                .wiki-content img { max-width: 100%; height: auto; border-radius: 12px; margin: 1.5rem 0; }
                .wiki-content figure { margin: 2rem 0; }
                .wiki-content figcaption { font-size: 0.8rem; color: rgba(41,21,34,0.55); margin-top: 0.5rem; }
                .wiki-content table { width: 100%; border-collapse: collapse; margin: 2rem 0; font-size: 0.9rem; }
                .wiki-content th,.wiki-content td { border: 1px solid rgba(176,138,74,0.3); padding: 0.75rem; text-align: left; }
                .wiki-content th { background: #f5efe3; }
                .wiki-content .infobox { display: none !important; }
                .wiki-content .locmap { display: none !important; }
                .wiki-content .mw-editsection { display: none; }
                .wiki-content .reference,.wiki-content .reflist { font-size: 0.85rem; }
                .leaflet-container { font-family: inherit; background: #e8e0d2; }
                .leaflet-control-attribution { font-size: 9px; background: rgba(245,239,227,0.9) !important; }
                .leaflet-tooltip { border: 1px solid rgba(176,138,74,0.5); background: #291522; color: #f5efe3; box-shadow: none; border-radius: 8px; padding: 7px 10px; }
                .leaflet-tooltip:before { border-top-color: #291522; }
                .leaflet-popup-content-wrapper { background: #f5efe3; color: #291522; border-radius: 10px; }
                .leaflet-popup-tip { background: #f5efe3; }
                @media (max-width: 768px) {
                    .wiki-content { font-size: 15px; }
                    .wiki-content h2 { font-size: 1.6rem; }
                    .wiki-content h3 { font-size: 1.3rem; }
                }
            `}</style>

        </main>
    );
}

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

    thumbnail?: {
        source?: string;
    };

    content_urls?: {
        desktop?: {
            page?: string;
        };
    };
};

type WikiArticle = {
    title?: string;
    html?: string;

    license?: {
        title?: string;
        url?: string;
    };
};

/* =========================================================
   HAMPI LOCATION
   ========================================================= */

const HAMPI_LAT = 15.33444;
const HAMPI_LNG = 76.46222;

/* =========================================================
   CLEAN WIKIMEDIA HTML
   ========================================================= */

function cleanWikiHtml(rawHtml: string): string {
    if (typeof window === "undefined") {
        return rawHtml;
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, "text/html");

    const removeSelectors = [
        "base",
        "script",
        "iframe",
        "form",
        "style",
        "link",
        "meta",
    ];

    removeSelectors.forEach((selector) => {
        doc.querySelectorAll(selector).forEach((element) => {
            element.remove();
        });
    });

    /* Remove inline event handlers */

    doc.querySelectorAll("*").forEach((element) => {
        Array.from(element.attributes).forEach((attribute) => {
            if (attribute.name.toLowerCase().startsWith("on")) {
                element.removeAttribute(attribute.name);
            }
        });
    });

    /* Fix external Wikipedia links */

    doc.querySelectorAll("a").forEach((anchor) => {
        const href = anchor.getAttribute("href");

        if (!href) return;

        if (href.startsWith("//")) {
            anchor.setAttribute("href", `https:${href}`);
        }

        const finalHref = anchor.getAttribute("href") || "";

        if (
            finalHref.startsWith("http://") ||
            finalHref.startsWith("https://")
        ) {
            anchor.setAttribute("target", "_blank");
            anchor.setAttribute("rel", "noreferrer noopener");
        }
    });

    /* Remove Wikipedia's own page heading */

    const firstHeading = doc.querySelector(
        "#firstHeading, .mw-first-heading"
    );

    if (firstHeading) {
        firstHeading.remove();
    }

    return doc.body.innerHTML;
}

/* =========================================================
   LOCATION MAP
   ========================================================= */

function LocationMap({
    type,
}: {
    type: "india" | "karnataka";
}) {
    const mapRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        let map: any = null;
        let cancelled = false;

        async function createMap() {
            const container = mapRef.current;

            if (!container || cancelled) return;

            const L = await import("leaflet");

            // React may have cleaned up while Leaflet was loading.
            if (cancelled || !mapRef.current) return;

            // Never initialize Leaflet twice on the same container.
            if ((container as HTMLDivElement & { _leaflet_id?: number })._leaflet_id) {
                return;
            }

            const isIndia = type === "india";

            map = L.map(container, {
                center: isIndia
                    ? [22.5, 79.0]
                    : [15.33444, 76.46222],
                zoom: isIndia ? 4.7 : 7.5,
                zoomControl: false,
                scrollWheelZoom: false,
                dragging: true,
                doubleClickZoom: false,
                touchZoom: false,
            });

            L.tileLayer(
                "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
                {
                    attribution:
                        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
                }
            ).addTo(map);

            const marker = L.circleMarker(
                [HAMPI_LAT, HAMPI_LNG],
                {
                    radius: 9,
                    color: "#F5EFE3",
                    weight: 3,
                    fillColor: "#B83268",
                    fillOpacity: 1,
                }
            ).addTo(map);

            marker.bindTooltip(
                "<strong>Hampi</strong><br/>Vijayanagara, Karnataka",
                {
                    direction: "top",
                    offset: [0, -8],
                }
            );

            marker.bindPopup(
                "<strong>Hampi</strong><br/>Vijayanagara district, Karnataka, India"
            );

            requestAnimationFrame(() => {
                if (!cancelled && map) {
                    map.invalidateSize();
                }
            });
        }

        void createMap();

        return () => {
            cancelled = true;

            if (map) {
                map.remove();
                map = null;
            }
        };
    }, [type]);

    return (
        <div className="relative overflow-hidden rounded-2xl border border-[#B08A4A]/30 bg-[#E8E0D2]">
            <div
                ref={mapRef}
                className="h-[310px] w-full"
            />

            <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-[#B08A4A]/40 bg-[#F5EFE3]/95 px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#541B35] shadow-sm">
                {type === "india" ? "India" : "Karnataka"}
            </div>
        </div>
    );
}

/* =========================================================
   KNOWLEDGE PANEL FACT
   ========================================================= */

function Fact({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="border-b border-[#DFD3C2] py-4 last:border-b-0">
            <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A18F8E]">
                {label}
            </p>

            <p className="text-[13px] leading-[1.55] text-[#541B35]">
                {children}
            </p>
        </div>
    );
}

/* =========================================================
   MAIN PAGE
   ========================================================= */

export default function HampiPage() {
    const supabase = createClient();

    useEffect(() => { trackView("/sites/hampi", "Hampi"); }, []);

    const [isFavourite, setIsFavourite] = useState(false);
    const [savingFavourite, setSavingFavourite] = useState(false);
    const [favouriteMessage, setFavouriteMessage] = useState("");
    useEffect(() => {
        let cancelled = false;

        const checkFavourite = async () => {
            const {
                data: { user },
                error: authError,
            } = await supabase.auth.getUser();

            if (cancelled || authError || !user) return;

            const { data, error } = await supabase
                .from("favourites")
                .select("id")
                .eq("user_id", user.id)
                .eq("site_href", "/sites/hampi")
                .maybeSingle();

            if (cancelled) return;

            if (error) {
                console.error("Could not check favourite:", error);
                return;
            }

            setIsFavourite(!!data);
        };

        checkFavourite();

        return () => {
            cancelled = true;
        };
    }, []);

    const toggleFavourite = async () => {
        setSavingFavourite(true);
        setFavouriteMessage("");

        try {
            const {
                data: { user },
                error: authError,
            } = await supabase.auth.getUser();

            if (authError || !user) {
                setFavouriteMessage("Please log in to save favourites.");
                return;
            }

            if (isFavourite) {
                const { error } = await supabase
                    .from("favourites")
                    .delete()
                    .eq("user_id", user.id)
                    .eq("site_href", "/sites/hampi");

                if (error) throw error;

                setIsFavourite(false);
                setFavouriteMessage("Removed from favourites.");
            } else {
                const { error } = await supabase
                    .from("favourites")
                    .insert({
                        user_id: user.id,
                        site_name: "Hampi",
                        site_href: "/sites/hampi",
                    });

                if (error) {
                    if (error.code === "23505") {
                        setIsFavourite(true);
                        setFavouriteMessage("Hampi is already in your favourites.");
                    } else {
                        throw error;
                    }
                } else {
                    setIsFavourite(true);
                    setFavouriteMessage("Hampi added to favourites!");
                }
            }
        } catch (error) {
            console.error("Favourite update failed:", error);
            setFavouriteMessage("Something went wrong. Please try again.");
        } finally {
            setSavingFavourite(false);
        }
    };
    const [summary, setSummary] =
        useState<WikiSummary | null>(null);

    const [article, setArticle] =
        useState<WikiArticle | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    /* =======================================================
       LOAD WIKIPEDIA
       ======================================================= */

    useEffect(() => {
        async function loadWikipedia() {
            try {
                const [
                    summaryResponse,
                    articleResponse,
                ] = await Promise.all([
                    fetch(
                        "https://en.wikipedia.org/api/rest_v1/page/summary/Hampi"
                    ),

                    fetch(
                        "https://en.wikipedia.org/w/rest.php/v1/page/Hampi/with_html"
                    ),
                ]);

                if (
                    !summaryResponse.ok ||
                    !articleResponse.ok
                ) {
                    throw new Error(
                        "Unable to load Wikipedia content."
                    );
                }

                const summaryData =
                    await summaryResponse.json();

                const articleData =
                    await articleResponse.json();

                if (articleData.html) {
                    articleData.html =
                        cleanWikiHtml(articleData.html);
                }

                setSummary(summaryData);
                setArticle(articleData);
            } catch (err) {
                console.error(err);

                setError(
                    "Unable to load the heritage archive right now."
                );
            } finally {
                setLoading(false);
            }
        }

        loadWikipedia();
    }, []);

    /* =======================================================
       PAGE
       ======================================================= */

    return (
        <main className="min-h-screen bg-[#F5EFE3] text-[#291522]">

            {/* =================================================
    NAVBAR
    ================================================= */}

            <nav className="border-b border-[#B08A4A]/30 bg-[#F5EFE3] px-8 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">

                    {/* LOGO */}
                    <Link
                        href="/explore"
                        className="font-serif text-2xl tracking-wide text-[#541B35]"
                    >
                        ITIHAAS
                    </Link>

                    {/* NAV LINKS */}
                    <div className="hidden items-center gap-8 md:flex">

                        <Link
                            href="/explore"
                            className="text-sm font-medium text-[#541B35] transition-colors hover:text-[#B83268]"
                        >
                            Explore
                        </Link>

                        <Link
                            href="/search"
                            className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]"
                        >
                            Search
                        </Link>

                        <Link
                            href="/favourites"
                            className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]"
                        >
                            Favourites
                        </Link>

                        <Link
                            href="/recommendations"
                            className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]"
                        >
                            Recommendations
                        </Link>

                        <Link
                            href="/assistant"
                            className="text-sm font-medium text-[#291522]/60 transition-colors hover:text-[#B83268]"
                        >
                            Assistant
                        </Link>

                    </div>

                    {/* LOGOUT */}
                    <Link
                        href="/login"
                        className="rounded-full border border-[#541B35]/20 px-5 py-2 text-sm text-[#541B35] transition hover:border-[#B83268] hover:text-[#B83268]"
                    >
                        Logout
                    </Link>

                </div>
            </nav>

            {/* =================================================
                BREADCRUMB
                ================================================= */}

            <div className="mx-auto max-w-7xl px-8 pt-8">

                <Link
                    href="/explore/karnataka"
                    className="text-xs uppercase tracking-[0.25em] text-[#9A493C] hover:text-[#541B35]"
                >
                    ← Karnataka Heritage
                </Link>

            </div>

            {/* =================================================
                HERO
                ================================================= */}

            <section className="mx-auto max-w-7xl px-8 pb-14 pt-10">

                <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center">

                    {/* IMAGE */}

                    <div className="relative min-h-[500px] overflow-hidden rounded-2xl bg-[#C8B7C9]">

                        {summary?.thumbnail?.source ? (
                            <img
                                src={summary.thumbnail.source}
                                alt="Hampi"
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <p className="text-sm text-[#541B35]/60">
                                    Loading Hampi image...
                                </p>
                            </div>
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-[#291522]/80 via-transparent to-transparent" />

                        <div className="absolute bottom-8 left-8 text-[#F5EFE3]">

                            <p className="text-xs uppercase tracking-[0.3em]">
                                Karnataka
                            </p>

                            <p className="mt-2 font-serif text-3xl">
                                Vijayanagara Heritage
                            </p>

                        </div>

                    </div>

                    {/* TITLE */}

                    <div>

                        <p className="text-sm uppercase tracking-[0.3em] text-[#9A493C]">
                            Heritage Archive
                        </p>

                        <h1 className="mt-4 font-serif text-6xl leading-tight text-[#541B35]">
                            Hampi
                        </h1>

                        <p className="mt-5 text-lg leading-8 text-[#291522]/70">
                            {summary?.description ||
                                "Explore the history, architecture and cultural heritage of Hampi."}
                        </p>

                        {/* INTRO */}

                        <div className="mt-8 border-l-2 border-[#B83268] bg-[#FBF8F1] px-6 py-5">

                            <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">
                                Heritage Site
                            </p>

                            <p className="mt-3 font-serif text-2xl text-[#541B35]">
                                Group of Monuments at Hampi
                            </p>

                            <p className="mt-3 text-sm leading-7 text-[#291522]/65">
                                A UNESCO World Heritage Site in
                                Vijayanagara district, Karnataka,
                                associated with the historic
                                Vijayanagara Empire.
                            </p>

                        </div>

                        {/* TAGS */}

                        <div className="mt-7 flex flex-wrap gap-3">

                            <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">
                                Karnataka
                            </span>

                            <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">
                                Architecture
                            </span>

                            <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">
                                History
                            </span>

                            <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">
                                UNESCO
                            </span>

                        </div>

                        {/* BUTTONS */}

                        <div className="mt-8 flex flex-wrap gap-4">

                            <button
                                onClick={toggleFavourite}
                                disabled={savingFavourite}
                                className="rounded-full bg-[#541B35] px-7 py-3 text-sm text-white transition hover:bg-[#B83268] disabled:opacity-60"
                            >
                                {savingFavourite
                                    ? "Saving..."
                                    : isFavourite
                                        ? "♥ Remove from Favourites"
                                        : "♡ Add to Favourites"}
                            </button>

                            {favouriteMessage && (
                                <p role="status" className="mt-3 text-sm text-[#541B35]">
                                    {favouriteMessage}
                                </p>
                            )}

                            <button className="rounded-full border border-[#541B35] px-7 py-3 text-sm text-[#541B35] transition hover:bg-[#541B35] hover:text-white">
                                Ask ITIHAAS
                            </button>

                        </div>

                    </div>

                </div>

            </section>

            {/* =================================================
                LOCATION
                ================================================= */}

            <section className="border-y border-[#B08A4A]/30 bg-[#FBF8F1]">

                <div className="mx-auto max-w-7xl px-8 py-16">

                    <div className="mb-10">

                        <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">
                            Location
                        </p>

                        <h2 className="mt-3 font-serif text-4xl text-[#541B35]">
                            Where is Hampi?
                        </h2>

                        <p className="mt-4 max-w-2xl text-[#291522]/60">
                            Explore Hampi&apos;s position within
                            India and its location within
                            Karnataka.
                        </p>

                    </div>

                    {/* TWO MAPS */}

                    <div className="grid gap-8 lg:grid-cols-2">

                        {/* INDIA */}

                        <div>

                            <div className="mb-4 flex items-end justify-between">

                                <div>

                                    <p className="text-xs uppercase tracking-[0.2em] text-[#9A493C]">
                                        National Location
                                    </p>

                                    <h3 className="mt-1 font-serif text-2xl text-[#541B35]">
                                        Location within India
                                    </h3>

                                </div>

                                <span className="text-xs text-[#291522]/45">
                                    📍 Hampi
                                </span>

                            </div>

                            <LocationMap type="india" />

                        </div>

                        {/* KARNATAKA */}

                        <div>

                            <div className="mb-4 flex items-end justify-between">

                                <div>

                                    <p className="text-xs uppercase tracking-[0.2em] text-[#9A493C]">
                                        State Location
                                    </p>

                                    <h3 className="mt-1 font-serif text-2xl text-[#541B35]">
                                        Location within Karnataka
                                    </h3>

                                </div>

                                <span className="text-xs text-[#291522]/45">
                                    📍 Hampi
                                </span>

                            </div>

                            <LocationMap type="karnataka" />

                        </div>

                    </div>

                    {/* COORDINATES */}

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#B08A4A]/25 pt-6">

                        <div>

                            <p className="text-xs uppercase tracking-[0.2em] text-[#291522]/45">
                                Coordinates
                            </p>

                            <p className="mt-1 font-serif text-xl text-[#541B35]">
                                15.33444° N, 76.46222° E
                            </p>

                        </div>

                        <p className="text-sm text-[#291522]/55">
                            Vijayanagara district, Karnataka, India
                        </p>

                    </div>

                </div>

            </section>

            {/* =================================================
                MAIN READING AREA
                ================================================= */}

            <section className="bg-[#FBF8F1]">

                <div className="mx-auto grid max-w-7xl gap-12 px-8 py-16 lg:grid-cols-[minmax(0,1fr)_390px]">

                    {/* =================================================
                        LEFT — WIKIPEDIA
                        ================================================= */}

                    <article>

                        <div className="mb-10">

                            <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">
                                Heritage Documentation
                            </p>

                            <h2 className="mt-3 font-serif text-4xl text-[#541B35]">
                                About Hampi
                            </h2>

                            <p className="mt-3 text-sm text-[#291522]/50">
                                Wikipedia content retrieved through
                                the Wikimedia API.
                            </p>

                        </div>

                        {/* LOADING */}

                        {loading && (
                            <div className="rounded-2xl border border-[#B08A4A]/30 p-8">
                                <p className="text-[#291522]/60">
                                    Loading the heritage archive...
                                </p>
                            </div>
                        )}

                        {/* ERROR */}

                        {error && (
                            <div className="rounded-2xl border border-[#9A493C]/40 bg-[#9A493C]/5 p-8">
                                <p className="text-[#541B35]">
                                    {error}
                                </p>
                            </div>
                        )}

                        {/* ARTICLE */}

                        {article?.html && !loading && (
                            <div
                                className="wiki-content"
                                dangerouslySetInnerHTML={{
                                    __html: article.html,
                                }}
                            />
                        )}

                    </article>

                    {/* =================================================
                        RIGHT KNOWLEDGE PANEL
                        ================================================= */}

                    <aside className="lg:sticky lg:top-6 lg:h-[calc(100vh-48px)] lg:self-start">

                        <div className="flex h-full max-h-[calc(100vh-48px)] flex-col overflow-hidden rounded-2xl border border-[#B08A4A]/40 bg-[#F5EFE3] shadow-[0_18px_45px_rgba(41,21,34,0.08)]">

                            {/* PANEL IMAGE — FIXED AT TOP */}

                            {summary?.thumbnail?.source && (
                                <div className="h-52 shrink-0 overflow-hidden">

                                    <img
                                        src={summary.thumbnail.source}
                                        alt="Hampi"
                                        className="h-full w-full object-cover"
                                    />

                                </div>
                            )}

                            {/* SCROLLABLE PANEL CONTENT */}

                            <div className="min-h-0 flex-1 overflow-y-auto px-7 py-7">

                                {/* HEADER */}

                                <div className="border-b border-[#DDCFBA] pb-6">

                                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">
                                        HAMPI AT A GLANCE
                                    </p>

                                    <h3 className="font-serif text-[30px] leading-tight font-medium text-[#541B35]">
                                        Hampi
                                    </h3>

                                    <p className="mt-2 text-[13px] leading-6 text-[#7D7074]">
                                        Group of Monuments at Hampi
                                    </p>

                                </div>

                                {/* =================================================
                                    ALL INFORMATION
                                    ================================================= */}

                                <div>

                                    <Fact label="LOCATION">
                                        Hampi, Vijayanagara district,
                                        Karnataka, India
                                    </Fact>

                                    <Fact label="HISTORIC PERIOD">
                                        14th–16th century CE
                                    </Fact>

                                    <Fact label="DEVELOPED BY">
                                        Rulers of the Vijayanagara Empire
                                    </Fact>

                                    <Fact label="HISTORICAL ROLE">
                                        Capital of the Vijayanagara Empire
                                    </Fact>

                                    <Fact label="GOLDEN AGE">
                                        Reign of Krishna Deva Raya,
                                        1509–1530
                                    </Fact>

                                    <Fact label="ARCHITECTURAL STYLE">
                                        Vijayanagara architecture with
                                        strong Dravidian traditions
                                    </Fact>

                                    <Fact label="MAIN MATERIALS">
                                        Local granite, burnt brick
                                        and lime mortar
                                    </Fact>

                                    <Fact label="SETTING">
                                        Tungabhadra River basin,
                                        surrounded by rocky hill ranges
                                        and open plains
                                    </Fact>

                                    <Fact label="MAJOR MONUMENTS">
                                        Virupaksha Temple, Vittala Temple
                                        complex, Lotus Mahal, Elephant
                                        Stables, Krishna Temple complex
                                        and numerous royal and sacred
                                        structures
                                    </Fact>

                                    <Fact label="SURVIVING REMAINS">
                                        More than 1,600 surviving
                                        archaeological remains are
                                        associated with the site
                                    </Fact>

                                    <Fact label="MAJOR DESTRUCTION">
                                        1565 CE, following the Battle
                                        of Talikota
                                    </Fact>

                                    <Fact label="UNESCO STATUS">
                                        UNESCO World Heritage Site
                                    </Fact>

                                    <Fact label="INSCRIBED">
                                        1986
                                    </Fact>

                                    <Fact label="UNESCO CRITERIA">
                                        Cultural criteria (i), (iii), (iv)
                                    </Fact>

                                    <Fact label="WORLD HERITAGE PROPERTY">
                                        4,187.24 hectares
                                    </Fact>

                                    <Fact label="BUFFER ZONE">
                                        19,453.62 hectares
                                    </Fact>

                                    <Fact label="WORLD HERITAGE IN DANGER">
                                        Listed from 1999 to 2006
                                    </Fact>

                                    <Fact label="UNESCO DOSSIER">
                                        241bis
                                    </Fact>

                                    <Fact label="COORDINATES">
                                        15.33444° N, 76.46222° E
                                    </Fact>

                                    <Fact label="MANAGEMENT">
                                        Archaeological Survey of India,
                                        Government of India, Government
                                        of Karnataka and associated
                                        heritage-management authorities
                                    </Fact>

                                </div>

                                {/* =================================================
                                    WHY IT MATTERS
                                    ================================================= */}

                                <div className="mt-5 border-y border-[#D8C9B5] py-6">

                                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">
                                        WHY IT MATTERS
                                    </p>

                                    <p className="text-[12px] leading-[1.75] text-[#665A5E]">
                                        Hampi preserves the remains of
                                        the capital city of the
                                        Vijayanagara Empire and provides
                                        exceptional evidence of the
                                        political, cultural, architectural
                                        and economic achievements of
                                        medieval South India.
                                    </p>

                                </div>

                                {/* =================================================
                                    QUICK TIMELINE
                                    ================================================= */}

                                <div className="border-b border-[#D8C9B5] py-6">

                                    <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">
                                        QUICK TIMELINE
                                    </p>

                                    <div className="space-y-4">

                                        <div>
                                            <p className="text-xs font-semibold text-[#541B35]">
                                                14th century
                                            </p>

                                            <p className="mt-1 text-[11px] leading-5 text-[#665A5E]">
                                                Vijayanagara develops into
                                                a major imperial capital.
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold text-[#541B35]">
                                                1509–1530
                                            </p>

                                            <p className="mt-1 text-[11px] leading-5 text-[#665A5E]">
                                                Reign of Krishna Deva Raya,
                                                associated with Hampi&apos;s
                                                peak.
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold text-[#541B35]">
                                                1565
                                            </p>

                                            <p className="mt-1 text-[11px] leading-5 text-[#665A5E]">
                                                Battle of Talikota leads to
                                                major destruction of the city.
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold text-[#541B35]">
                                                1986
                                            </p>

                                            <p className="mt-1 text-[11px] leading-5 text-[#665A5E]">
                                                Hampi is inscribed on the
                                                UNESCO World Heritage List.
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold text-[#541B35]">
                                                1999–2006
                                            </p>

                                            <p className="mt-1 text-[11px] leading-5 text-[#665A5E]">
                                                Listed as a World Heritage
                                                Site in Danger.
                                            </p>
                                        </div>

                                    </div>

                                </div>

                                {/* =================================================
                                    SOURCES
                                    ================================================= */}

                                <div className="py-6">

                                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">
                                        SOURCES
                                    </p>

                                    <a
                                        href="https://en.wikipedia.org/wiki/Hampi"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block border-b border-[#E2D7C7] py-2.5 text-xs text-[#8F3658] hover:text-[#541B35]"
                                    >
                                        Wikipedia ↗
                                    </a>

                                    <a
                                        href="https://whc.unesco.org/en/list/241/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block border-b border-[#E2D7C7] py-2.5 text-xs text-[#8F3658] hover:text-[#541B35]"
                                    >
                                        UNESCO World Heritage Centre ↗
                                    </a>

                                    <a
                                        href="https://asi.nic.in/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block py-2.5 text-xs text-[#8F3658] hover:text-[#541B35]"
                                    >
                                        Archaeological Survey of India ↗
                                    </a>

                                </div>

                            </div>

                            {/* =================================================
                                PANEL FOOTER — FIXED AT BOTTOM
                                ================================================= */}

                            <div className="flex shrink-0 items-center justify-between bg-[#291522] px-7 py-3 text-[8px] font-semibold tracking-[0.18em] text-[#E8D9C5]">

                                <span>
                                    ITIHAAS HERITAGE ARCHIVE
                                </span>

                                <span>
                                    INDIA
                                </span>

                            </div>

                        </div>

                    </aside>

                </div>

            </section>

            {/* =================================================
                3D EXPERIENCE
                ================================================= */}

            <section className="border-t border-[#B08A4A]/30 px-8 py-16">

                <div className="mx-auto max-w-5xl text-center">

                    <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">
                        Interactive Experience
                    </p>

                    <h2 className="mt-3 font-serif text-4xl text-[#541B35]">
                        Explore Hampi in 3D
                    </h2>

                    <p className="mx-auto mt-4 max-w-2xl text-[#291522]/60">
                        Selected heritage sites can later include
                        interactive 3D models for deeper exploration.
                    </p>

                    <button className="mt-7 rounded-full border border-[#541B35] px-7 py-3 text-sm text-[#541B35]">
                        3D Experience — Coming Soon
                    </button>

                </div>

            </section>

            {/* =================================================
                SOURCE / LICENSE
                ================================================= */}

            <section className="border-t border-[#B08A4A]/30 bg-[#FBF8F1] px-8 py-10">

                <div className="mx-auto max-w-5xl text-center">

                    <p className="text-xs leading-6 text-[#291522]/50">
                        Heritage article content and media are
                        retrieved from Wikimedia/Wikipedia.
                        Appropriate attribution and licensing
                        information will be preserved in the
                        final implementation.
                    </p>

                    {article?.license?.title && (
                        <p className="mt-2 text-xs text-[#291522]/50">
                            Article license:{" "}
                            {article.license.title}
                        </p>
                    )}

                </div>

            </section>

            {/* =================================================
                FOOTER
                ================================================= */}

            <footer className="border-t border-[#B08A4A]/30 px-8 py-8 text-center text-sm text-[#291522]/60">
                ITIHAAS — Interactive Technology for Indian Heritage
                Archive and Exploration System
            </footer>

            {/* =================================================
                GLOBAL STYLING
                ================================================= */}

            <style jsx global>{`

                html {
                    scroll-behavior: smooth;
                }

                /* =================================================
                   WIKIPEDIA CONTENT
                   ================================================= */

                .wiki-content {
                    color: #291522;
                    font-size: 16px;
                    line-height: 1.9;
                }

                .wiki-content h1,
                .wiki-content h2,
                .wiki-content h3,
                .wiki-content h4 {
                    font-family: Georgia, serif;
                    color: #541B35;
                    line-height: 1.3;
                    margin-top: 2.5rem;
                    margin-bottom: 1rem;
                }

                .wiki-content h1 {
                    font-size: 2.25rem;
                }

                .wiki-content h2 {
                    font-size: 1.9rem;
                    border-bottom: 1px solid rgba(176, 138, 74, 0.35);
                    padding-bottom: 0.5rem;
                }

                .wiki-content h3 {
                    font-size: 1.5rem;
                }

                .wiki-content p {
                    margin-bottom: 1.25rem;
                }

                .wiki-content a {
                    color: #B83268;
                    text-decoration: none;
                }

                .wiki-content a:hover {
                    text-decoration: underline;
                }

                .wiki-content ul,
                .wiki-content ol {
                    margin: 1rem 0 1.5rem 1.5rem;
                }

                .wiki-content li {
                    margin-bottom: 0.5rem;
                }

                .wiki-content img {
                    max-width: 100%;
                    height: auto;
                    border-radius: 12px;
                    margin: 1.5rem 0;
                }

                .wiki-content figure {
                    margin: 2rem 0;
                }

                .wiki-content figcaption {
                    font-size: 0.8rem;
                    color: rgba(41, 21, 34, 0.55);
                    margin-top: 0.5rem;
                }

                .wiki-content table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 2rem 0;
                    font-size: 0.9rem;
                }

                .wiki-content th,
                .wiki-content td {
                    border: 1px solid rgba(176, 138, 74, 0.3);
                    padding: 0.75rem;
                    text-align: left;
                }

                .wiki-content th {
                    background: #F5EFE3;
                }

                /* Hide Wikipedia's original infobox.
                   ITIHAAS has its own right-side panel. */

                .wiki-content .infobox {
                    display: none !important;
                }

                /* Hide Wikipedia's duplicate location maps.
                   ITIHAAS has its own maps above. */

                .wiki-content .locmap {
                    display: none !important;
                }

                .wiki-content .mw-editsection {
                    display: none;
                }

                .wiki-content .reference,
                .wiki-content .reflist {
                    font-size: 0.85rem;
                }

                /* =================================================
                   LEAFLET
                   ================================================= */

                .leaflet-container {
                    font-family: inherit;
                    background: #E8E0D2;
                }

                .leaflet-control-attribution {
                    font-size: 9px;
                    background: rgba(245, 239, 227, 0.9) !important;
                }

                .leaflet-tooltip {
                    border: 1px solid rgba(176, 138, 74, 0.5);
                    background: #291522;
                    color: #F5EFE3;
                    box-shadow: none;
                    border-radius: 8px;
                    padding: 7px 10px;
                }

                .leaflet-tooltip:before {
                    border-top-color: #291522;
                }

                .leaflet-popup-content-wrapper {
                    background: #F5EFE3;
                    color: #291522;
                    border-radius: 10px;
                }

                .leaflet-popup-tip {
                    background: #F5EFE3;
                }

                /* =================================================
                   MOBILE
                   ================================================= */

                @media (max-width: 768px) {

                    .wiki-content {
                        font-size: 15px;
                    }

                    .wiki-content h2 {
                        font-size: 1.6rem;
                    }

                    .wiki-content h3 {
                        font-size: 1.3rem;
                    }

                }

            `}</style>

        </main>
    );
}
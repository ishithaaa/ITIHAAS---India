"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { createClient } from "@/lib/supabase";
import { heritageSites } from "@/lib/heritageSites";
import { fetchHeritageImage, type HeritageImage } from "@/lib/heritageImages";
import { trackView } from "@/lib/trackView";

/* =========================================================
   TYPES
   ========================================================= */

type WikiSummary = {
    title?: string;
    description?: string;
    extract?: string;
    thumbnail?: { source?: string };
    originalimage?: { source?: string };
    content_urls?: { desktop?: { page?: string } };
};

type WikiArticle = {
    title?: string;
    html?: string;
    license?: { title?: string; url?: string };
};

/* =========================================================
   EXTRACT PANEL FACTS FROM WIKIPEDIA EXTRACT
   =========================================================
   The Wikipedia summary API returns a plain-text `extract`
   (the opening paragraphs). We scan it for common patterns
   to populate the knowledge panel automatically for every
   monument — even those with no data in heritageSites.ts.
   ========================================================= */

type PanelFacts = {
    builtBy?: string;
    builtDate?: string;
    architecturalStyle?: string;
    location?: string;
    type?: string;
    religion?: string;
    deity?: string;
    material?: string;
    unescoStatus?: string;
    timeline?: { year: string; event: string }[];
};

function extractPanelFacts(extract: string, siteName: string): PanelFacts {
    const facts: PanelFacts = {};
    const text = extract;
    const lower = text.toLowerCase();

    // ---- TYPE / CLASSIFICATION ----
    const typePatterns = [
        /is\s+(?:a|an)\s+([\w\s\-]+?)\s+(?:located|situated|in\b|fort|temple|palace|mosque|church|cave|monument)/i,
        /^[\w\s]+,?\s+(?:also known as [^,]+,\s+)?is\s+(?:a|an)\s+([\w\s\-]+?)\s+(?:in|at|near)\b/i,
    ];
    for (const p of typePatterns) {
        const m = text.match(p);
        if (m && m[1] && m[1].length < 60) {
            facts.type = m[1].trim();
            break;
        }
    }

    // ---- BUILT BY / COMMISSIONED BY ----
    const builtByPatterns = [
        /(?:built|constructed|commissioned|erected|founded|established)\s+by\s+([\w\s\-,]+?)(?:\s+in\b|\s+during|\s+under|\.|,)/i,
        /(?:built|commissioned)\s+(?:by|for)\s+([\w\s]+?)\s*[,\.]/i,
        /(?:it was|was)\s+(?:built|constructed|commissioned)\s+by\s+([\w\s\-]+?)(?:\s+in\b|\s+during|\.|,)/i,
    ];
    for (const p of builtByPatterns) {
        const m = text.match(p);
        if (m && m[1] && m[1].length < 80) {
            facts.builtBy = m[1].trim().replace(/\s+/g, " ");
            break;
        }
    }

    // ---- BUILT DATE ----
    const datePats = [
        /(?:built|constructed|completed|founded|established|erected)\s+(?:in|around|circa|c\.)\s*(\d{3,4}(?:\s*(?:CE|AD|BC|BCE))?)/i,
        /dating\s+(?:to|from)\s+(?:the\s+)?(\d{1,2}(?:st|nd|rd|th)\s+century(?:\s+CE|\s+AD|\s+BC)?)/i,
        /dating\s+(?:to|from)\s+(?:the\s+)?(\d{3,4}(?:\s*(?:CE|AD|BC))?)/i,
        /in\s+(\d{4})\s+(?:CE|AD)?/i,
        /(\d{1,2}(?:st|nd|rd|th)[- ]century)/i,
    ];
    for (const p of datePats) {
        const m = text.match(p);
        if (m && m[1]) {
            facts.builtDate = m[1].trim();
            break;
        }
    }

    // ---- ARCHITECTURAL STYLE ----
    const stylePats = [
        /(\w[\w\s\-]*?)\s+(?:style|architecture|architectural\s+style)\b/i,
        /(?:architectural\s+style|style\s+of\s+architecture)[:\s]+([A-Z][\w\s\-]+?)(?:\.|,)/i,
    ];
    const styleKeywords = ["nagara", "dravida", "dravidian", "hoysala", "chalukya", "vijayanagara",
        "mughal", "indo-saracenic", "rajput", "portuguese", "colonial", "rock-cut", "Buddhist",
        "gothic", "baroque", "neoclassical", "vernacular", "kerala", "bengal", "orissan", "vesara"];
    for (const kw of styleKeywords) {
        if (lower.includes(kw)) {
            facts.architecturalStyle = kw.charAt(0).toUpperCase() + kw.slice(1) + " architecture";
            break;
        }
    }
    if (!facts.architecturalStyle) {
        for (const p of stylePats) {
            const m = text.match(p);
            if (m && m[1] && m[1].length < 50) {
                facts.architecturalStyle = m[1].trim();
                break;
            }
        }
    }

    // ---- DEITY / DEDICATION ----
    const deityPats = [
        /dedicated\s+to\s+([\w\s]+?)(?:\.|,|\band\b)/i,
        /temple\s+(?:of|to)\s+([\w\s]+?)(?:\.|,)/i,
    ];
    for (const p of deityPats) {
        const m = text.match(p);
        if (m && m[1] && m[1].length < 60) {
            facts.deity = m[1].trim();
            break;
        }
    }

    // ---- RELIGION ----
    const religions = ["hindu", "buddhist", "jain", "islamic", "christian", "sikh", "zoroastrian"];
    for (const r of religions) {
        if (lower.includes(r)) {
            facts.religion = r.charAt(0).toUpperCase() + r.slice(1);
            break;
        }
    }

    // ---- UNESCO ----
    if (lower.includes("world heritage")) {
        if (lower.includes("inscribed") || lower.includes("designated") || lower.includes("listed")) {
            const yearM = text.match(/(?:inscribed|designated|listed)[^\d]*(\d{4})/i);
            facts.unescoStatus = yearM
                ? `UNESCO World Heritage Site (${yearM[1]})`
                : "UNESCO World Heritage Site";
        } else {
            facts.unescoStatus = "UNESCO World Heritage Site";
        }
    } else if (lower.includes("tentative list")) {
        facts.unescoStatus = "On UNESCO Tentative List";
    }

    // ---- MATERIAL ----
    const materialKws = ["granite", "sandstone", "limestone", "marble", "laterite", "brick",
        "soapstone", "chloritic schist", "basalt", "terracotta", "wood"];
    for (const mat of materialKws) {
        if (lower.includes(mat)) {
            facts.material = mat.charAt(0).toUpperCase() + mat.slice(1);
            break;
        }
    }

    // ---- BASIC TIMELINE from extract ----
    const timeline: { year: string; event: string }[] = [];

    // Find year mentions with surrounding context
    const yearRe = /\b(\d{3,4})\s*(?:CE|AD|BC|BCE)?\b(?:[^.]*?)\.?/g;
    const yearMatches: { year: number; sentence: string }[] = [];
    let ym: RegExpExecArray | null;
    const sentences = text.split(/(?<=[.!?])\s+/);
    for (const sentence of sentences) {
        const m2 = sentence.match(/\b(\d{3,4})\s*(?:CE|AD)?\b/);
        if (m2) {
            const yr = parseInt(m2[1]);
            if (yr > 100 && yr <= 2030 && sentence.length < 200) {
                yearMatches.push({ year: yr, sentence: sentence.trim() });
            }
        }
    }

    // Deduplicate by year and pick up to 4
    const seenYears = new Set<number>();
    for (const { year, sentence } of yearMatches) {
        if (!seenYears.has(year) && timeline.length < 4) {
            seenYears.add(year);
            const shortSentence = sentence.length > 120
                ? sentence.slice(0, 117) + "..."
                : sentence;
            timeline.push({ year: String(year), event: shortSentence });
        }
    }
    if (timeline.length > 0) facts.timeline = timeline;

    return facts;
}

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
            if (attr.name.toLowerCase().startsWith("on"))
                el.removeAttribute(attr.name);
        });
    });

    doc
        .querySelectorAll(
            ".reference, .mw-ref, sup.Inline-Template, .navbar, .mw-editsection"
        )
        .forEach((element) => element.remove());

    doc.querySelectorAll("a").forEach((anchor) => {
        anchor.replaceWith(...Array.from(anchor.childNodes));
    });

    doc.querySelector("#firstHeading, .mw-first-heading")?.remove();
    return doc.body.innerHTML;
}

/* =========================================================
   LEAFLET LOCATION MAP
   ========================================================= */

function LocationMap({
    lat,
    lng,
    label,
    type,
    stateCenter,
}: {
    lat: number;
    lng: number;
    label: string;
    type: "india" | "state";
    stateCenter: [number, number];
}) {
    const mapRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        let map: any = null;
        let cancelled = false;

        async function createMap() {
            const container = mapRef.current;
            if (!container || cancelled) return;

            const L = await import("leaflet");
            if (cancelled || !mapRef.current) return;

            if (
                (container as HTMLDivElement & { _leaflet_id?: number })
                    ._leaflet_id
            )
                return;

            const isIndia = type === "india";

            map = L.map(container, {
                center: isIndia ? [22.5, 79.0] : stateCenter,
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

            const marker = L.circleMarker([lat, lng], {
                radius: 9,
                color: "#F5EFE3",
                weight: 3,
                fillColor: "#B83268",
                fillOpacity: 1,
            }).addTo(map);

            marker.bindTooltip(`<strong>${label}</strong>`, {
                direction: "top",
                offset: [0, -8],
            });

            marker.bindPopup(`<strong>${label}</strong>`);

            requestAnimationFrame(() => {
                if (!cancelled && map) map.invalidateSize();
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
    }, [lat, lng, label, type, stateCenter]);

    return (
        <div className="relative overflow-hidden rounded-2xl border border-[#B08A4A]/30 bg-[#E8E0D2]">
            <div ref={mapRef} className="h-[310px] w-full" />
            <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-[#B08A4A]/40 bg-[#F5EFE3]/95 px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#541B35] shadow-sm">
                {type === "india" ? "India" : "State"}
            </div>
        </div>
    );
}

/* =========================================================
   KNOWLEDGE PANEL FACT ROW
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
   STATE/UT CENTER COORDINATES
   ========================================================= */

const STATE_CENTERS: Record<string, [number, number]> = {
    "andhra pradesh": [15.9129, 79.74],
    "arunachal pradesh": [28.218, 94.7278],
    assam: [26.2006, 92.9376],
    bihar: [25.0961, 85.3131],
    chhattisgarh: [21.2787, 81.8661],
    goa: [15.2993, 74.124],
    gujarat: [22.2587, 71.1924],
    haryana: [29.0588, 76.0856],
    "himachal pradesh": [31.1048, 77.1734],
    jharkhand: [23.6102, 85.2799],
    karnataka: [15.3173, 75.7139],
    kerala: [10.8505, 76.2711],
    ladakh: [34.1526, 77.5771],
    "madhya pradesh": [22.9734, 78.6569],
    maharashtra: [19.7515, 75.7139],
    manipur: [24.6637, 93.9063],
    meghalaya: [25.467, 91.3662],
    mizoram: [23.1645, 92.9376],
    nagaland: [26.1584, 94.5624],
    odisha: [20.9517, 85.0985],
    punjab: [31.1471, 75.3412],
    rajasthan: [27.0238, 74.2179],
    sikkim: [27.533, 88.5122],
    "tamil nadu": [11.1271, 78.6569],
    telangana: [18.1124, 79.0193],
    tripura: [23.9408, 91.9882],
    "uttar pradesh": [26.8467, 80.9462],
    uttarakhand: [30.0668, 79.0193],
    "west bengal": [22.9868, 87.855],
};

function getStateCenter(location: string): [number, number] {
    const lower = location.toLowerCase();
    for (const [state, coords] of Object.entries(STATE_CENTERS)) {
        if (lower.includes(state)) return coords;
    }
    return [22.5, 78.5];
}

/* =========================================================
   MAIN PAGE
   ========================================================= */

export default function HeritageArchivePage() {
    const params = useParams();
    const slug = params.slug as string;
    const site = heritageSites.find((s) => s.slug === slug);

    const supabase = createClient();

    const [isFavourite, setIsFavourite] = useState(false);
    const [savingFavourite, setSavingFavourite] = useState(false);
    const [favouriteMessage, setFavouriteMessage] = useState("");

    const [summary, setSummary] = useState<WikiSummary | null>(null);
    const [fallbackImage, setFallbackImage] = useState<HeritageImage | null>(null);
    const [fallbackImageLoading, setFallbackImageLoading] = useState(false);
    const [article, setArticle] = useState<WikiArticle | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [wikipediaArticleMissing, setWikipediaArticleMissing] = useState(false);
    const [panelFacts, setPanelFacts] = useState<PanelFacts>({});

    /* -------------------------------------------------------
       TRACK VIEW
       ------------------------------------------------------- */

    useEffect(() => {
        if (site) trackView(site.href, site.name);
    }, [site?.href]);

    /* -------------------------------------------------------
       FAVOURITES
       ------------------------------------------------------- */

    useEffect(() => {
        if (!site) return;
        let cancelled = false;

        const checkFavourite = async () => {
            const {
                data: { user },
                error: authError,
            } = await supabase.auth.getUser();
            if (cancelled || authError || !user) return;
            const { data, error: fetchError } = await supabase
                .from("favourites")
                .select("id")
                .eq("user_id", user.id)
                .eq("site_href", site.href)
                .maybeSingle();
            if (cancelled) return;
            if (fetchError) {
                console.error("Could not check favourite:", fetchError);
                return;
            }
            setIsFavourite(!!data);
        };

        checkFavourite();
        return () => { cancelled = true; };
    }, [site?.href]);

    const toggleFavourite = async () => {
        if (!site) return;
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
                    .eq("site_href", site.href);
                if (error) throw error;
                setIsFavourite(false);
                setFavouriteMessage("Removed from favourites.");
            } else {
                const { error } = await supabase
                    .from("favourites")
                    .insert({
                        user_id: user.id,
                        site_name: site.name,
                        site_href: site.href,
                    });
                if (error) {
                    if (error.code === "23505") {
                        setIsFavourite(true);
                        setFavouriteMessage(
                            `${site.name} is already in your favourites.`
                        );
                    } else {
                        throw error;
                    }
                } else {
                    setIsFavourite(true);
                    setFavouriteMessage(`${site.name} added to favourites!`);
                }
            }
        } catch (err) {
            console.error("Favourite update failed:", err);
            setFavouriteMessage("Something went wrong. Please try again.");
        } finally {
            setSavingFavourite(false);
        }
    };

    /* -------------------------------------------------------
       WIKIPEDIA
       ------------------------------------------------------- */

    useEffect(() => {
        if (!site) return;
        let cancelled = false;
        const wikiTitle = site.wikiTitle || site.name;

        setLoading(true);
        setError("");
        setWikipediaArticleMissing(false);
        setSummary(null);
        setArticle(null);
        setPanelFacts({});

        async function loadWikipedia() {
            const loadFallbackImage = () => {
                setFallbackImage(null);
                setFallbackImageLoading(true);
                void fetchHeritageImage(site!.name, wikiTitle, site!.location)
                    .then((image) => {
                        if (!cancelled) setFallbackImage(image);
                    })
                    .catch((imageError) => {
                        if (!cancelled) {
                            console.warn(
                                `Could not load a fallback image for ${site!.name}:`,
                                imageError
                            );
                        }
                    })
                    .finally(() => {
                        if (!cancelled) setFallbackImageLoading(false);
                    });
            };

            try {
                const [summaryResult, articleResult] = await Promise.allSettled([
                    fetch(
                        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
                            wikiTitle
                        )}`
                    ),
                    fetch(
                        `https://en.wikipedia.org/w/rest.php/v1/page/${encodeURIComponent(
                            wikiTitle
                        )}/with_html`
                    ),
                ]);

                const failures: string[] = [];
                const reportFailure = (
                    source: string,
                    result: PromiseSettledResult<Response>
                ) => {
                    const detail =
                        result.status === "rejected"
                            ? result.reason
                            : `HTTP ${result.value.status}`;
                    console.warn(
                        `Wikipedia ${source} request failed for "${wikiTitle}":`,
                        detail
                    );
                    failures.push(source);
                };

                if (summaryResult.status === "fulfilled" && summaryResult.value.ok) {
                    try {
                        const summaryData = await summaryResult.value.json();
                        if (cancelled) return;
                        setSummary(summaryData);

                        if (summaryData.extract && site) {
                            setPanelFacts(extractPanelFacts(summaryData.extract, site.name));
                        }
                        if (
                            !summaryData.thumbnail?.source &&
                            !summaryData.originalimage?.source
                        ) {
                            loadFallbackImage();
                        } else {
                            setFallbackImage(null);
                        }
                    } catch (reason) {
                        console.warn("Could not read the Wikipedia summary:", reason);
                        failures.push("summary");
                        loadFallbackImage();
                    }
                } else {
                    reportFailure("summary", summaryResult);
                    loadFallbackImage();
                }

                if (articleResult.status === "fulfilled" && articleResult.value.ok) {
                    try {
                        const articleData = await articleResult.value.json();
                        if (cancelled) return;
                        if (typeof articleData.html !== "string" || !articleData.html.trim()) {
                            console.warn("The Wikipedia article response did not contain HTML.");
                            failures.push("article");
                        } else {
                            articleData.html = cleanWikiHtml(articleData.html);
                            setArticle(articleData);
                        }
                    } catch (reason) {
                        console.warn("Could not read the Wikipedia article:", reason);
                        failures.push("article");
                    }
                } else {
                    reportFailure("article", articleResult);
                }

                if (failures.length) {
                    const articleNotFound =
                        summaryResult.status === "fulfilled" &&
                        summaryResult.value.status === 404 &&
                        articleResult.status === "fulfilled" &&
                        articleResult.value.status === 404;

                    if (articleNotFound) {
                        setWikipediaArticleMissing(true);
                        setError(
                            "A dedicated English Wikipedia article was not found for this site. Local heritage details are still available."
                        );
                        return;
                    }

                    const failedContent =
                        failures.length === 2
                            ? "The Wikipedia summary and article"
                            : `The Wikipedia ${failures[0]}`;
                    setError(
                        `${failedContent} could not be loaded. Local heritage details are still available.`
                    );
                }
            } catch (reason) {
                console.warn("Wikipedia content could not be loaded:", reason);
                setError("Unable to load the heritage archive right now.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        void loadWikipedia();

        return () => {
            cancelled = true;
        };
    }, [site]);

    /* -------------------------------------------------------
       NOT FOUND
       ------------------------------------------------------- */

    if (!site) {
        return (
            <main className="heritage-page heritage-page--crimson site-detail-page min-h-screen text-[#F5EFE3]">
                <nav className="border-b border-[#B08A4A]/30 px-8 py-5">
                    <div className="mx-auto flex max-w-7xl items-center justify-between">
                        <Link
                            href="/explore"
                            className="font-serif text-2xl tracking-wide text-[#541B35]"
                        >
                            ITIHAAS
                        </Link>
                    </div>
                </nav>
                <div className="mx-auto max-w-7xl px-8 py-24 text-center">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">
                        Heritage Archive
                    </p>
                    <h1 className="mt-4 font-serif text-5xl text-[#541B35]">
                        Monument Not Found
                    </h1>
                    <p className="mt-5 text-[#291522]/60">
                        We could not locate this historical archive.
                    </p>
                    <Link
                        href="/explore"
                        className="mt-8 inline-block rounded-full bg-[#541B35] px-7 py-3 text-sm text-white hover:bg-[#B83268]"
                    >
                        Return to Exploration
                    </Link>
                </div>
            </main>
        );
    }

    /* -------------------------------------------------------
       DERIVED VALUES
       ------------------------------------------------------- */

    const stateName =
        site.stateName ||
        site.location?.split(",").pop()?.trim() ||
        "India";
    const stateSlug =
        site.stateSlug ||
        stateName.toLowerCase().replace(/\s+/g, "-");
    const stateExploreHref = `/explore/${stateSlug}`;
    const stateLabel = `${stateName} Heritage`;
    const wikipediaSearchUrl = `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(
        `${site.name} ${site.location}`
    )}`;
    const wikipediaSourceUrl = wikipediaArticleMissing
        ? wikipediaSearchUrl
        : `https://en.wikipedia.org/wiki/${encodeURIComponent(
              (site.wikiTitle || site.name).replace(/ /g, "_")
          )}`;

    const lat = site.latitude ?? null;
    const lng = site.longitude ?? null;
    const hasCoords = lat !== null && lng !== null;
    const stateCenter = getStateCenter(site.location);

    /* -------------------------------------------------------
       RENDER
       ------------------------------------------------------- */

    return (
        <main className="heritage-page heritage-page--crimson site-detail-page min-h-screen text-[#F5EFE3]">

            {/* =============================================
                NAVBAR  — identical to Hampi
                ============================================= */}

            <nav className="border-b border-[#B08A4A]/30 px-8 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">

                    <Link
                        href="/explore"
                        className="font-serif text-2xl tracking-wide text-[#541B35]"
                    >
                        ITIHAAS
                    </Link>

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

                    <Link
                        href="/login"
                        className="rounded-full border border-[#541B35]/20 px-5 py-2 text-sm text-[#541B35] transition hover:border-[#B83268] hover:text-[#B83268]"
                    >
                        Logout
                    </Link>

                </div>
            </nav>

            {/* =============================================
                BREADCRUMB  — identical to Hampi
                ============================================= */}

            <div className="mx-auto max-w-7xl px-8 pt-8">
                <Link
                    href={stateExploreHref}
                    className="text-xs uppercase tracking-[0.25em] text-[#9A493C] hover:text-[#541B35]"
                >
                    ← {stateLabel}
                </Link>
            </div>

            {/* =============================================
                HERO  — identical layout to Hampi
                ============================================= */}

            <section className="mx-auto max-w-7xl px-8 pb-14 pt-10">
                <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center">

                    {/* IMAGE */}
                    <div className="relative min-h-[500px] overflow-hidden rounded-2xl bg-[#C8B7C9]">
                        {summary?.thumbnail?.source ||
                        summary?.originalimage?.source ||
                        fallbackImage?.url ? (
                            <img
                                src={
                                    summary?.thumbnail?.source ||
                                    summary?.originalimage?.source ||
                                    fallbackImage?.url ||
                                    ""
                                }
                                alt={site.name}
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <p className="text-sm text-[#541B35]/60">
                                    {loading
                                        || fallbackImageLoading
                                        ? `Loading ${site.name} image...`
                                        : "Image unavailable"}
                                </p>
                            </div>
                        )}

                        {fallbackImage && (
                            <a
                                href={fallbackImage.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute bottom-4 right-4 z-10 rounded bg-[#291522]/75 px-2 py-1 text-[10px] text-[#F5EFE3]"
                            >
                                Photo: {fallbackImage.credit}
                                {fallbackImage.license
                                    ? ` · ${fallbackImage.license}`
                                    : ""}
                            </a>
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-[#291522]/80 via-transparent to-transparent" />

                        <div className="absolute bottom-8 left-8 text-[#F5EFE3]">
                            <p className="text-xs uppercase tracking-[0.3em]">
                                {stateName}
                            </p>
                            <p className="mt-2 font-serif text-3xl">
                                {site.archive?.architecturalStyle
                                    ? site.archive.architecturalStyle
                                        .split(" ")
                                        .slice(0, 3)
                                        .join(" ")
                                    : "Heritage"}
                            </p>
                        </div>
                    </div>

                    {/* TITLE */}
                    <div className="site-detail-copy">
                        <p className="text-sm uppercase tracking-[0.3em] text-[#9A493C]">
                            Heritage Archive
                        </p>

                        <h1 className="mt-4 font-serif text-6xl leading-tight text-[#541B35]">
                            {site.name}
                        </h1>

                        <p className="mt-5 text-lg leading-8 text-[#291522]/70">
                            {summary?.description || site.description}
                        </p>

                        {/* INTRO CARD */}
                        <div className="mt-8 border-l-2 border-[#B83268] bg-[#FBF8F1] px-6 py-5">
                            <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">
                                Heritage Site
                            </p>
                            <p className="mt-3 font-serif text-2xl text-[#541B35]">
                                {site.name}
                            </p>
                            <p className="mt-3 text-sm leading-7 text-[#291522]/65">
                                {site.description}
                            </p>
                        </div>

                        {/* TAGS */}
                        <div className="mt-7 flex flex-wrap gap-3">
                            <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">
                                {stateName}
                            </span>
                            {site.period && (
                                <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">
                                    {site.period}
                                </span>
                            )}
                            <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">
                                Heritage
                            </span>
                            {site.archive?.unescoStatus
                                ?.toLowerCase()
                                .includes("world heritage") && (
                                    <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs uppercase tracking-wider">
                                        UNESCO
                                    </span>
                                )}
                        </div>

                        {/* BUTTONS */}
                        <div className="mt-8 flex flex-wrap items-center gap-4">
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
                                <p
                                    role="status"
                                    className="text-sm text-[#541B35]"
                                >
                                    {favouriteMessage}
                                </p>
                            )}

                            <Link href="/assistant" className="rounded-full border border-[#541B35] px-7 py-3 text-sm text-[#541B35] transition hover:bg-[#541B35] hover:text-white">
                                Ask ITIHAAS
                            </Link>
                        </div>
                    </div>

                </div>
            </section>

            {/* =============================================
                LOCATION  — identical to Hampi (Leaflet, 2 maps)
                ============================================= */}

            {hasCoords && (
                <section className="border-y border-[#B08A4A]/30">
                    <div className="mx-auto my-8 max-w-7xl rounded-2xl bg-[#FBF8F1] px-8 py-16">

                        <div className="mb-10">
                            <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">
                                Location
                            </p>
                            <h2 className="mt-3 font-serif text-4xl text-[#541B35]">
                                Where is {site.name}?
                            </h2>
                            <p className="mt-4 max-w-2xl text-[#291522]/60">
                                Explore {site.name}&apos;s position within
                                India and its location within {stateName}.
                            </p>
                        </div>

                        <div className="grid gap-8 lg:grid-cols-2">

                            {/* INDIA MAP */}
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
                                        📍 {site.name}
                                    </span>
                                </div>
                                <LocationMap
                                    lat={lat!}
                                    lng={lng!}
                                    label={site.name}
                                    type="india"
                                    stateCenter={stateCenter}
                                />
                            </div>

                            {/* STATE MAP */}
                            <div>
                                <div className="mb-4 flex items-end justify-between">
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.2em] text-[#9A493C]">
                                            State Location
                                        </p>
                                        <h3 className="mt-1 font-serif text-2xl text-[#541B35]">
                                            Location within {stateName}
                                        </h3>
                                    </div>
                                    <span className="text-xs text-[#291522]/45">
                                        📍 {site.name}
                                    </span>
                                </div>
                                <LocationMap
                                    lat={lat!}
                                    lng={lng!}
                                    label={site.name}
                                    type="state"
                                    stateCenter={stateCenter}
                                />
                            </div>

                        </div>

                        {/* COORDINATES BAR */}
                        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#B08A4A]/25 pt-6">
                            <div>
                                <p className="text-xs uppercase tracking-[0.2em] text-[#291522]/45">
                                    Coordinates
                                </p>
                                <p className="mt-1 font-serif text-xl text-[#541B35]">
                                    {lat!.toFixed(5)}° N, {lng!.toFixed(5)}° E
                                </p>
                            </div>
                            <p className="text-sm text-[#291522]/55">
                                {site.location}
                            </p>
                        </div>

                    </div>
                </section>
            )}

            {/* =============================================
                MAIN READING AREA
                Wikipedia article (left) + sticky sidebar (right)
                — identical layout to Hampi
                ============================================= */}

            <section>
                <div className="mx-auto grid max-w-7xl gap-12 px-8 py-16 lg:grid-cols-[minmax(0,1fr)_390px]">

                    {/* LEFT — WIKIPEDIA */}
                    <article className="rounded-2xl bg-[#FBF8F1] p-8">
                        <div className="mb-10">
                            <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">
                                Heritage Documentation
                            </p>
                            <h2 className="mt-3 font-serif text-4xl text-[#541B35]">
                                About {site.name}
                            </h2>
                        </div>

                        {loading && (
                            <div className="rounded-2xl border border-[#B08A4A]/30 p-8">
                                <p className="text-[#291522]/60">
                                    Loading the heritage archive...
                                </p>
                            </div>
                        )}

                        {error && (
                            <div className="rounded-2xl border border-[#9A493C]/40 bg-[#9A493C]/5 p-8">
                                <p className="text-[#541B35]">{error}</p>
                                {wikipediaArticleMissing && (
                                    <a
                                        href={wikipediaSearchUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-4 inline-block text-sm text-[#8F3658] underline hover:text-[#541B35]"
                                    >
                                        Search Wikipedia for {site.name} ↗
                                    </a>
                                )}
                            </div>
                        )}

                        {article?.html && !loading && (
                            <div
                                className="wiki-content"
                                dangerouslySetInnerHTML={{
                                    __html: article.html,
                                }}
                            />
                        )}
                    </article>

                    {/* RIGHT — STICKY KNOWLEDGE PANEL */}
                    <aside className="lg:sticky lg:top-6 lg:h-[calc(100vh-48px)] lg:self-start">
                        <div className="flex h-full max-h-[calc(100vh-48px)] flex-col overflow-hidden rounded-2xl border border-[#B08A4A]/40 bg-[#F5EFE3] shadow-[0_18px_45px_rgba(41,21,34,0.08)]">

                            {/* PANEL IMAGE */}
                            {summary?.thumbnail?.source && (
                                <div className="h-52 shrink-0 overflow-hidden">
                                    <img
                                        src={summary.thumbnail.source}
                                        alt={site.name}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                            )}

                            {/* SCROLLABLE CONTENT */}
                            <div className="min-h-0 flex-1 overflow-y-auto px-7 py-7">

                                {/* HEADER */}
                                <div className="border-b border-[#DDCFBA] pb-6">
                                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">
                                        {site.name.toUpperCase()} AT A GLANCE
                                    </p>
                                    <h3 className="font-serif text-[30px] leading-tight font-medium text-[#541B35]">
                                        {site.name}
                                    </h3>
                                    {summary?.description && (
                                        <p className="mt-2 text-[13px] leading-6 text-[#7D7074]">
                                            {summary.description}
                                        </p>
                                    )}
                                </div>

                                {/* FACTS */}
                                <div>
                                    <Fact label="LOCATION">
                                        {site.location}
                                    </Fact>

                                    {site.period && (
                                        <Fact label="HISTORIC PERIOD">
                                            {site.period}
                                        </Fact>
                                    )}

                                    {/* TYPE / CLASSIFICATION */}
                                    {panelFacts.type && (
                                        <Fact label="TYPE">
                                            {panelFacts.type}
                                        </Fact>
                                    )}

                                    {/* BUILT DATE — static archive first, then extracted */}
                                    {(site.archive?.facts?.built || panelFacts.builtDate) && (
                                        <Fact label="BUILT">
                                            {site.archive?.facts?.built || panelFacts.builtDate!}
                                        </Fact>
                                    )}

                                    {/* BUILT BY / PATRON */}
                                    {(site.archive?.facts?.patron || site.archive?.dynasty || panelFacts.builtBy) && (
                                        <Fact label="BUILT BY / PATRON">
                                            {site.archive?.facts?.patron || site.archive?.dynasty || panelFacts.builtBy!}
                                        </Fact>
                                    )}

                                    {/* DYNASTY */}
                                    {site.archive?.dynasty && site.archive?.facts?.patron && (
                                        <Fact label="DYNASTY">
                                            {site.archive.dynasty}
                                        </Fact>
                                    )}

                                    {/* ARCHITECTURAL STYLE */}
                                    {(site.archive?.architecturalStyle || panelFacts.architecturalStyle) && (
                                        <Fact label="ARCHITECTURAL STYLE">
                                            {site.archive?.architecturalStyle || panelFacts.architecturalStyle!}
                                        </Fact>
                                    )}

                                    {/* RELIGION */}
                                    {panelFacts.religion && (
                                        <Fact label="RELIGION">
                                            {panelFacts.religion}
                                        </Fact>
                                    )}

                                    {/* DEITY / DEDICATION */}
                                    {panelFacts.deity && (
                                        <Fact label="DEDICATED TO">
                                            {panelFacts.deity}
                                        </Fact>
                                    )}

                                    {/* MATERIAL */}
                                    {(site.archive?.facts?.material || panelFacts.material) && (
                                        <Fact label="MATERIAL">
                                            {site.archive?.facts?.material || panelFacts.material!}
                                        </Fact>
                                    )}

                                    {hasCoords && (
                                        <Fact label="COORDINATES">
                                            {lat!.toFixed(5)}° N,{" "}
                                            {lng!.toFixed(5)}° E
                                        </Fact>
                                    )}

                                    {/* UNESCO — static archive first, then extracted */}
                                    {(site.archive?.unescoStatus || panelFacts.unescoStatus) && (
                                        <Fact label="UNESCO STATUS">
                                            {site.archive?.unescoStatus || panelFacts.unescoStatus!}
                                        </Fact>
                                    )}
                                </div>

                                {/* WHY IT MATTERS */}
                                {site.archive?.significance && (
                                    <div className="mt-5 border-y border-[#D8C9B5] py-6">
                                        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">
                                            WHY IT MATTERS
                                        </p>
                                        <p className="text-[12px] leading-[1.75] text-[#665A5E]">
                                            {site.archive.significance}
                                        </p>
                                    </div>
                                )}

                                {/* QUICK TIMELINE — static archive first, then extracted */}
                                {(() => {
                                    const tl = site.archive?.timeline?.length
                                        ? site.archive.timeline
                                        : panelFacts.timeline ?? [];
                                    return tl.length > 0 ? (
                                        <div className="border-b border-[#D8C9B5] py-6">
                                            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">
                                                QUICK TIMELINE
                                            </p>
                                            <div className="space-y-4">
                                                {tl.map((item, i) => (
                                                    <div key={i}>
                                                        <p className="text-xs font-semibold text-[#541B35]">
                                                            {item.year}
                                                        </p>
                                                        <p className="mt-1 text-[11px] leading-5 text-[#665A5E]">
                                                            {item.event}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : null;
                                })()}

                                {/* SOURCES */}
                                <div className="py-6">
                                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A493C]">
                                        SOURCES
                                    </p>
                                    <a
                                        href={wikipediaSourceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block border-b border-[#E2D7C7] py-2.5 text-xs text-[#8F3658] hover:text-[#541B35]"
                                    >
                                        {wikipediaArticleMissing
                                            ? "Search Wikipedia ↗"
                                            : "Wikipedia ↗"}
                                    </a>
                                    {site.archive?.sources?.map((src, i) => (
                                        <a
                                            key={i}
                                            href={src.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block border-b border-[#E2D7C7] py-2.5 text-xs text-[#8F3658] hover:text-[#541B35] last:border-b-0"
                                        >
                                            {src.title} ↗
                                        </a>
                                    ))}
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

                            {/* PANEL FOOTER */}
                            <div className="flex shrink-0 items-center justify-between bg-[#291522] px-7 py-3 text-[8px] font-semibold tracking-[0.18em] text-[#E8D9C5]">
                                <span>ITIHAAS HERITAGE ARCHIVE</span>
                                <span>INDIA</span>
                            </div>

                        </div>
                    </aside>

                </div>
            </section>

            {/* =============================================
                3D EXPERIENCE PLACEHOLDER  — identical to Hampi
                ============================================= */}

            <section className="border-t border-[#B08A4A]/30 bg-[#FBF8F1] px-8 py-16">
                <div className="mx-auto max-w-5xl text-center">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#9A493C]">
                        Interactive Experience
                    </p>
                    <h2 className="mt-3 font-serif text-4xl text-[#541B35]">
                        Explore {site.name} in 3D
                    </h2>
                    <p className="mx-auto mt-4 max-w-2xl text-[#291522]/60">
                        Selected heritage sites can later include interactive
                        3D models for deeper exploration.
                    </p>
                    <button className="mt-7 rounded-full border border-[#541B35] px-7 py-3 text-sm text-[#541B35]">
                        3D Experience — Coming Soon
                    </button>
                </div>
            </section>

            {/* =============================================
                SOURCE / LICENSE  — identical to Hampi
                ============================================= */}

            <section className="border-t border-[#B08A4A]/30 bg-[#FBF8F1] px-8 py-10">
                <div className="mx-auto max-w-5xl text-center">
                    <p className="text-xs leading-6 text-[#291522]/50">
                        Heritage article content and media are retrieved from
                        Wikimedia/Wikipedia. Appropriate attribution and
                        licensing information will be preserved in the final
                        implementation.
                    </p>
                    {article?.license?.title && (
                        <p className="mt-2 text-xs text-[#291522]/50">
                            Article license: {article.license.title}
                        </p>
                    )}
                </div>
            </section>

            {/* =============================================
                FOOTER  — identical to Hampi
                ============================================= */}

            <footer className="border-t border-[#B08A4A]/30 px-8 py-8 text-center text-sm text-[#291522]/60">
                ITIHAAS — Interactive Technology for Indian Heritage Archive
                and Exploration System
            </footer>

            {/* =============================================
                GLOBAL STYLES  — identical to Hampi
                ============================================= */}

            <style jsx global>{`
                html {
                    scroll-behavior: smooth;
                }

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
                    color: #541b35;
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
                    color: #b83268;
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
                    background: #f5efe3;
                }

                /* Hide Wikipedia's infobox — ITIHAAS has its own panel */
                .wiki-content .infobox {
                    display: none !important;
                }

                /* Hide Wikipedia's location maps — ITIHAAS has its own */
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

                .leaflet-container {
                    font-family: inherit;
                    background: #e8e0d2;
                }

                .leaflet-control-attribution {
                    font-size: 9px;
                    background: rgba(245, 239, 227, 0.9) !important;
                }

                .leaflet-tooltip {
                    border: 1px solid rgba(176, 138, 74, 0.5);
                    background: #291522;
                    color: #f5efe3;
                    box-shadow: none;
                    border-radius: 8px;
                    padding: 7px 10px;
                }

                .leaflet-tooltip:before {
                    border-top-color: #291522;
                }

                .leaflet-popup-content-wrapper {
                    background: #f5efe3;
                    color: #291522;
                    border-radius: 10px;
                }

                .leaflet-popup-tip {
                    background: #f5efe3;
                }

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

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HeritageSite } from "@/lib/heritageSites";
import { createClient } from "@/lib/supabase";

type HeritageArchiveProps = {
    site: HeritageSite;
};

type WikiData = {
    extract?: string;
    thumbnail?: {
        source: string;
    };
    originalimage?: {
        source: string;
    };
};

function InfoCard({
    title,
    content,
}: {
    title: string;
    content: string;
}) {
    return (
        <div className="rounded-2xl border border-[#B08A4A]/30 bg-[#FAF8F3] p-7">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-[#9A493C]">
                {title}
            </p>

            <p className="leading-7 text-[#291522]/80">
                {content || "Information will be added to the archive."}
            </p>
        </div>
    );
}

export default function HeritageArchive({ site }: HeritageArchiveProps) {
    const supabase = createClient();
    const [heroImage, setHeroImage] = useState<string | null>(null);
    const [articleHtml, setArticleHtml] = useState("");
    const [loadingImage, setLoadingImage] = useState(true);
    const [loadingArticle, setLoadingArticle] = useState(true);
    const [favourite, setFavourite] = useState(false);
    const [favouriteLoading, setFavouriteLoading] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);

    // ----------------------------------
    // USER
    // ----------------------------------

    useEffect(() => {
        const getUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUserId(data.user?.id || null);
        };

        getUser();
    }, []);

    // ----------------------------------
    // HERO IMAGE
    // ----------------------------------

    useEffect(() => {
        let cancelled = false;

        const fetchImage = async () => {
            setLoadingImage(true);
            setHeroImage(null);

            try {
                const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
                    site.wikiTitle
                )}`;

                const response = await fetch(wikiUrl);
                const data: WikiData = await response.json();

                if (!cancelled) {
                    setHeroImage(
                        data.originalimage?.source ||
                        data.thumbnail?.source ||
                        null
                    );
                }
            } catch (error) {
                console.error("Image loading failed:", error);
            } finally {
                if (!cancelled) setLoadingImage(false);
            }
        };

        fetchImage();

        return () => {
            cancelled = true;
        };
    }, [site.wikiTitle]);

    // ----------------------------------
    // WIKIPEDIA ARTICLE
    // ----------------------------------

    useEffect(() => {
        let cancelled = false;

        const fetchArticle = async () => {
            setLoadingArticle(true);
            setArticleHtml("");

            try {
                const response = await fetch(
                    `https://en.wikipedia.org/w/rest.php/v1/page/${encodeURIComponent(
                        site.wikiTitle
                    )}/with_html`
                );

                if (!response.ok) {
                    throw new Error("Article could not be loaded");
                }

                const data = await response.json();

                if (!cancelled && data.html) {
                    setArticleHtml(data.html);
                }
            } catch (error) {
                console.error("Article loading failed:", error);
            } finally {
                if (!cancelled) setLoadingArticle(false);
            }
        };

        fetchArticle();

        return () => {
            cancelled = true;
        };
    }, [site.wikiTitle]);

    // ----------------------------------
    // FAVOURITES
    // ----------------------------------

    useEffect(() => {
        if (!userId) return;

        const checkFavourite = async () => {
            const { data } = await supabase
                .from("favourites")
                .select("*")
                .eq("user_id", userId)
                .eq("site_href", site.href)
                .maybeSingle();

            setFavourite(!!data);
        };

        checkFavourite();
    }, [userId, site.href]);

    const toggleFavourite = async () => {
        if (!userId || favouriteLoading) return;

        setFavouriteLoading(true);

        try {
            if (favourite) {
                await supabase
                    .from("favourites")
                    .delete()
                    .eq("user_id", userId)
                    .eq("site_href", site.href);

                setFavourite(false);
            } else {
                await supabase
                    .from("favourites")
                    .insert({
                        user_id: userId,
                        site_name: site.name,
                        site_href: site.href,
                    });

                setFavourite(true);
            }
        } catch (error) {
            console.error("Favourite error:", error);
        } finally {
            setFavouriteLoading(false);
        }
    };

    // ----------------------------------
    // LOCATION
    // ----------------------------------

    const mapQuery = encodeURIComponent(site.location);

    // ----------------------------------
    // PAGE
    // ----------------------------------

    return (
        <main className="min-h-screen bg-[#F5EFE3] text-[#291522]">

            {/* NAVBAR */}

            <nav className="border-b border-[#B08A4A]/30 px-6 py-5 md:px-10">
                <div className="mx-auto flex max-w-7xl items-center justify-between">

                    <Link
                        href="/explore"
                        className="font-serif text-2xl tracking-wide text-[#541B35]"
                    >
                        ITIHAAS
                    </Link>

                    <div className="hidden items-center gap-7 md:flex">
                        <Link href="/explore">Explore</Link>
                        <Link href="/search">Search</Link>
                        <Link href="/favourites">Favourites</Link>
                        <Link href="/recommendations">Recommendations</Link>
                        <Link href="/assistant">Assistant</Link>
                    </div>

                    <Link
                        href="/login"
                        className="rounded-full border border-[#541B35]/20 px-5 py-2 text-sm"
                    >
                        Logout
                    </Link>

                </div>
            </nav>

            {/* BREADCRUMB */}

            <div className="mx-auto max-w-7xl px-8 pt-8">
                <Link
                    href="/explore/karnataka"
                    className="text-xs uppercase tracking-[0.25em] text-[#9A493C]"
                >
                    ← Karnataka Heritage
                </Link>
            </div>

            {/* HERO */}

            <section className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-8 py-12 lg:grid-cols-2">

                {/* IMAGE */}

                <div className="relative min-h-[420px] overflow-hidden rounded-3xl bg-[#C8B7C9]">

                    {heroImage && !loadingImage ? (
                        <img
                            src={heroImage}
                            alt={site.name}
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full min-h-[420px] items-center justify-center">
                            <p>
                                {loadingImage
                                    ? "Loading monument..."
                                    : "Image unavailable"}
                            </p>
                        </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#291522]/70 via-transparent to-transparent" />

                    <div className="absolute bottom-8 left-8 text-white">
                        <p className="mb-2 text-sm uppercase tracking-[0.3em]">
                            Karnataka Heritage
                        </p>

                        <h2 className="font-serif text-3xl">
                            {site.name}
                        </h2>
                    </div>

                </div>

                {/* INFORMATION */}

                <div className="flex flex-col justify-center">

                    <p className="mb-5 text-sm uppercase tracking-[0.3em] text-[#9A493C]">
                        ITIHAAS HERITAGE ARCHIVE
                    </p>

                    <h1 className="mb-6 font-serif text-5xl leading-tight text-[#541B35] md:text-6xl">
                        {site.name}
                    </h1>

                    <p className="mb-4 text-lg text-[#291522]/60">
                        {site.location}
                    </p>

                    <p className="mb-6 tracking-wide text-[#9A493C]">
                        {site.period}
                    </p>

                    <p className="text-lg leading-8 text-[#291522]/80">
                        {site.description}
                    </p>

                    <div className="mt-8 flex flex-wrap gap-3">

                        <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs tracking-wider">
                            HISTORICAL SITE
                        </span>

                        <span className="rounded-full border border-[#B08A4A]/40 px-4 py-2 text-xs tracking-wider">
                            INDIAN HERITAGE
                        </span>

                    </div>

                    <div className="mt-8 flex flex-wrap gap-4">

                        <button
                            onClick={toggleFavourite}
                            disabled={!userId || favouriteLoading}
                            className="rounded-full bg-[#541B35] px-7 py-3 text-[#F5EFE3] transition hover:bg-[#6C2D4C] disabled:opacity-50"
                        >
                            {favouriteLoading
                                ? "Please wait..."
                                : favourite
                                    ? "♥ Saved to Favourites"
                                    : "♡ Add to Favourites"}
                        </button>

                        <Link
                            href="/assistant"
                            className="rounded-full border border-[#541B35]/30 px-7 py-3 text-[#541B35]"
                        >
                            Ask ITIHAAS →
                        </Link>

                    </div>

                </div>

            </section>

            {/* HISTORY */}

            <section className="mx-auto max-w-7xl px-8 py-16">

                <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9A493C]">
                    Explore the Past
                </p>

                <h2 className="mb-8 font-serif text-4xl text-[#541B35]">
                    History & Heritage
                </h2>

                <p className="mb-12 max-w-5xl text-lg leading-8">
                    {site.archive?.introduction || site.description}
                </p>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                    <InfoCard
                        title="Ruling Dynasty"
                        content={site.archive?.dynasty || "Historical information unavailable."}
                    />

                    <InfoCard
                        title="Architectural Style"
                        content={site.archive?.architecturalStyle || "Historical information unavailable."}
                    />

                    <InfoCard
                        title="Cultural Significance"
                        content={site.archive?.significance || "Historical information unavailable."}
                    />

                    <InfoCard
                        title="UNESCO Status"
                        content={site.archive?.unescoStatus || "Historical information unavailable."}
                    />

                </div>

            </section>

            {/* LOCATION */}

            <section className="mx-auto max-w-7xl px-8 py-16">

                <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9A493C]">
                    Discover the Location
                </p>

                <h2 className="mb-8 font-serif text-4xl text-[#541B35]">
                    Where History Lives
                </h2>

                <div className="overflow-hidden rounded-3xl border border-[#B08A4A]/30 bg-white">

                    <iframe
                        title={`${site.name} location`}
                        src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`}
                        width="100%"
                        height="450"
                        loading="lazy"
                        className="border-0"
                    />

                </div>

                <p className="mt-4 text-sm text-[#291522]/60">
                    {site.location}
                </p>

            </section>

            {/* TIMELINE */}

            {site.archive?.timeline && site.archive.timeline.length > 0 && (
                <section className="mx-auto max-w-7xl px-8 py-16">

                    <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9A493C]">
                        Through the Ages
                    </p>

                    <h2 className="mb-12 font-serif text-4xl text-[#541B35]">
                        Historical Timeline
                    </h2>

                    <div className="space-y-8 border-l-2 border-[#B08A4A] pl-8">

                        {site.archive.timeline.map((item, index) => (
                            <div key={index} className="relative">

                                <div className="absolute -left-[41px] top-2 h-4 w-4 rounded-full border-4 border-[#F5EFE3] bg-[#9A493C]" />

                                <p className="mb-2 font-serif text-2xl text-[#9A493C]">
                                    {item.year}
                                </p>

                                <p className="leading-7 text-[#291522]/80">
                                    {item.event}
                                </p>

                            </div>
                        ))}

                    </div>

                </section>
            )}

            {/* WIKIPEDIA ARTICLE */}

            <section className="mx-auto max-w-7xl px-8 py-16">

                <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9A493C]">
                    Historical Records
                </p>

                <h2 className="mb-8 font-serif text-4xl text-[#541B35]">
                    Explore the Complete History
                </h2>

                <div className="rounded-3xl border border-[#B08A4A]/30 bg-white/70 p-8 md:p-12">

                    {loadingArticle ? (
                        <p className="py-12 text-center">
                            Loading historical records...
                        </p>
                    ) : articleHtml ? (
                        <div
                            className="wiki-content"
                            dangerouslySetInnerHTML={{ __html: articleHtml }}
                        />
                    ) : (
                        <p className="py-12 text-center">
                            Historical content could not be loaded.
                        </p>
                    )}

                </div>

            </section>

            {/* SOURCES */}

            {site.archive?.sources && site.archive.sources.length > 0 && (
                <section className="mx-auto max-w-7xl px-8 py-16">

                    <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9A493C]">
                        Research & References
                    </p>

                    <h2 className="mb-8 font-serif text-4xl text-[#541B35]">
                        Sources
                    </h2>

                    <div className="space-y-4">

                        {site.archive.sources.map((source, index) => (
                            <a
                                key={index}
                                href={source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block rounded-2xl border border-[#B08A4A]/30 bg-white/60 p-5 text-[#9A493C] transition hover:bg-white"
                            >
                                {source.title} ↗
                            </a>
                        ))}

                    </div>

                </section>
            )}

            {/* FOOTER */}

            <footer className="mt-16 border-t border-[#B08A4A]/30 px-8 py-12 text-center">

                <Link
                    href="/explore"
                    className="font-serif text-2xl tracking-wide text-[#541B35]"
                >
                    ITIHAAS
                </Link>

                <p className="mt-4 text-sm text-[#291522]/50">
                    Preserving India's stories. Exploring its history.
                </p>

            </footer>

            {/* WIKIPEDIA STYLING */}

            <style jsx global>{`
                .wiki-content {
                    color: #291522;
                    font-family: Georgia, serif;
                    font-size: 17px;
                    line-height: 2;
                    max-width: 100%;
                }

                .wiki-content h2 {
                    font-family: Arial, sans-serif;
                    font-size: 30px;
                    font-weight: 700;
                    color: #541B35;
                    margin-top: 55px;
                    margin-bottom: 20px;
                    padding-bottom: 12px;
                    border-bottom: 1px solid #B08A4A;
                }

                .wiki-content h3 {
                    font-family: Arial, sans-serif;
                    font-size: 23px;
                    font-weight: 600;
                    color: #9A493C;
                    margin-top: 35px;
                    margin-bottom: 15px;
                }

                .wiki-content p {
                    margin-bottom: 24px;
                }

                .wiki-content a {
                    color: #9A493C;
                    text-decoration: underline;
                    text-underline-offset: 3px;
                }

                .wiki-content ul,
                .wiki-content ol {
                    padding-left: 30px;
                    margin-bottom: 25px;
                }

                .wiki-content li {
                    margin-bottom: 10px;
                }

                .wiki-content figure {
                    margin: 35px auto;
                    max-width: 650px;
                }

                .wiki-content figure img {
                    width: 100%;
                    height: auto;
                    border-radius: 16px;
                }

                .wiki-content figcaption {
                    font-size: 14px;
                    color: #806C73;
                    text-align: center;
                    margin-top: 10px;
                }

                .wiki-content img {
                    max-width: 100%;
                    height: auto;
                    border-radius: 16px;
                }

                .wiki-content table {
                    display: block;
                    overflow-x: auto;
                    max-width: 100%;
                    border-collapse: collapse;
                    margin: 30px 0;
                }

                .wiki-content th,
                .wiki-content td {
                    border: 1px solid #B08A4A;
                    padding: 12px;
                }

                .wiki-content blockquote {
                    border-left: 4px solid #B08A4A;
                    padding: 15px 25px;
                    margin: 30px 0;
                    background: #F5EFE3;
                    font-style: italic;
                }

                .wiki-content .infobox,
                .wiki-content .mw-infobox,
                .wiki-content .toc,
                .wiki-content .mw-editsection {
                    display: none;
                }
            `}</style>

        </main>
    );
}
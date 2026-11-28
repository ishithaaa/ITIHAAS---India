"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

import { heritageSites as catalogue } from "@/lib/heritageSites";

type HeritageSite = {
    name: string;
    state: string;
    period: string;
    description: string;
    image: string;
    wikiTitle: string;
    href: string;
};

const heritageSites: HeritageSite[] = catalogue.map((site) => ({
    name: site.name,
    state: site.location.split(",").slice(-1)[0].trim(),
    period: site.period || "HISTORIC PERIOD",
    description: site.description,
    image: "",
    wikiTitle: site.wikiTitle,
    href: site.href,
}));

export default function SearchPage() {
    const router = useRouter();
    const supabase = createClient();

    const [query, setQuery] = useState("");
    const [siteImages, setSiteImages] = useState<Record<string, string>>({});
    useEffect(() => {
        let cancelled = false;

        const loadImages = async () => {
            const entries = await Promise.all(
                heritageSites.slice(0, 24).map(async (site) => {
                    try {
                        const title = site.wikiTitle.replace(/ /g, "_");

                        const response = await fetch(
                            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
                        );

                        if (!response.ok) {
                            return [site.name, site.image] as const;
                        }

                        const data = await response.json();

                        return [
                            site.name,
                            data.thumbnail?.source || site.image,
                        ] as const;
                    } catch {
                        return [site.name, site.image] as const;
                    }
                })
            );

            if (!cancelled) {
                setSiteImages(Object.fromEntries(entries));
            }
        };

        loadImages();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { user }, error } = await supabase.auth.getUser();

            if (error || !user) {
                router.replace("/login");
            }
        };

        checkAuth();
    }, []);

    const results = useMemo(() => {
        const search = query.trim().toLowerCase();

        if (!search) {
            return heritageSites;
        }

        return heritageSites.filter((site) =>
            `${site.name} ${site.state} ${site.period} ${site.description}`
                .toLowerCase()
                .includes(search)
        );
    }, [query]);

    return (
        <main className="search-page">

            {/* NAVBAR */}
            <header className="search-navbar">

                <button
                    className="brand"
                    onClick={() => router.push("/explore")}
                >
                    ITIHAAS
                </button>

                <nav>
                    <button onClick={() => router.push("/explore")}>
                        Explore
                    </button>

                    <button>
                        Favourites
                    </button>

                    <button>
                        Recommendations
                    </button>

                    <button>
                        Assistant
                    </button>
                </nav>

            </header>

            {/* SEARCH HEADER */}
            <section className="search-header">

                <div className="header-label">
                    THE ARCHIVE
                </div>

                <h1>
                    Search Heritage
                </h1>

                <p>
                    Discover monuments, historic sites and cultural landmarks
                    across the ITIHAAS archive.
                </p>

                <div className="search-box">

                    <span className="search-icon">
                        ⌕
                    </span>

                    <input
                        type="text"
                        value={query}
                        onChange={(event) =>
                            setQuery(event.target.value)
                        }
                        placeholder="Search heritage sites..."
                        autoFocus
                    />

                    {query && (
                        <button
                            className="clear-button"
                            onClick={() => setQuery("")}
                        >
                            ×
                        </button>
                    )}

                </div>

            </section>

            {/* RESULTS */}
            <section className="results-section">

                <div className="results-heading">

                    <div>
                        <span>
                            SEARCH RESULTS
                        </span>

                        <h2>
                            {query
                                ? `Results for "${query}"`
                                : "Featured Heritage"}
                        </h2>
                    </div>

                    <div className="result-count">
                        {results.length}{" "}
                        {results.length === 1 ? "site" : "sites"}
                    </div>

                </div>

                {results.length > 0 ? (

                    <div className="results-grid">

                        {results.map((site) => (

                            <article
                                key={site.name}
                                className="heritage-card"
                                onClick={() => router.push(site.href)}
                            >

                                <div className="card-image">

                                    {(siteImages[site.name] || site.image) ? (
                                        <img
                                            src={siteImages[site.name] || site.image}
                                            alt={site.name}
                                        />
                                    ) : (
                                        <div className="card-image-placeholder" aria-label={site.name} />
                                    )}

                                    <div className="card-overlay" />

                                    <span className="state-label">
                                        {site.state.toUpperCase()}
                                    </span>

                                </div>

                                <div className="card-content">

                                    <span className="period">
                                        {site.period}
                                    </span>

                                    <h3>
                                        {site.name}
                                    </h3>

                                    <p>
                                        {site.description}
                                    </p>

                                    <button
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            router.push(site.href);
                                        }}
                                    >
                                        Explore Archive →
                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                ) : (

                    <div className="empty-state">

                        <div className="empty-symbol">
                            ◇
                        </div>

                        <h2>
                            No heritage sites found
                        </h2>

                        <p>
                            Try searching for a different monument, state or
                            historical period.
                        </p>

                        <button
                            onClick={() => setQuery("")}
                        >
                            View All Sites →
                        </button>

                    </div>

                )}

            </section>

            {/* FOOTER */}
            <footer className="search-footer">

                <div>

                    <strong>
                        ITIHAAS
                    </strong>

                    <span>
                        Interactive Technology for Indian Heritage Archive
                        and Exploration System
                    </span>

                </div>

                <span>
                    INDIA · HERITAGE · HISTORY
                </span>

            </footer>

            <style jsx global>{`

                * {
                    box-sizing: border-box;
                }

                body {
                    margin: 0;
                    background: #f5efe3;
                    color: #291522;
                }

                .search-page {
                    min-height: 100vh;
                    background: #f5efe3;
                }

                /* NAVBAR */

                .search-navbar {
                    height: 76px;
                    padding: 0 5%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border-bottom: 1px solid rgba(84, 27, 53, 0.2);
                }

                .brand {
                    border: none;
                    background: none;
                    color: #541b35;
                    font-family: Georgia, serif;
                    font-size: 25px;
                    letter-spacing: 0.12em;
                    cursor: pointer;
                }

                .search-navbar nav {
                    display: flex;
                    gap: 30px;
                }

                .search-navbar nav button {
                    border: none;
                    background: none;
                    color: #541b35;
                    font-size: 12px;
                    letter-spacing: 0.1em;
                    text-transform: uppercase;
                    cursor: pointer;
                }

                /* HEADER */

                .search-header {
                    width: min(1050px, 90%);
                    margin: 0 auto;
                    padding: 90px 0 70px;
                    text-align: center;
                }

                .header-label {
                    color: #b83268;
                    font-size: 10px;
                    letter-spacing: 0.3em;
                }

                .search-header h1 {
                    margin: 16px 0 15px;
                    color: #291522;
                    font-family: Georgia, serif;
                    font-size: clamp(42px, 6vw, 68px);
                    font-weight: 400;
                }

                .search-header p {
                    max-width: 620px;
                    margin: 0 auto;
                    color: #806d75;
                    font-size: 15px;
                    line-height: 1.8;
                }

                /* SEARCH BOX */

                .search-box {
                    position: relative;
                    width: min(760px, 100%);
                    height: 70px;
                    display: flex;
                    align-items: center;
                    margin: 45px auto 0;
                    border: 1px solid rgba(84, 27, 53, 0.35);
                    border-radius: 4px;
                    background: rgba(255, 255, 255, 0.4);
                    transition: border-color 0.2s ease,
                        box-shadow 0.2s ease;
                }

                .search-box:focus-within {
                    border-color: #b83268;
                    box-shadow: 0 8px 30px rgba(84, 27, 53, 0.08);
                }

                .search-icon {
                    margin-left: 24px;
                    color: #b83268;
                    font-size: 30px;
                    line-height: 1;
                    transform: rotate(-15deg);
                }

                .search-box input {
                    flex: 1;
                    height: 100%;
                    padding: 0 20px;
                    border: none;
                    outline: none;
                    background: transparent;
                    color: #291522;
                    font-family: Arial, sans-serif;
                    font-size: 16px;
                }

                .search-box input::placeholder {
                    color: #9b898f;
                }

                .clear-button {
                    width: 45px;
                    height: 45px;
                    margin-right: 12px;
                    border: none;
                    border-radius: 50%;
                    background: rgba(200, 183, 201, 0.35);
                    color: #541b35;
                    font-size: 25px;
                    cursor: pointer;
                }

                /* RESULTS */

                .results-section {
                    width: min(1280px, 92%);
                    margin: 0 auto;
                    padding-bottom: 100px;
                }

                .results-heading {
                    display: flex;
                    align-items: flex-end;
                    justify-content: space-between;
                    gap: 20px;
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 1px solid rgba(84, 27, 53, 0.2);
                }

                .results-heading span {
                    color: #b83268;
                    font-size: 10px;
                    letter-spacing: 0.25em;
                }

                .results-heading h2 {
                    margin: 8px 0 0;
                    color: #291522;
                    font-family: Georgia, serif;
                    font-size: 30px;
                    font-weight: 400;
                }

                .result-count {
                    color: #806d75;
                    font-size: 12px;
                }

                /* CARDS */

                .results-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 24px;
                }

                .heritage-card {
                    overflow: hidden;
                    border: 1px solid rgba(84, 27, 53, 0.18);
                    border-radius: 15px;
                    background: #f8f2e8;
                    cursor: pointer;
                    transition: transform 0.25s ease,
                        box-shadow 0.25s ease;
                }

                .heritage-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 18px 35px rgba(41, 21, 34, 0.1);
                }

                .card-image {
                    position: relative;
                    height: 230px;
                    overflow: hidden;
                }

                .card-image img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    display: block;
                    transition: transform 0.4s ease;
                }

                .heritage-card:hover .card-image img {
                    transform: scale(1.04);
                }

                .card-overlay {
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(
                        to top,
                        rgba(41, 21, 34, 0.55),
                        transparent 65%
                    );
                }

                .state-label {
                    position: absolute;
                    left: 18px;
                    bottom: 16px;
                    color: #f5efe3;
                    font-size: 10px;
                    letter-spacing: 0.2em;
                }

                .card-content {
                    padding: 25px 22px 27px;
                }

                .period {
                    color: #b83268;
                    font-size: 9px;
                    letter-spacing: 0.22em;
                }

                .card-content h3 {
                    margin: 12px 0 9px;
                    color: #291522;
                    font-family: Georgia, serif;
                    font-size: 26px;
                    font-weight: 400;
                }

                .card-content p {
                    min-height: 82px;
                    margin: 0;
                    color: #806d75;
                    font-size: 13px;
                    line-height: 1.75;
                }

                .card-content button {
                    margin-top: 22px;
                    padding: 0;
                    border: none;
                    background: none;
                    color: #541b35;
                    font-size: 12px;
                    cursor: pointer;
                }

                .card-content button:hover {
                    color: #b83268;
                }

                /* EMPTY */

                .empty-state {
                    padding: 90px 20px;
                    text-align: center;
                    border: 1px solid rgba(84, 27, 53, 0.15);
                    background: rgba(200, 183, 201, 0.12);
                }

                .empty-symbol {
                    color: #b83268;
                    font-size: 35px;
                }

                .empty-state h2 {
                    margin: 20px 0 10px;
                    color: #541b35;
                    font-family: Georgia, serif;
                    font-size: 30px;
                    font-weight: 400;
                }

                .empty-state p {
                    color: #806d75;
                    font-size: 14px;
                }

                .empty-state button {
                    margin-top: 20px;
                    padding: 12px 20px;
                    border: none;
                    background: #541b35;
                    color: #f5efe3;
                    cursor: pointer;
                }

                /* FOOTER */

                .search-footer {
                    display: flex;
                    justify-content: space-between;
                    gap: 30px;
                    padding: 45px 5%;
                    background: #291522;
                    color: #f5efe3;
                }

                .search-footer strong {
                    display: block;
                    font-family: Georgia, serif;
                    font-size: 22px;
                    font-weight: 400;
                    letter-spacing: 0.12em;
                }

                .search-footer span {
                    color: #c8b7c9;
                    font-size: 10px;
                    letter-spacing: 0.15em;
                }

                .search-footer div span {
                    display: block;
                    margin-top: 8px;
                    letter-spacing: 0.04em;
                }

                @media (max-width: 1050px) {

                    .results-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }

                }

                @media (max-width: 700px) {

                    .search-navbar nav {
                        display: none;
                    }

                    .search-header {
                        padding-top: 60px;
                    }

                    .results-grid {
                        grid-template-columns: 1fr;
                    }

                    .results-heading {
                        align-items: flex-start;
                        flex-direction: column;
                    }

                    .search-footer {
                        flex-direction: column;
                    }

                }

            `}
            </style>

        </main>
    );
}
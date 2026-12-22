"use client";

import { type ChangeEvent, useMemo, useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { fetchHeritageImage, type HeritageImage } from "@/lib/heritageImages";

import { heritageSites as catalogue } from "@/lib/heritageSites";

type HeritageSite = {
    name: string;
    state: string;
    location: string;
    period: string;
    description: string;
    image: string;
    wikiTitle: string;
    href: string;
};

type IdentifiedSite = {
    name: string;
    location: string;
    description: string;
    href: string;
};

type IdentificationResponse = {
    site: IdentifiedSite | null;
};

const heritageSites: HeritageSite[] = catalogue.map((site) => ({
    name: site.name,
    state: site.location.split(",").slice(-1)[0].trim(),
    location: site.location,
    period: site.period || "HISTORIC PERIOD",
    description: site.description,
    image: "",
    wikiTitle: site.wikiTitle,
    href: site.href,
}));

const MAX_SOURCE_PHOTO_SIZE = 25 * 1024 * 1024;
const MAX_UPLOAD_PHOTO_SIZE = 8 * 1024 * 1024;
const SUPPORTED_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function preparePhoto(file: File): Promise<File> {
    const bitmap = await createImageBitmap(file);

    try {
        const maxDimension = 1600;
        const scale = Math.min(
            1,
            maxDimension / Math.max(bitmap.width, bitmap.height)
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));

        const context = canvas.getContext("2d");
        if (!context) {
            throw new Error("This browser could not prepare the photo.");
        }

        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

        const compressedPhoto = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
                (blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error("This browser could not prepare the photo."));
                    }
                },
                "image/jpeg",
                0.84
            );
        });

        return new File([compressedPhoto], "heritage-photo.jpg", {
            type: "image/jpeg",
        });
    } finally {
        bitmap.close();
    }
}

function isIdentificationResponse(
    value: unknown
): value is IdentificationResponse {
    if (typeof value !== "object" || value === null || !("site" in value)) {
        return false;
    }

    if (value.site === null) {
        return true;
    }

    if (typeof value.site !== "object" || value.site === null) {
        return false;
    }

    const site = value.site as Record<string, unknown>;
    return (
        typeof site.name === "string" &&
        typeof site.location === "string" &&
        typeof site.description === "string" &&
        typeof site.href === "string"
    );
}

export default function SearchPage() {
    const router = useRouter();
    const supabase = createClient();

    const [query, setQuery] = useState("");
    const [isIdentifying, setIsIdentifying] = useState(false);
    const [identification, setIdentification] =
        useState<IdentificationResponse | null>(null);
    const [identificationError, setIdentificationError] = useState("");
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [siteImages, setSiteImages] = useState<Record<string, HeritageImage>>({});
    const [loadingImages, setLoadingImages] = useState<Record<string, boolean>>({});
    const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
    const photoInputRef = useRef<HTMLInputElement>(null);
    const resultsGridRef = useRef<HTMLDivElement>(null);
    const requestedImages = useRef(new Set<string>());

    useEffect(() => {
        if (!photoPreview) return;

        return () => URL.revokeObjectURL(photoPreview);
    }, [photoPreview]);

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { user }, error } = await supabase.auth.getUser();

            if (error || !user) {
                router.replace("/login");
            }
        };

        checkAuth();
    }, []);

    const handlePhotoSelected = async (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        if (!file) return;

        setIdentification(null);
        setIdentificationError("");

        if (!SUPPORTED_PHOTO_TYPES.has(file.type)) {
            setIdentificationError("Choose a JPEG, PNG, or WebP photo.");
            input.value = "";
            return;
        }

        if (file.size > MAX_SOURCE_PHOTO_SIZE) {
            setIdentificationError("Choose a photo smaller than 25 MB.");
            input.value = "";
            return;
        }

        setPhotoPreview(URL.createObjectURL(file));
        setIsIdentifying(true);

        try {
            const photo = await preparePhoto(file);
            if (photo.size > MAX_UPLOAD_PHOTO_SIZE) {
                throw new Error("This photo is still too large. Try a smaller image.");
            }

            const formData = new FormData();
            formData.append("image", photo);

            const response = await fetch("/api/identify-site", {
                method: "POST",
                body: formData,
            });
            const responseBody: unknown = await response.json().catch(() => null);

            if (!response.ok) {
                const errorMessage =
                    typeof responseBody === "object" &&
                    responseBody !== null &&
                    "error" in responseBody &&
                    typeof responseBody.error === "string"
                        ? responseBody.error
                        : "The site could not be identified. Please try again.";
                throw new Error(errorMessage);
            }

            if (!isIdentificationResponse(responseBody)) {
                throw new Error("The identification service returned an invalid response.");
            }

            setIdentification(responseBody);
        } catch (error) {
            setIdentificationError(
                error instanceof Error
                    ? error.message
                    : "The site could not be identified. Please try again."
            );
        } finally {
            setIsIdentifying(false);
            input.value = "";
        }
    };

    const results = useMemo(() => {
        const search = query.trim().toLowerCase();

        if (!search) {
            return heritageSites;
        }

        return heritageSites.filter((site) =>
            site.name.toLowerCase().includes(search)
        );
    }, [query]);

    useEffect(() => {
        const grid = resultsGridRef.current;
        if (!grid) return;

        const loadImage = async (
            siteName: string,
            wikiTitle: string,
            location: string
        ) => {
            if (requestedImages.current.has(siteName)) return;
            requestedImages.current.add(siteName);
            setLoadingImages((current) => ({ ...current, [siteName]: true }));

            try {
                const image = await fetchHeritageImage(
                    siteName,
                    wikiTitle,
                    location
                );

                if (image) {
                    setSiteImages((current) => ({ ...current, [siteName]: image }));
                } else {
                    setFailedImages((current) => ({ ...current, [siteName]: true }));
                }
            } catch (imageError) {
                console.error(`Could not load image for ${siteName}:`, imageError);
                setFailedImages((current) => ({ ...current, [siteName]: true }));
            } finally {
                setLoadingImages((current) => ({ ...current, [siteName]: false }));
            }
        };

        const loadVisibleImages = () => {
            results.slice(0, 24).forEach((site) => {
                void loadImage(site.name, site.wikiTitle, site.location);
            });
        };

        if (typeof IntersectionObserver === "undefined") {
            loadVisibleImages();
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    const element = entry.target as HTMLElement;
                    const { siteName, wikiTitle, location } = element.dataset;

                    observer.unobserve(element);
                    if (siteName && wikiTitle && location) {
                        void loadImage(siteName, wikiTitle, location);
                    }
                });
            },
            { rootMargin: "200px" }
        );

        grid.querySelectorAll<HTMLElement>(
            "[data-site-name][data-wiki-title][data-location]"
        ).forEach((element) => {
            if (!requestedImages.current.has(element.dataset.siteName ?? "")) {
                observer.observe(element);
            }
        });

        return () => observer.disconnect();
    }, [results]);

    return (
        <main className="heritage-page heritage-page--crimson search-page">

            {/* NAVBAR */}
            <header className="search-navbar">

                <button
                    className="brand"
                    onClick={() => router.push("/explore")}
                >
                    ITIHAAS
                </button>

                <nav>
                    <Link href="/explore">
                        Explore
                    </Link>

                    <Link href="/favourites">
                        Favourites
                    </Link>

                    <Link href="/recommendations">
                        Recommendations
                    </Link>

                    <Link href="/assistant">
                        Assistant
                    </Link>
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
                            type="button"
                            className="clear-button"
                            onClick={() => setQuery("")}
                        >
                            ×
                        </button>
                    )}

                </div>

                <div className="visual-search">
                    <input
                        ref={photoInputRef}
                        className="visual-search-input"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        capture="environment"
                        aria-label="Take or upload a photo of a heritage site"
                        onChange={handlePhotoSelected}
                    />
                    <button
                        className="identify-button"
                        type="button"
                        disabled={isIdentifying}
                        onClick={() => photoInputRef.current?.click()}
                    >
                        {isIdentifying
                            ? "Identifying site..."
                            : "📷 Identify a site from a photo"}
                    </button>
                    <p className="visual-search-note">
                        Take a clear photo or choose one from your device. The
                        photo is sent to Groq for analysis and is not stored by
                        ITIHAAS.
                    </p>

                    {photoPreview && (
                        <img
                            className="identification-preview"
                            src={photoPreview}
                            alt="Photo submitted for site identification"
                        />
                    )}

                    {isIdentifying && (
                        <p className="identification-status" role="status">
                            Looking for a match in the ITIHAAS site catalogue...
                        </p>
                    )}

                    {identificationError && (
                        <p className="identification-error" role="alert">
                            {identificationError}
                        </p>
                    )}

                    {identification && (
                        <div className="identification-result" aria-live="polite">
                            {identification.site ? (
                                <>
                                    <span className="identification-label">
                                        LIKELY MATCH
                                    </span>
                                    <h2>{identification.site.name}</h2>
                                    <p className="identification-location">
                                        {identification.site.location}
                                    </p>
                                    <p>{identification.site.description}</p>
                                    <Link href={identification.site.href}>
                                        Explore this site →
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <h2>We couldn’t identify it confidently</h2>
                                    <p>
                                        Try a clear photo showing the whole site,
                                        or search for it by name.
                                    </p>
                                </>
                            )}
                        </div>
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

                    <div className="results-grid" ref={resultsGridRef}>

                        {results.map((site) => (

                            <article
                                key={site.name}
                                className="heritage-card"
                                onClick={() => router.push(site.href)}
                            >

                                <div
                                    className="card-image"
                                    data-site-name={site.name}
                                    data-wiki-title={site.wikiTitle}
                                    data-location={site.location}
                                >

                                    {(siteImages[site.name]?.url || site.image) ? (
                                        <img
                                            src={siteImages[site.name]?.url || site.image}
                                            alt={site.name}
                                            loading="lazy"
                                            onError={() => {
                                                setSiteImages((current) => {
                                                    const updated = { ...current };
                                                    delete updated[site.name];
                                                    return updated;
                                                });
                                                setFailedImages((current) => ({
                                                    ...current,
                                                    [site.name]: true,
                                                }));
                                            }}
                                        />
                                    ) : (
                                        <div className="card-image-placeholder" aria-label={site.name}>
                                            {loadingImages[site.name]
                                                ? "Loading image..."
                                                : failedImages[site.name]
                                                    ? "Image unavailable"
                                                    : "Image loads as you scroll"}
                                        </div>
                                    )}

                                    <div className="card-overlay" />

                                    {siteImages[site.name] && (
                                        <a
                                            className="image-credit"
                                            href={siteImages[site.name].sourceUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(event) => event.stopPropagation()}
                                        >
                                            Photo: {siteImages[site.name].credit}
                                            {siteImages[site.name].license
                                                ? ` · ${siteImages[site.name].license}`
                                                : ""}
                                        </a>
                                    )}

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
                    background: #4a0d20;
                    color: #fff7e8;
                }

                .search-page {
                    min-height: 100vh;
                    background-color: #4a0d20;
                    color: #fff7e8;
                }

                /* NAVBAR */

                .search-navbar {
                    height: 76px;
                    padding: 0 5%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border-bottom: 1px solid rgba(176, 138, 74, 0.35);
                    background: transparent;
                }

                .brand {
                    border: none;
                    background: none;
                    color: #d5af62;
                    font-family: Georgia, serif;
                    font-size: 25px;
                    letter-spacing: 0.12em;
                    cursor: pointer;
                }

                .search-navbar nav {
                    display: flex;
                    gap: 30px;
                }

                .search-navbar nav a {
                    color: #f5efe3;
                    font-size: 12px;
                    letter-spacing: 0.1em;
                    text-transform: uppercase;
                    text-decoration: none;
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
                    color: #d5af62;
                    font-size: 10px;
                    letter-spacing: 0.3em;
                }

                .search-header h1 {
                    margin: 16px 0 15px;
                    color: #fff7e8;
                    font-family: Georgia, serif;
                    font-size: clamp(42px, 6vw, 68px);
                    font-weight: 400;
                }

                .search-header p {
                    max-width: 620px;
                    margin: 0 auto;
                    color: rgba(245, 239, 227, 0.78);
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
                    border: 1px solid rgba(176, 138, 74, 0.55);
                    border-radius: 4px;
                    background: #f5efe3;
                    transition: border-color 0.2s ease,
                        box-shadow 0.2s ease;
                }

                .search-box:focus-within {
                    border-color: #d5af62;
                    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.18);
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

                .visual-search {
                    width: min(760px, 100%);
                    margin: 22px auto 0;
                    text-align: center;
                }

                .visual-search-input {
                    display: none;
                }

                .identify-button {
                    min-height: 48px;
                    padding: 0 22px;
                    border: 1px solid #d5af62;
                    border-radius: 4px;
                    background: transparent;
                    color: #fff7e8;
                    font: inherit;
                    cursor: pointer;
                    transition: background-color 0.2s ease,
                        color 0.2s ease;
                }

                .identify-button:hover:not(:disabled) {
                    background: #d5af62;
                    color: #291522;
                }

                .identify-button:disabled {
                    cursor: wait;
                    opacity: 0.7;
                }

                .visual-search-note,
                .identification-status,
                .identification-error {
                    margin: 12px auto 0 !important;
                    font-size: 12px !important;
                    line-height: 1.6 !important;
                }

                .visual-search-note,
                .identification-status {
                    color: rgba(245, 239, 227, 0.7) !important;
                }

                .identification-error {
                    color: #ffd2d2 !important;
                }

                .identification-preview {
                    display: block;
                    width: min(220px, 100%);
                    max-height: 180px;
                    margin: 18px auto 0;
                    border: 1px solid rgba(176, 138, 74, 0.55);
                    border-radius: 6px;
                    object-fit: cover;
                }

                .identification-result {
                    margin-top: 20px;
                    padding: 22px;
                    border: 1px solid rgba(176, 138, 74, 0.55);
                    border-radius: 6px;
                    background: rgba(41, 21, 34, 0.55);
                    text-align: left;
                }

                .identification-label {
                    color: #d5af62;
                    font-size: 10px;
                    letter-spacing: 0.2em;
                }

                .identification-result h2 {
                    margin: 8px 0;
                    color: #fff7e8;
                    font-family: Georgia, serif;
                    font-size: 25px;
                    font-weight: 400;
                }

                .identification-result p {
                    margin: 8px 0;
                    color: rgba(245, 239, 227, 0.78);
                    font-size: 13px;
                    line-height: 1.6;
                }

                .identification-result .identification-location {
                    color: #d5af62;
                }

                .identification-result a {
                    display: inline-block;
                    margin-top: 8px;
                    color: #f0c66f;
                    font-size: 13px;
                    text-decoration: none;
                }

                .identification-result a:hover {
                    text-decoration: underline;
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
                    border-bottom: 1px solid rgba(176, 138, 74, 0.4);
                }

                .results-heading span {
                    color: #d5af62;
                    font-size: 10px;
                    letter-spacing: 0.25em;
                }

                .results-heading h2 {
                    margin: 8px 0 0;
                    color: #fff7e8;
                    font-family: Georgia, serif;
                    font-size: 30px;
                    font-weight: 400;
                }

                .result-count {
                    color: rgba(245, 239, 227, 0.78);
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
                    border: 1px solid rgba(176, 138, 74, 0.35);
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

                .card-image-placeholder {
                    width: 100%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(145deg, #e9e1e3, #b5a5aa);
                    color: rgba(84, 27, 53, 0.55);
                    font-size: 12px;
                }

                .image-credit {
                    position: absolute;
                    right: 12px;
                    bottom: 12px;
                    z-index: 1;
                    max-width: 65%;
                    overflow: hidden;
                    border-radius: 4px;
                    background: rgba(41, 21, 34, 0.72);
                    padding: 5px 7px;
                    color: #f5efe3;
                    font-size: 9px;
                    text-overflow: ellipsis;
                    white-space: nowrap;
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
                    border: 1px solid rgba(176, 138, 74, 0.4);
                    border-radius: 16px;
                    background: #fbf8f1;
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
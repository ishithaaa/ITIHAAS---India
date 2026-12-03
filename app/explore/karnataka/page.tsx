"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { heritageSites } from "@/lib/heritageSites";
import { fetchHeritageImage, type HeritageImage } from "@/lib/heritageImages";

// Only Karnataka sites
const karnatakaSites = heritageSites.filter((s) =>
    s.location.toLowerCase().includes("karnataka") ||
    s.stateName === "Karnataka"
);

/** Fetch images in small batches to avoid rate-limiting */
async function fetchImagesInBatches(
    sites: typeof karnatakaSites,
    onBatch: (results: Record<string, HeritageImage>) => void,
    batchSize = 6
) {
    for (let i = 0; i < sites.length; i += batchSize) {
        const batch = sites.slice(i, i + batchSize);
        const results: Record<string, HeritageImage> = {};

        await Promise.all(
            batch.map(async (site) => {
                try {
                    const image = await fetchHeritageImage(
                        site.name,
                        site.wikiTitle,
                        site.location
                    );

                    if (image) results[site.name] = image;
                } catch (error) {
                    console.error(`Could not load image for ${site.name}:`, error);
                }
            })
        );

        onBatch(results);

        // small pause between batches to be kind to the API
        if (i + batchSize < sites.length) {
            await new Promise((r) => setTimeout(r, 300));
        }
    }
}

export default function KarnatakaPage() {
    const router = useRouter();
    const [images, setImages] = useState<Record<string, HeritageImage>>({});
    const [imageLoading, setImageLoading] = useState(true);

    // =========================
    // FETCH WIKIMEDIA IMAGES
    // =========================

    useEffect(() => {
        let cancelled = false;

        fetchImagesInBatches(karnatakaSites, (batch) => {
            if (!cancelled) setImages((prev) => ({ ...prev, ...batch }));
        }).finally(() => {
            if (!cancelled) setImageLoading(false);
        });

        return () => { cancelled = true; };
    }, []);

    return (
        <main className="heritage-page heritage-page--crimson min-h-screen text-[#F5EFE3]">

            {/* =========================
                NAVBAR
            ========================= */}

            <nav className="border-b border-[#B08A4A]/30 px-8 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">

                    <Link
                        href="/explore"
                        className="font-serif text-2xl tracking-wide text-[#D5AF62]"
                    >
                        ITIHAAS
                    </Link>

                    <div className="flex items-center gap-6">

                        <Link
                            href="/explore"
                            className="text-sm text-[#F5EFE3]/80 transition hover:text-[#D5AF62]"
                        >
                            ← India
                        </Link>

                        <Link
                            href="/"
                            className="hidden text-sm text-[#F5EFE3]/70 transition hover:text-[#D5AF62] sm:block"
                        >
                            Home
                        </Link>

                    </div>

                </div>
            </nav>

            {/* =========================
                HEADER
            ========================= */}

            <section className="px-6 pb-12 pt-14">
                <div className="mx-auto max-w-7xl">

                    <div className="mb-5 flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-[#D5AF62]">
                        <span>India</span>
                        <span className="text-[#B08A4A]">/</span>
                        <span>Karnataka</span>
                    </div>

                    <h1 className="max-w-4xl font-serif text-5xl leading-tight text-[#F5EFE3] md:text-7xl">
                        Heritage of Karnataka
                    </h1>

                    <p className="mt-6 max-w-3xl text-base leading-8 text-[#F5EFE3]/75">
                        Explore the monuments, temples and historic landscapes
                        that reflect Karnataka&apos;s rich architectural and
                        cultural history.
                    </p>

                    <div className="mt-8 h-px w-24 bg-[#B08A4A]" />

                </div>
            </section>

            {/* =========================
                HERITAGE SITES
            ========================= */}

            <section className="px-6 pb-24">
                <div className="mx-auto max-w-7xl">

                    <div className="mb-8 flex items-end justify-between">

                        <div>
                            <p className="text-xs uppercase tracking-[0.25em] text-[#D5AF62]">
                                The Archive
                            </p>

                            <h2 className="mt-2 font-serif text-3xl text-[#F5EFE3]">
                                Explore Heritage Sites
                            </h2>
                        </div>

                        <p                         className="hidden text-sm text-[#F5EFE3]/55 md:block">
                            {karnatakaSites.length} featured sites
                        </p>

                    </div>



                    {/* =========================
                        OTHER SITES
                    ========================= */}

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

                        {karnatakaSites.map((site) => (

                            <article
                                key={site.name}
                                className="group overflow-hidden rounded-xl border border-[#B08A4A]/40 bg-[#F5EFE3] text-[#291522] transition duration-300 hover:-translate-y-1 hover:border-[#B83268]/60 hover:shadow-lg"
                            >

                                {/* IMAGE */}

                                <div className="relative h-52 overflow-hidden bg-[#C8B7C9]/30">

                                    {imageLoading && !images[site.name] ? (
                                        <div className="flex h-full items-center justify-center">
                                            <p className="text-[10px] uppercase tracking-[0.2em] text-[#541B35]/40">
                                                Loading...
                                            </p>
                                        </div>
                                    ) : images[site.name]?.url ? (
                                        <img
                                            src={images[site.name].url}
                                            alt={site.name}
                                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            onError={() => {
                                                setImages((current) => {
                                                    const updated = { ...current };
                                                    delete updated[site.name];
                                                    return updated;
                                                });
                                            }}
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center">
                                            <p className="text-xs text-[#541B35]/40">
                                                Image unavailable
                                            </p>
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-gradient-to-t from-[#291522]/60 via-transparent to-transparent" />

                                    {images[site.name] && (
                                        <a
                                            href={images[site.name].sourceUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="absolute bottom-3 right-3 max-w-[65%] truncate rounded bg-[#291522]/70 px-2 py-1 text-[9px] text-[#F5EFE3]/80 hover:text-white"
                                        >
                                            Photo: {images[site.name].credit}
                                            {images[site.name].license
                                                ? ` · ${images[site.name].license}`
                                                : ""}
                                        </a>
                                    )}

                                    <div className="absolute bottom-4 left-4">

                                        <span className="text-xs uppercase tracking-[0.18em] text-[#F5EFE3]">
                                            Karnataka
                                        </span>

                                    </div>

                                </div>

                                {/* CONTENT */}

                                <div className="p-6">

                                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#B83268]">
                                        {site.period}
                                    </p>

                                    <h3 className="mt-2 font-serif text-2xl text-[#291522]">
                                        {site.name}
                                    </h3>

                                    <p className="mt-1 text-xs text-[#541B35]/55">
                                        {site.location}
                                    </p>

                                    <p className="mt-4 text-sm leading-6 text-[#291522]/60">
                                        {site.description}
                                    </p>

                                    <button
                                        onClick={() => {
                                            if (site.href !== "#") {
                                                router.push(site.href);
                                            }
                                        }}
                                        className="mt-5 text-sm font-medium text-[#541B35] transition hover:text-[#B83268]"
                                    >
                                        Explore Archive →
                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                </div>
            </section>
            <div className="-mt-16 grid w-full grid-cols-1 gap-6 px-8 md:grid-cols-2 lg:grid-cols-4">

            </div>

            {/* =========================
                FOOTER CTA
            ========================= */}

            <section className="border-t border-[#B08A4A]/30 bg-[#291522] px-6 py-16 text-[#F5EFE3]">

                <div className="mx-auto max-w-7xl">

                    <p className="text-xs uppercase tracking-[0.25em] text-[#C8B7C9]">
                        Continue Exploring
                    </p>

                    <div className="mt-4 flex flex-col justify-between gap-8 md:flex-row md:items-end">

                        <h2 className="max-w-2xl font-serif text-4xl leading-tight md:text-5xl">
                            There is more history waiting to be discovered.
                        </h2>

                        <Link
                            href="/explore"
                            className="inline-flex w-fit items-center gap-3 rounded-full border border-[#F5EFE3]/30 px-6 py-3 text-sm transition hover:border-[#B83268] hover:bg-[#B83268]"
                        >
                            ← Explore India
                        </Link>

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

        </main >
    );
}
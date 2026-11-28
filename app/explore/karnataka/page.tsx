"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { heritageSites } from "@/lib/heritageSites";

export default function KarnatakaPage() {
    const router = useRouter();

    const [images, setImages] = useState<Record<string, string>>({});
    const [imageLoading, setImageLoading] = useState(true);

    // =========================
    // FETCH WIKIMEDIA IMAGES
    // =========================

    useEffect(() => {
        const fetchImages = async () => {
            const imageResults: Record<string, string> = {};

            await Promise.all(
                heritageSites.map(async (site) => {
                    try {
                        // FIRST: Search Wikimedia Commons
                        const commonsParams = new URLSearchParams({
                            action: "query",
                            generator: "search",
                            gsrsearch: site.name,
                            gsrnamespace: "6",
                            gsrlimit: "5",
                            prop: "imageinfo",
                            iiprop: "url",
                            iiurlwidth: "800",
                            format: "json",
                            origin: "*",
                        });

                        const commonsResponse = await fetch(
                            `https://commons.wikimedia.org/w/api.php?${commonsParams}`
                        );

                        if (commonsResponse.ok) {
                            const commonsData = await commonsResponse.json();

                            const pages = Object.values(
                                commonsData.query?.pages || {}
                            ) as any[];

                            const image = pages.find(
                                (page) => page.imageinfo?.[0]?.thumburl
                            );

                            if (image) {
                                imageResults[site.name] =
                                    image.imageinfo[0].thumburl;
                                return;
                            }
                        }

                        // SECOND: Fallback to Wikipedia
                        const wikiResponse = await fetch(
                            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
                                site.wikiTitle
                            )}`
                        );

                        if (wikiResponse.ok) {
                            const wikiData = await wikiResponse.json();

                            if (wikiData.thumbnail?.source) {
                                imageResults[site.name] =
                                    wikiData.thumbnail.source;
                            }
                        }
                    } catch (error) {
                        console.error(
                            `Could not load image for ${site.name}`,
                            error
                        );
                    }
                })
            );

            setImages(imageResults);
            setImageLoading(false);
        };

        fetchImages();
    }, []);

    return (
        <main className="min-h-screen bg-[#F5EFE3] text-[#291522]">

            {/* =========================
                NAVBAR
            ========================= */}

            <nav className="border-b border-[#B08A4A]/30 bg-[#F5EFE3] px-8 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">

                    <Link
                        href="/explore"
                        className="font-serif text-2xl tracking-wide text-[#541B35]"
                    >
                        ITIHAAS
                    </Link>

                    <div className="flex items-center gap-6">

                        <Link
                            href="/explore"
                            className="text-sm text-[#541B35] transition hover:text-[#B83268]"
                        >
                            ← India
                        </Link>

                        <Link
                            href="/"
                            className="hidden text-sm text-[#291522]/60 transition hover:text-[#B83268] sm:block"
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

                    <div className="mb-5 flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-[#B83268]">
                        <span>India</span>
                        <span className="text-[#B08A4A]">/</span>
                        <span>Karnataka</span>
                    </div>

                    <h1 className="max-w-4xl font-serif text-5xl leading-tight text-[#291522] md:text-7xl">
                        Heritage of Karnataka
                    </h1>

                    <p className="mt-6 max-w-3xl text-base leading-8 text-[#291522]/60">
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
                            <p className="text-xs uppercase tracking-[0.25em] text-[#541B35]">
                                The Archive
                            </p>

                            <h2 className="mt-2 font-serif text-3xl text-[#291522]">
                                Explore Heritage Sites
                            </h2>
                        </div>

                        <p className="hidden text-sm text-[#291522]/40 md:block">
                            {heritageSites.length} featured sites
                        </p>

                    </div>



                    {/* =========================
                        OTHER SITES
                    ========================= */}

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

                        {heritageSites.map((site) => (

                            <article
                                key={site.name}
                                className="group overflow-hidden rounded-xl border border-[#B08A4A]/25 bg-white/35 transition duration-300 hover:-translate-y-1 hover:border-[#B83268]/40 hover:shadow-lg"
                            >

                                {/* IMAGE */}

                                <div className="relative h-52 overflow-hidden bg-[#C8B7C9]/30">

                                    {imageLoading && !images[site.name] ? (
                                        <div className="flex h-full items-center justify-center">
                                            <p className="text-[10px] uppercase tracking-[0.2em] text-[#541B35]/40">
                                                Loading...
                                            </p>
                                        </div>
                                    ) : images[site.name] ? (
                                        <img
                                            src={images[site.name]}
                                            alt={site.name}
                                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center">
                                            <p className="text-xs text-[#541B35]/40">
                                                Image unavailable
                                            </p>
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-gradient-to-t from-[#291522]/60 via-transparent to-transparent" />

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
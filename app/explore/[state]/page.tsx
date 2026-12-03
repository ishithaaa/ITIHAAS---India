"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { heritageSites } from "@/lib/heritageSites";
import { fetchHeritageImage, type HeritageImage } from "@/lib/heritageImages";

export default function StatePage() {
    const params = useParams<{ state: string }>();
    const router = useRouter();

    const stateSlug = params.state;

    const stateName = stateSlug
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    const sites = useMemo(
        () =>
            heritageSites.filter((site) =>
                site.location.toLowerCase().includes(stateName.toLowerCase())
            ),
        [stateName]
    );

    const [images, setImages] = useState<Record<string, HeritageImage>>({});
    const [loadedStateSlug, setLoadedStateSlug] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        const fetchImages = async () => {
            for (let i = 0; i < sites.length; i += 5) {
                if (cancelled) return;

                const batch = sites.slice(i, i + 5);
                const results: Record<string, HeritageImage> = {};

                await Promise.all(
                    batch.map(async (site) => {
                        try {
                            const image = await fetchHeritageImage(
                                site.name,
                                site.wikiTitle,
                                site.location
                            );

                            if (image) results[`${stateSlug}:${site.name}`] = image;
                        } catch (error) {
                            console.error(
                                `Could not load image for ${site.name}:`,
                                error
                            );
                        }
                    })
                );

                if (cancelled) return;
                setImages((current) => ({ ...current, ...results }));

                if (i + 5 < sites.length) {
                    await new Promise((resolve) => setTimeout(resolve, 250));
                }
            }
        };

        void fetchImages()
            .catch((error) => {
                console.error("Could not load heritage images:", error);
            })
            .finally(() => {
                if (!cancelled) setLoadedStateSlug(stateSlug);
            });

        return () => {
            cancelled = true;
        };
    }, [sites, stateSlug]);

    return (
        <main className="heritage-page heritage-page--crimson min-h-screen text-[#F5EFE3]">

            <nav className="border-b border-[#B08A4A]/30 px-8 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <Link
                        href="/explore"
                        className="font-serif text-2xl text-[#D5AF62]"
                    >
                        ITIHAAS
                    </Link>

                    <Link
                        href="/explore"
                        className="text-sm text-[#F5EFE3]/80 hover:text-[#D5AF62]"
                    >
                        ← India
                    </Link>
                </div>
            </nav>

            <section className="px-6 pb-12 pt-14">
                <div className="mx-auto max-w-7xl">

                    <p className="mb-5 text-xs uppercase tracking-[0.25em] text-[#D5AF62]">
                        India / {stateName}
                    </p>

                    <h1 className="font-serif text-5xl text-[#F5EFE3] md:text-7xl">
                        Heritage of {stateName}
                    </h1>

                    <p className="mt-6 max-w-3xl text-base leading-8 text-[#F5EFE3]/75">
                        Discover the monuments, temples, historic landmarks
                        and cultural treasures of {stateName}.
                    </p>

                    <div className="mt-8 h-px w-24 bg-[#B08A4A]" />

                </div>
            </section>

            <section className="px-6 pb-24">
                <div className="mx-auto max-w-7xl">

                    <div className="mb-8 flex items-end justify-between">
                        <h2 className="font-serif text-3xl">
                            Explore Heritage Sites
                        </h2>

                        <p className="text-sm text-[#F5EFE3]/55">
                            {sites.length} sites
                        </p>
                    </div>

                    {sites.length === 0 ? (
                        <div className="rounded-xl border border-[#B08A4A]/40 bg-[#F5EFE3] p-12 text-center text-[#291522]">
                            <h3 className="font-serif text-2xl">
                                More history is coming soon.
                            </h3>

                            <p className="mt-3 text-sm text-[#291522]/70">
                                We're currently building the heritage
                                archive for {stateName}.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

                            {sites.map((site) => {
                                const imageKey = `${stateSlug}:${site.name}`;
                                const image = images[imageKey];

                                return (
                                <article
                                    key={site.name}
                                    className="group overflow-hidden rounded-xl border border-[#B08A4A]/40 bg-[#F5EFE3] text-[#291522] transition duration-300 hover:-translate-y-1 hover:border-[#B83268]/60 hover:shadow-lg"
                                >

                                    <div className="relative h-52 overflow-hidden bg-[#C8B7C9]/30">
                                        {image?.url ? (
                                            <img
                                                src={image.url}
                                                alt={site.name}
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                                onError={() => {
                                                    setImages((current) => {
                                                        const updated = { ...current };
                                                        delete updated[imageKey];
                                                        return updated;
                                                    });
                                                }}
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <p className="text-xs text-[#541B35]/40">
                                                    {loadedStateSlug === stateSlug
                                                        ? "Image unavailable"
                                                        : "Loading..."}
                                                </p>
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-gradient-to-t from-[#291522]/60 via-transparent to-transparent" />

                                        <div className="absolute bottom-4 left-4">
                                            <span className="text-xs uppercase tracking-[0.18em] text-[#F5EFE3]">
                                                {stateName}
                                            </span>
                                        </div>

                                        {image && (
                                            <a
                                                href={image.sourceUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="absolute bottom-3 right-3 max-w-[65%] truncate rounded bg-[#291522]/70 px-2 py-1 text-[9px] text-[#F5EFE3]/80 hover:text-white"
                                            >
                                                Photo: {image.credit}
                                                {image.license
                                                    ? ` · ${image.license}`
                                                    : ""}
                                            </a>
                                        )}

                                    </div>

                                    <div className="p-6">

                                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#B83268]">
                                            {site.period}
                                        </p>

                                        <h3 className="mt-2 font-serif text-2xl">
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
                                );
                            })}

                        </div>
                    )}

                </div>
            </section>

            <footer className="bg-[#291522] px-6 py-10 text-[#F5EFE3]">
                <div className="mx-auto max-w-7xl">
                    <p className="font-serif text-lg">ITIHAAS</p>
                    <p className="mt-2 text-xs text-[#F5EFE3]/40">
                        Interactive Technology for Indian Heritage Archive
                        and Exploration System
                    </p>
                </div>
            </footer>

        </main>
    );
}
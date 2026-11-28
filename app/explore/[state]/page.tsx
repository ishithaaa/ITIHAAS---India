"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { heritageSites } from "@/lib/heritageSites";

export default function StatePage() {
    const params = useParams<{ state: string }>();
    const router = useRouter();

    const stateSlug = params.state;

    const stateName = stateSlug
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    const sites = heritageSites.filter((site) =>
        site.location.toLowerCase().includes(stateName.toLowerCase())
    );

    const [images, setImages] = useState<Record<string, string>>({});
    const [imageLoading, setImageLoading] = useState(true);

    useEffect(() => {
        const fetchImages = async () => {
            const results: Record<string, string> = {};

            await Promise.all(
                sites.map(async (site) => {
                    try {
                        const response = await fetch(
                            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
                                site.wikiTitle
                            )}`
                        );

                        if (!response.ok) return;

                        const data = await response.json();

                        if (data.thumbnail?.source) {
                            results[site.name] = data.thumbnail.source;
                        }
                    } catch (error) {
                        console.error(
                            `Could not load image for ${site.name}`,
                            error
                        );
                    }
                })
            );

            setImages(results);
            setImageLoading(false);
        };

        fetchImages();
    }, [stateSlug]);

    return (
        <main className="min-h-screen bg-[#F5EFE3] text-[#291522]">

            <nav className="border-b border-[#B08A4A]/30 px-8 py-5">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <Link
                        href="/explore"
                        className="font-serif text-2xl text-[#541B35]"
                    >
                        ITIHAAS
                    </Link>

                    <Link
                        href="/explore"
                        className="text-sm text-[#541B35] hover:text-[#B83268]"
                    >
                        ← India
                    </Link>
                </div>
            </nav>

            <section className="px-6 pb-12 pt-14">
                <div className="mx-auto max-w-7xl">

                    <p className="mb-5 text-xs uppercase tracking-[0.25em] text-[#B83268]">
                        India / {stateName}
                    </p>

                    <h1 className="font-serif text-5xl text-[#291522] md:text-7xl">
                        Heritage of {stateName}
                    </h1>

                    <p className="mt-6 max-w-3xl text-base leading-8 text-[#291522]/60">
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

                        <p className="text-sm text-[#291522]/40">
                            {sites.length} sites
                        </p>
                    </div>

                    {sites.length === 0 ? (
                        <div className="rounded-xl border border-[#B08A4A]/25 bg-white/35 p-12 text-center">
                            <h3 className="font-serif text-2xl">
                                More history is coming soon.
                            </h3>

                            <p className="mt-3 text-sm text-[#291522]/60">
                                We're currently building the heritage
                                archive for {stateName}.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

                            {sites.map((site) => (
                                <article
                                    key={site.name}
                                    className="group overflow-hidden rounded-xl border border-[#B08A4A]/25 bg-white/35 transition duration-300 hover:-translate-y-1 hover:border-[#B83268]/40 hover:shadow-lg"
                                >

                                    <div className="relative h-52 overflow-hidden bg-[#C8B7C9]/30">

                                        {images[site.name] ? (
                                            <img
                                                src={images[site.name]}
                                                alt={site.name}
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <p className="text-xs text-[#541B35]/40">
                                                    {imageLoading
                                                        ? "Loading..."
                                                        : "Image unavailable"}
                                                </p>
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-gradient-to-t from-[#291522]/60 via-transparent to-transparent" />

                                        <div className="absolute bottom-4 left-4">
                                            <span className="text-xs uppercase tracking-[0.18em] text-[#F5EFE3]">
                                                {stateName}
                                            </span>
                                        </div>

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
                            ))}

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
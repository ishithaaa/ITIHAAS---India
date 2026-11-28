"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

type Favourite = {
    id: number;
    site_name: string;
    site_href: string;
    created_at: string;
};

export default function FavouritesPage() {
    const router = useRouter();
    const [favourites, setFavourites] = useState<Favourite[]>([]);
    const [loading, setLoading] = useState(true);
    const [removingId, setRemovingId] = useState<number | null>(null);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const supabase = createClient();
        let cancelled = false;

        const loadFavourites = async () => {
            const {
                data: { user },
                error: authError,
            } = await supabase.auth.getUser();

            if (cancelled) return;

            if (authError || !user) {
                router.replace("/login");
                return;
            }

            const { data, error } = await supabase
                .from("favourites")
                .select("id, site_name, site_href, created_at")
                .order("created_at", { ascending: false });

            if (cancelled) return;

            if (error) {
                console.error("Could not load favourites:", error);
                setErrorMessage("We couldn't load your favourites. Please try again.");
            } else {
                setFavourites((data || []) as Favourite[]);
            }

            setLoading(false);
        };

        loadFavourites();

        return () => {
            cancelled = true;
        };
    }, [router]);

    const removeFavourite = async (id: number) => {
        setRemovingId(id);
        setErrorMessage("");

        const supabase = createClient();

        const { error } = await supabase
            .from("favourites")
            .delete()
            .eq("id", id);

        if (error) {
            console.error("Could not remove favourite:", error);
            setErrorMessage("Couldn't remove this favourite. Please try again.");
        } else {
            setFavourites((current) =>
                current.filter((favourite) => favourite.id !== id)
            );
        }

        setRemovingId(null);
    };

    return (
        <main className="favourites-page">
            <header className="favourites-navbar">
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
                    <button onClick={() => router.push("/search")}>
                        Search
                    </button>
                    <button
                        className="active"
                        onClick={() => router.push("/favourites")}
                    >
                        Favourites
                    </button>
                </nav>
            </header>

            <section className="favourites-header">
                <span className="eyebrow">YOUR PERSONAL COLLECTION</span>

                <h1>Saved Heritage</h1>

                <p>
                    The places, stories and monuments you wish to return to.
                    Your own little collection of India&apos;s heritage.
                </p>
            </section>

            <section className="favourites-content">
                {errorMessage && (
                    <div className="error-message" role="alert">
                        {errorMessage}
                    </div>
                )}

                {loading ? (
                    <div className="status-message">
                        <span className="loading-symbol">◇</span>
                        <p>Opening your collection...</p>
                    </div>
                ) : favourites.length === 0 ? (
                    <div className="empty-state">
                        <span className="empty-symbol">♡</span>

                        <h2>Your collection begins here</h2>

                        <p>
                            You haven&apos;t saved any heritage sites yet.
                            Explore the archive and add the places that
                            interest you.
                        </p>

                        <button
                            className="explore-button"
                            onClick={() => router.push("/explore")}
                        >
                            Explore Heritage →
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="collection-heading">
                            <div>
                                <span className="eyebrow">THE ARCHIVE</span>
                                <h2>Your Collection</h2>
                            </div>

                            <span className="count">
                                {favourites.length}{" "}
                                {favourites.length === 1
                                    ? "SAVED SITE"
                                    : "SAVED SITES"}
                            </span>
                        </div>

                        <div className="favourites-grid">
                            {favourites.map((favourite) => (
                                <article
                                    className="favourite-card"
                                    key={favourite.id}
                                >
                                    <div className="card-art">
                                        <span className="card-monogram">
                                            {favourite.site_name
                                                .charAt(0)
                                                .toUpperCase()}
                                        </span>
                                        <span className="card-caption">
                                            INDIAN HERITAGE ARCHIVE
                                        </span>
                                    </div>

                                    <div className="card-details">
                                        <span className="saved-label">
                                            SAVED TO YOUR COLLECTION
                                        </span>

                                        <h3>{favourite.site_name}</h3>

                                        <div className="card-actions">
                                            <button
                                                className="view-button"
                                                onClick={() =>
                                                    router.push(favourite.site_href)
                                                }
                                            >
                                                Explore Archive →
                                            </button>

                                            <button
                                                className="remove-button"
                                                onClick={() =>
                                                    removeFavourite(favourite.id)
                                                }
                                                disabled={
                                                    removingId === favourite.id
                                                }
                                            >
                                                {removingId === favourite.id
                                                    ? "Removing..."
                                                    : "Remove ♡"}
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </>
                )}
            </section>

            <footer className="favourites-footer">
                <strong>ITIHAAS</strong>
                <span>INDIA · HERITAGE · HISTORY</span>
            </footer>

            <style jsx global>{`
                * {
                    box-sizing: border-box;
                }

                .favourites-page {
                    min-height: 100vh;
                    background: #f5efe3;
                    color: #291522;
                }

                .favourites-navbar {
                    height: 76px;
                    padding: 0 5%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border-bottom: 1px solid rgba(84, 27, 53, 0.2);
                }

                .favourites-navbar button {
                    cursor: pointer;
                }

                .favourites-navbar .brand {
                    border: none;
                    background: none;
                    color: #541b35;
                    font-family: Georgia, serif;
                    font-size: 25px;
                    letter-spacing: 0.12em;
                }

                .favourites-navbar nav {
                    display: flex;
                    gap: 30px;
                }

                .favourites-navbar nav button {
                    border: none;
                    background: none;
                    color: #541b35;
                    font-size: 12px;
                    letter-spacing: 0.1em;
                    text-transform: uppercase;
                }

                .favourites-navbar nav .active {
                    color: #b83268;
                }

                .favourites-header {
                    width: min(850px, 90%);
                    margin: 0 auto;
                    padding: 85px 0 70px;
                    text-align: center;
                }

                .eyebrow {
                    color: #b83268;
                    font-size: 10px;
                    letter-spacing: 0.25em;
                }

                .favourites-header h1 {
                    margin: 18px 0;
                    font-family: Georgia, serif;
                    font-size: clamp(42px, 6vw, 66px);
                    font-weight: 400;
                }

                .favourites-header p {
                    max-width: 570px;
                    margin: 0 auto;
                    color: #806d75;
                    font-size: 14px;
                    line-height: 1.9;
                }

                .favourites-content {
                    width: min(1200px, 90%);
                    min-height: 240px;
                    margin: 0 auto;
                    padding-bottom: 100px;
                }

                .error-message {
                    margin-bottom: 25px;
                    padding: 15px 18px;
                    border: 1px solid #9a493c;
                    color: #9a493c;
                    font-size: 13px;
                }

                .status-message,
                .empty-state {
                    padding: 65px 25px;
                    border: 1px solid rgba(84, 27, 53, 0.17);
                    background: rgba(200, 183, 201, 0.1);
                    text-align: center;
                }

                .loading-symbol,
                .empty-symbol {
                    color: #b83268;
                    font-family: Georgia, serif;
                    font-size: 42px;
                }

                .status-message p,
                .empty-state p {
                    max-width: 520px;
                    margin: 15px auto;
                    color: #806d75;
                    font-size: 14px;
                    line-height: 1.8;
                }

                .empty-state h2 {
                    margin: 18px 0 10px;
                    font-family: Georgia, serif;
                    font-size: 30px;
                    font-weight: 400;
                }

                .explore-button {
                    margin-top: 20px;
                    padding: 14px 22px;
                    border: 1px solid #541b35;
                    background: #541b35;
                    color: #f5efe3;
                    cursor: pointer;
                }

                .collection-heading {
                    display: flex;
                    align-items: flex-end;
                    justify-content: space-between;
                    gap: 20px;
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 1px solid rgba(84, 27, 53, 0.2);
                }

                .collection-heading h2 {
                    margin: 10px 0 0;
                    font-family: Georgia, serif;
                    font-size: 32px;
                    font-weight: 400;
                }

                .count {
                    color: #806d75;
                    font-size: 10px;
                    letter-spacing: 0.15em;
                }

                .favourites-grid {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 24px;
                }

                .favourite-card {
                    overflow: hidden;
                    border: 1px solid rgba(84, 27, 53, 0.2);
                    border-radius: 12px;
                    background: #f8f2e8;
                }

                .card-art {
                    position: relative;
                    min-height: 190px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                    background:
                        radial-gradient(
                            circle at center,
                            rgba(184, 50, 104, 0.22),
                            transparent 65%
                        ),
                        #291522;
                }

                .card-art::before {
                    position: absolute;
                    inset: 15px;
                    border: 1px solid rgba(176, 138, 74, 0.5);
                    content: "";
                }

                .card-monogram {
                    color: #c8b7c9;
                    font-family: Georgia, serif;
                    font-size: 76px;
                    opacity: 0.85;
                }

                .card-caption {
                    position: absolute;
                    bottom: 25px;
                    color: #f5efe3;
                    font-size: 8px;
                    letter-spacing: 0.2em;
                }

                .card-details {
                    padding: 24px 20px;
                }

                .saved-label {
                    color: #b83268;
                    font-size: 9px;
                    letter-spacing: 0.12em;
                }

                .card-details h3 {
                    margin: 12px 0 22px;
                    font-family: Georgia, serif;
                    font-size: 26px;
                    font-weight: 400;
                }

                .card-actions {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    flex-wrap: wrap;
                }

                .view-button,
                .remove-button {
                    padding: 0;
                    border: none;
                    background: none;
                    font-size: 12px;
                    cursor: pointer;
                }

                .view-button {
                    color: #541b35;
                }

                .remove-button {
                    color: #9a493c;
                }

                .remove-button:disabled {
                    opacity: 0.6;
                    cursor: wait;
                }

                .favourites-footer {
                    display: flex;
                    justify-content: space-between;
                    gap: 20px;
                    padding: 40px 5%;
                    background: #291522;
                    color: #f5efe3;
                }

                .favourites-footer strong {
                    font-family: Georgia, serif;
                    font-size: 22px;
                    font-weight: 400;
                    letter-spacing: 0.12em;
                }

                .favourites-footer span {
                    color: #c8b7c9;
                    font-size: 10px;
                    letter-spacing: 0.15em;
                }

                @media (max-width: 850px) {
                    .favourites-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @media (max-width: 600px) {
                    .favourites-navbar nav {
                        gap: 12px;
                    }

                    .favourites-navbar nav button {
                        font-size: 9px;
                    }

                    .favourites-header {
                        padding: 60px 0 45px;
                    }

                    .favourites-grid {
                        grid-template-columns: 1fr;
                    }

                    .collection-heading {
                        align-items: flex-start;
                        flex-direction: column;
                    }

                    .favourites-footer {
                        flex-direction: column;
                    }
                }
            `}</style>
        </main>
    );
}
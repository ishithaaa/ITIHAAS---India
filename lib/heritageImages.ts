export type HeritageImage = {
    url: string;
    sourceUrl: string;
    credit: string;
    license?: string;
};

type WikipediaSummary = {
    thumbnail?: { source?: string };
    originalimage?: { source?: string };
    content_urls?: { desktop?: { page?: string } };
};

type CommonsImageInfo = {
    thumburl?: string;
    descriptionurl?: string;
    extmetadata?: {
        Artist?: { value?: string };
        ImageDescription?: { value?: string };
        LicenseShortName?: { value?: string };
        ObjectName?: { value?: string };
        Categories?: { value?: string };
    };
};

type CommonsSearchResult = {
    query?: {
        pages?: Record<
            string,
            {
                index?: number;
                title?: string;
                imageinfo?: CommonsImageInfo[];
            }
        >;
    };
};

function metadataText(value?: string): string | undefined {
    if (!value) return undefined;

    return (
        new DOMParser().parseFromString(value, "text/html").body.textContent?.trim() ||
        undefined
    );
}

const imageCache = new Map<string, HeritageImage | null>();
const pendingLookups = new Map<string, Promise<HeritageImage | null>>();

async function lookupHeritageImage(
    siteName: string,
    wikiTitle: string,
    location: string
): Promise<HeritageImage | null> {
    const encodedTitle = encodeURIComponent(wikiTitle.replace(/ /g, "_"));

    try {
        const response = await fetch(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedTitle}`
        );

        if (response.ok) {
            const summary = (await response.json()) as WikipediaSummary;
            const url = summary.thumbnail?.source || summary.originalimage?.source;

            if (url) {
                return {
                    url,
                    sourceUrl:
                        summary.content_urls?.desktop?.page ||
                        `https://en.wikipedia.org/wiki/${encodedTitle}`,
                    credit: "Wikipedia",
                };
            }
        }
    } catch (error) {
        console.warn(`Wikipedia image lookup failed for ${siteName}:`, error);
    }

    const state = location.split(",").slice(-1)[0].trim();
    const genericWords = new Set([
        "and", "the", "temple", "fort", "palace", "monastery", "heritage",
        "site", "sites", "complex", "cave", "caves", "museum", "village",
        "town", "city", "group", "india", "indian", "monument", "memorial",
    ]);
    const siteKeywords = [...new Set(`${siteName} ${wikiTitle}`
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length > 3))];
    const distinctiveKeywords = siteKeywords.filter((word) => !genericWords.has(word));
    const monumentType = siteName.match(
        /\b(temple|fort|palace|monastery|monument|shrine|stupa|mosque|church)\b/i
    )?.[0];
    const searchQueries = [
        `${wikiTitle} ${siteName} ${state}`,
        ...(distinctiveKeywords.length
            ? [`${distinctiveKeywords.join(" ")} ${state}`]
            : []),
        ...(distinctiveKeywords.length && monumentType
            ? [`${distinctiveKeywords[0]} monument ${state}`]
            : []),
    ].filter((query, index, queries) => queries.indexOf(query) === index);
    let bestMatch: { image: CommonsImageInfo; score: number } | undefined;

    for (const searchQuery of searchQueries) {
        const params = new URLSearchParams({
            action: "query",
            generator: "search",
            gsrsearch: searchQuery,
            gsrnamespace: "6",
            gsrlimit: "10",
            prop: "imageinfo",
            iiprop: "url|extmetadata",
            iiurlwidth: "800",
            format: "json",
            origin: "*",
        });

        const commonsResponse = await fetch(
            `https://commons.wikimedia.org/w/api.php?${params.toString()}`
        );

        if (!commonsResponse.ok) {
            throw new Error(
                `Wikimedia Commons image lookup failed (${commonsResponse.status}).`
            );
        }

        const commonsData =
            (await commonsResponse.json()) as CommonsSearchResult;
        const pages = Object.values(commonsData.query?.pages ?? {}).sort(
            (first, second) => (first.index ?? 0) - (second.index ?? 0)
        );
        const imageInfo = pages
            .flatMap((page) =>
                (page.imageinfo ?? []).map((image) => ({
                    image,
                    pageTitle: page.title ?? "",
                }))
            )
            .map(({ image, pageTitle }) => {
                if (!image.thumburl || !image.descriptionurl) return null;

                const description = metadataText(
                    image.extmetadata?.ImageDescription?.value
                );
                const objectName = metadataText(image.extmetadata?.ObjectName?.value);
                const categories = metadataText(image.extmetadata?.Categories?.value);
                const titleText = pageTitle.toLowerCase();
                const descriptionText = (description ?? "").toLowerCase();
                const objectNameText = (objectName ?? "").toLowerCase();
                const categoriesText = (categories ?? "").toLowerCase();
                const searchableText =
                    `${titleText} ${descriptionText} ${objectNameText} ${categoriesText}`;
                const matchedKeywords = distinctiveKeywords.filter((word) =>
                    searchableText.includes(word)
                ).length;
                const unusableFile =
                    /\b(book|scan|document|map|logo|flag|railway|station|railbus)\b|veena|school|constituenc(?:y|ies)|coat of arms|\.djvu\b|\.pdf\b/i.test(
                        searchableText
                    );
                const hasMonumentCategory =
                    categoriesText.includes("asi monuments") &&
                    /\b(temple|fort|palace|monastery|monument)\b/i.test(siteName);
                const score =
                    distinctiveKeywords.filter((word) => titleText.includes(word)).length * 5 +
                    distinctiveKeywords.filter((word) => descriptionText.includes(word)).length * 4 +
                    distinctiveKeywords.filter((word) => objectNameText.includes(word)).length * 4 +
                    distinctiveKeywords.filter((word) => categoriesText.includes(word)).length +
                    (titleText.includes(wikiTitle.toLowerCase()) ? 8 : 0) +
                    (hasMonumentCategory ? 8 : 0) -
                    (unusableFile ? 20 : 0);

                if (matchedKeywords === 0 || unusableFile) return null;
                return { image, score };
            })
            .filter((match): match is { image: CommonsImageInfo; score: number } =>
                Boolean(match)
            )
            .sort((first, second) => second.score - first.score)[0];

        if (imageInfo && (!bestMatch || imageInfo.score > bestMatch.score)) {
            bestMatch = imageInfo;
        }
    }

    if (bestMatch?.image.thumburl && bestMatch.image.descriptionurl) {
        return {
            url: bestMatch.image.thumburl,
            sourceUrl: bestMatch.image.descriptionurl,
            credit:
                metadataText(bestMatch.image.extmetadata?.Artist?.value) ||
                "Wikimedia Commons",
            license: metadataText(
                bestMatch.image.extmetadata?.LicenseShortName?.value
            ),
        };
    }

    return null;
}

export function fetchHeritageImage(
    siteName: string,
    wikiTitle: string,
    location: string
): Promise<HeritageImage | null> {
    const cacheKey = `${siteName.trim().toLowerCase()}|${wikiTitle.trim().toLowerCase()}|${location.trim().toLowerCase()}`;
    if (imageCache.has(cacheKey)) {
        return Promise.resolve(imageCache.get(cacheKey) ?? null);
    }

    const pending = pendingLookups.get(cacheKey);
    if (pending) return pending;

    const lookup = lookupHeritageImage(siteName, wikiTitle, location)
        .then((image) => {
            imageCache.set(cacheKey, image);
            return image;
        })
        .finally(() => {
            pendingLookups.delete(cacheKey);
        });
    pendingLookups.set(cacheKey, lookup);
    return lookup;
}

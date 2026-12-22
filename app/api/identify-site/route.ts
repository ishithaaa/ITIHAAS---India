import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { heritageSites } from "@/lib/heritageSites";

export const runtime = "nodejs";

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const SUPPORTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const sitesBySlug = new Map<
  string,
  (typeof heritageSites)[number]
>();

for (const site of heritageSites) {
  const slug = site.slug ?? site.href.split("/").filter(Boolean).pop();
  if (slug) sitesBySlug.set(slug, site);
}

function normalizeLabel(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function findCatalogueMatch(name: string, location: string | null) {
  const normalizedName = normalizeLabel(name);
  const candidates = Array.from(sitesBySlug.values()).filter(
    (site) =>
      normalizeLabel(site.name) === normalizedName ||
      normalizeLabel(site.wikiTitle) === normalizedName
  );

  if (candidates.length === 1) return candidates[0];
  if (!location) return null;

  const normalizedLocation = normalizeLabel(location);
  const locationMatches = candidates.filter((site) =>
    normalizeLabel(site.location).includes(normalizedLocation)
  );

  return locationMatches.length === 1 ? locationMatches[0] : null;
}

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const groqApiKey = process.env.GROQ_API_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "Authentication service is not configured." },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in before identifying a heritage site." },
        { status: 401 }
      );
    }

    if (!groqApiKey) {
      return NextResponse.json(
        { error: "The image identification service is not configured." },
        { status: 500 }
      );
    }

    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "Please submit a photo to identify." },
        { status: 400 }
      );
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: "The photo upload could not be read. Please try again." },
        { status: 400 }
      );
    }

    const image = formData.get("image");
    if (!(image instanceof File) || image.size === 0) {
      return NextResponse.json(
        { error: "Choose a photo before continuing." },
        { status: 400 }
      );
    }

    if (!SUPPORTED_IMAGE_TYPES.has(image.type)) {
      return NextResponse.json(
        { error: "Use a JPEG, PNG, or WebP photo." },
        { status: 415 }
      );
    }

    if (image.size > MAX_IMAGE_SIZE) {
      return NextResponse.json(
        { error: "The prepared photo is too large. Please try another image." },
        { status: 413 }
      );
    }

    const imageBase64 = Buffer.from(await image.arrayBuffer()).toString("base64");
    const prompt = `Identify the Indian heritage site shown in this photo.

Only identify the site if the visible structure clearly supports the identification. Do not guess based only on architectural style. If you are unsure, return null values.
Return only a JSON object with exactly two properties: "name" and "location". Use the commonly known English site name and its city or region. Use null for both properties if you cannot identify it confidently.`;

    const groqResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqApiKey}`,
        },
        body: JSON.stringify({
          model: "qwen/qwen3.8-27b",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${image.type};base64,${imageBase64}`,
                  },
                },
              ],
            },
          ],
          temperature: 0,
          max_completion_tokens: 300,
          response_format: { type: "json_object" },
        }),
      }
    );

    if (!groqResponse.ok) {
      const errorDetails = await groqResponse.text();
      console.error(
        "Groq site identification error:",
        groqResponse.status,
        errorDetails
      );

      if (groqResponse.status === 401 || groqResponse.status === 403) {
        return NextResponse.json(
          { error: "The image service rejected its API credentials." },
          { status: 502 }
        );
      }

      if (groqResponse.status === 429) {
        return NextResponse.json(
          { error: "The image service is busy. Please wait and try again." },
          { status: 429 }
        );
      }

      if (groqResponse.status === 413) {
        const tokenLimitReached =
          /input tokens per minute|rate_limit_exceeded/i.test(errorDetails);
        return NextResponse.json(
          {
            error: tokenLimitReached
              ? "The image service has reached its request limit. Wait a minute and try again."
              : "The image request was too large. Try a smaller photo.",
          },
          { status: tokenLimitReached ? 429 : 413 }
        );
      }

      if (groqResponse.status === 400) {
        return NextResponse.json(
          {
            error:
              "The image service could not process this photo. Try a JPEG, PNG, or WebP image.",
          },
          { status: 502 }
        );
      }

      if (groqResponse.status === 404) {
        return NextResponse.json(
          {
            error:
              "The configured Groq vision model is unavailable for this project.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json(
        {
          error: `The image service failed (HTTP ${groqResponse.status}). Please try again later.`,
        },
        { status: 502 }
      );
    }

    const responseBody: unknown = await groqResponse.json();
    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("choices" in responseBody) ||
      !Array.isArray(responseBody.choices)
    ) {
      return NextResponse.json(
        { error: "The image service returned an invalid response." },
        { status: 502 }
      );
    }

    const firstChoice: unknown = responseBody.choices[0];
    if (
      typeof firstChoice !== "object" ||
      firstChoice === null ||
      !("message" in firstChoice) ||
      typeof firstChoice.message !== "object" ||
      firstChoice.message === null ||
      !("content" in firstChoice.message) ||
      typeof firstChoice.message.content !== "string"
    ) {
      return NextResponse.json(
        { error: "The image service returned an invalid response." },
        { status: 502 }
      );
    }

    let modelResult: unknown;
    try {
      modelResult = JSON.parse(firstChoice.message.content);
    } catch {
      return NextResponse.json(
        { error: "The image service could not identify this photo. Please try again." },
        { status: 502 }
      );
    }

    if (
      typeof modelResult !== "object" ||
      modelResult === null ||
      !("name" in modelResult) ||
      !("location" in modelResult)
    ) {
      return NextResponse.json(
        { error: "The image service returned an invalid match." },
        { status: 502 }
      );
    }

    const detectedName = modelResult.name;
    const detectedLocation = modelResult.location;
    if (detectedName === null && detectedLocation === null) {
      return NextResponse.json({ site: null });
    }

    if (
      typeof detectedName !== "string" ||
      (detectedLocation !== null && typeof detectedLocation !== "string")
    ) {
      return NextResponse.json(
        { error: "The image service returned an invalid match." },
        { status: 502 }
      );
    }

    const site = findCatalogueMatch(
      detectedName,
      typeof detectedLocation === "string" ? detectedLocation : null
    );
    if (!site) {
      return NextResponse.json({ site: null });
    }

    return NextResponse.json({
      site: {
        name: site.name,
        location: site.location,
        description: site.description,
        href: site.href,
      },
    });
  } catch (error) {
    console.error("ITIHAAS site identification error:", error);
    return NextResponse.json(
      { error: "Something went wrong while identifying the photo." },
      { status: 500 }
    );
  }
}

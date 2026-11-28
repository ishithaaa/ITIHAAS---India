/**
 * trackView
 * ---------
 * Silently logs a heritage site page view to the `site_views` table.
 * Only fires when the user is authenticated. Never throws — any error
 * is swallowed so it never affects the page that called it.
 */

import { createClient } from "@/lib/supabase";

export async function trackView(siteHref: string, siteName: string) {
    try {
        const supabase = createClient();

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) return; // anonymous visitors — skip

        await supabase.from("site_views").insert({
            user_id: user.id,
            site_href: siteHref,
            site_name: siteName,
        });
    } catch {
        // intentionally silent — tracking must never break the page
    }
}

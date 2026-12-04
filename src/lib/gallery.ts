import type { GalleryItem } from "../types/gallery";
import { isSupportedYouTubeUrl } from "./validation/gallerySchema";

/**
 * Extract a YouTube video ID from a URL validated
 * against the same rules used by the gallery schema.
 *
 * Only the video ID is used to construct embed URLs.
 * Untrusted CMS URLs are never inserted into iframes.
 */
export function getYouTubeVideoId(value: string): string | null {
    if (!isSupportedYouTubeUrl(value)) {
        return null;
    }

    const url = new URL(value);
    const host = url.hostname.toLowerCase();

    if (host === "youtu.be" || host === "www.youtu.be") {
        return url.pathname.split("/")[1] ?? null;
    }

    if (url.pathname === "/watch") {
        return url.searchParams.get("v");
    }

    return url.pathname.split("/")[2] ?? null;
}

/**
 * Public display order:
 * - Never render unpublished items.
 * - Sort by the owner's configured order.
 * - Use the unique ID as a stable tie-breaker.
 *
 * This does not make unpublished content private:
 * the source repository is still public.
 */
export function getVisibleGalleryItems(
    items: GalleryItem[],
): GalleryItem[] {
    return items
        .filter((item) => item.published)
        .sort(
            (a, b) =>
                a.order - b.order || a.id.localeCompare(b.id),
        );
}
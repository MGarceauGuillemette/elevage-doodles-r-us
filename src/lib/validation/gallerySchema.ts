import { z } from "zod";

import type { GalleryItem } from "../../types/gallery";

/**
 * Every publicly displayed title and photo description
 * must be available in both supported languages.
 */
const localizedRequiredSchema = z.strictObject({
    fr: z.string().trim().min(1),
    en: z.string().trim().min(1),
});

/**
 * Gallery photos live in a dedicated public directory.
 *
 * Restricting paths to this directory avoids unexpected
 * remote URLs or references outside our media collection.
 */
const imagePathSchema = z.string().regex(
    /^\/images\/gallery\/[a-zA-Z0-9/_-]+\.(webp|jpg|jpeg|png|avif)$/i,
    "Image must be stored under /images/gallery/.",
);

/**
 * Accept supported YouTube links only.
 *
 * URL parsing verifies the hostname and URL structure.
 * Checking the hostname explicitly avoids accepting
 * lookalike domains such as youtube.com.example.org.
 */
export function isSupportedYouTubeUrl(value: string): boolean {
    try {
        const url = new URL(value);

        if (url.protocol !== "https:") {
            return false;
        }

        const host = url.hostname.toLowerCase();

        if (
            host === "youtube.com" ||
            host === "www.youtube.com" ||
            host === "m.youtube.com"
        ) {
            if (url.pathname === "/watch") {
                return /^[a-zA-Z0-9_-]{11}$/.test(
                    url.searchParams.get("v") ?? "",
                );
            }

            const match = url.pathname.match(
                /^\/(shorts|embed)\/([a-zA-Z0-9_-]{11})\/?$/,
            );

            return match !== null;
        }

        if (host === "youtu.be" || host === "www.youtu.be") {
            return /^\/[a-zA-Z0-9_-]{11}\/?$/.test(url.pathname);
        }

        return false;
    } catch {
        return false;
    }
}

const videoUrlSchema = z.string().refine(
    isSupportedYouTubeUrl,
    "A valid HTTPS YouTube video URL is required.",
);

/**
 * Shared content fields.
 *
 * Publication is explicit; an item must be approved
 * before visitors can see it.
 */
const commonFields = {
    id: z.uuid(),
    category: z.enum(["puppy", "mother", "father"]),
    puppyPeriod: z.enum(["current", "former"]).optional(),
    title: localizedRequiredSchema,
    description: localizedRequiredSchema.optional(),
    published: z.boolean(),
    order: z.number().int().min(0),
};

/**
 * Photos require an approved local image and meaningful
 * alternative text in French and English.
 */
const photoSchema = z.strictObject({
    ...commonFields,
    type: z.literal("photo"),
    image: imagePathSchema,
    alt: localizedRequiredSchema,
});

/**
 * Videos use YouTube-hosted media.
 *
 * We do not store large video files in the repository.
 */
const videoSchema = z.strictObject({
    ...commonFields,
    type: z.literal("video"),
    videoUrl: videoUrlSchema,
});

const galleryItemSchema = z
    .discriminatedUnion("type", [
        photoSchema,
        videoSchema,
    ])
    .refine(
        (item) =>
            item.category === "puppy" ||
            item.puppyPeriod === undefined,
        {
            message:
                "puppyPeriod is only applicable to puppy entries.",
            path: ["puppyPeriod"],
        },
    );

/**
 * Gallery-wide validation.
 *
 * Detecting duplicate IDs protects future rendering,
 * editing and filtering operations.
 */
export const gallerySchema = z
    .array(galleryItemSchema)
    .superRefine((items, context) => {
        const seenIds = new Set<string>();

        items.forEach((item, index) => {
            if (seenIds.has(item.id)) {
                context.addIssue({
                    code: "custom",
                    message: `Duplicate gallery ID: ${item.id}`,
                    path: [index, "id"],
                });
            }

            seenIds.add(item.id);
        });
    });

/**
 * Normalize gallery data produced by Pages CMS.
 *
 * The CMS uses a shared editing form for photos and
 * videos. Consequently, it may preserve fields that
 * do not belong to the currently selected media type.
 *
 * We remove fields based on the selected type and
 * category rather than their values.
 *
 * Required fields for the selected type are NOT removed
 * or repaired. Zod still validates them strictly.
 */
function normalizeGalleryItem(value: unknown): unknown {
    if (
        typeof value !== "object" ||
        value === null ||
        Array.isArray(value)
    ) {
        return value;
    }

    // Work on a copy to avoid mutating CMS source data.
    const item: Record<string, unknown> = { ...value };

    /**
     * Optional descriptions may be saved as empty
     * localized objects, empty strings, or null.
     *
     * We normalize only completely empty descriptions.
     */
    const description = item.description;

    if (
        description === null ||
        description === undefined ||
        description === "" ||
        (
            typeof description === "object" &&
            !Array.isArray(description) &&
            Object.values(description).every(
                (value) =>
                    value === null ||
                    value === undefined ||
                    (typeof value === "string" &&
                        value.trim() === ""),
            )
        )
    ) {
        delete item.description;
    }

    /**
     * Only puppy entries can have a puppyPeriod.
     *
     * CMS forms may retain a previous selection after
     * the owner changes the category to mother or father.
     * Discard that inapplicable selection.
     */
    if (item.category !== "puppy") {
        delete item.puppyPeriod;
    } else if (
        item.puppyPeriod === null ||
        item.puppyPeriod === undefined ||
        item.puppyPeriod === ""
    ) {
        delete item.puppyPeriod;
    }

    /**
     * Remove fields belonging to the other media type.
     *
     * A video requires videoUrl, but does not use image
     * or alt. A photo requires image and alt, but does
     * not use videoUrl.
     *
     * This also handles stale values preserved by the CMS
     * when switching between Photo and Video.
     */
    if (item.type === "video") {
        delete item.image;
        delete item.alt;
    }

    if (item.type === "photo") {
        delete item.videoUrl;
    }

    return item;
}

/**
 * Validate gallery data after normalizing optional
 * fields produced by the Pages CMS editor.
 *
 * Structural errors, invalid media links, missing
 * required content and duplicate IDs still fail.
 */
export function validateGallery(data: unknown): GalleryItem[] {
    const normalizedData = Array.isArray(data)
        ? data.map(normalizeGalleryItem)
        : data;

    return gallerySchema.parse(normalizedData);
}
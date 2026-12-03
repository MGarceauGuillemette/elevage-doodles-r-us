/**
 * Shared gallery types.
 *
 * These describe the JSON content edited through Pages CMS.
 * Runtime validation is handled separately by Zod.
 */

export type GalleryCategory =
    | "puppy"
    | "mother"
    | "father";

export type PuppyPeriod = "current" | "former";

export interface LocalizedGalleryText {
    fr: string;
    en: string;
}

/**
 * Fields shared by photo and video entries.
 *
 * An optional puppyPeriod lets us distinguish current
 * puppies from former puppies without creating separate
 * galleries or duplicating media.
 */
interface GalleryItemBase {
    id: string;
    category: GalleryCategory;
    puppyPeriod?: PuppyPeriod;
    title: LocalizedGalleryText;
    description?: LocalizedGalleryText;
    published: boolean;
    order: number;
}

export interface GalleryPhoto extends GalleryItemBase {
    type: "photo";
    image: string;
    alt: LocalizedGalleryText;
}

export interface GalleryVideo extends GalleryItemBase {
    type: "video";
    videoUrl: string;
}

/**
 * Discriminated union:
 * TypeScript knows that photo entries have an image,
 * while video entries have a YouTube URL.
 */
export type GalleryItem = GalleryPhoto | GalleryVideo;
import { describe, expect, it } from "vitest";

import type { GalleryItem } from "../types/gallery";

import {
    getVisibleGalleryItems,
    getYouTubeVideoId,
} from "./gallery";

/**
 * These fixtures are used only in tests.
 * They do not appear on the public website.
 */
const photo: GalleryItem = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    type: "photo",
    category: "puppy",
    puppyPeriod: "former",
    title: {
        fr: "Photo exemple",
        en: "Example photo",
    },
    image: "/images/gallery/example.webp",
    alt: {
        fr: "Chiot dans le jardin",
        en: "Puppy in the garden",
    },
    published: true,
    order: 2,
};

const video: GalleryItem = {
    id: "550e8400-e29b-41d4-a716-446655440001",
    type: "video",
    category: "mother",
    title: {
        fr: "Vidéo exemple",
        en: "Example video",
    },
    videoUrl: "https://youtu.be/jfKfPfyJRdk",
    published: true,
    order: 1,
};

describe("Gallery display utilities", () => {
    it("returns entries in display order", () => {
        const result = getVisibleGalleryItems([photo, video]);

        expect(result.map((item) => item.id)).toEqual([
            video.id,
            photo.id,
        ]);
    });

    it("hides unpublished entries", () => {
        const hiddenPhoto: GalleryItem = {
            ...photo,
            published: false,
        };

        expect(
            getVisibleGalleryItems([hiddenPhoto, video]),
        ).toEqual([video]);
    });

    it("does not mutate the input array", () => {
        const original = [photo, video];

        getVisibleGalleryItems(original);

        expect(original).toEqual([photo, video]);
    });

    it("accepts an empty gallery", () => {
        expect(getVisibleGalleryItems([])).toEqual([]);
    });
});

describe("YouTube embed ID extraction", () => {
    it.each([
        "https://www.youtube.com/watch?v=jfKfPfyJRdk",
        "https://youtu.be/jfKfPfyJRdk",
        "https://www.youtube.com/shorts/jfKfPfyJRdk",
        "https://www.youtube.com/embed/jfKfPfyJRdk",
    ])("extracts the video ID from %s", (url) => {
        expect(getYouTubeVideoId(url)).toBe("jfKfPfyJRdk");
    });

    it.each([
        "https://example.com/video",
        "https://youtube.com.example.org/watch?v=jfKfPfyJRdk",
        "not-a-url",
    ])("rejects an unsupported URL: %s", (url) => {
        expect(getYouTubeVideoId(url)).toBeNull();
    });
});
import { describe, expect, it } from "vitest";

import {
    isSupportedYouTubeUrl,
    validateGallery,
} from "./gallerySchema";

/**
 * Local-only fixtures.
 *
 * These entries are never written to gallery.json or
 * published on the business website.
 */
const validPhoto = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    type: "photo",
    category: "puppy",
    puppyPeriod: "former",
    title: {
        fr: "Chiot exemple",
        en: "Example puppy",
    },
    description: {
        fr: "Photo de démonstration.",
        en: "Demonstration photo.",
    },
    image: "/images/gallery/example-puppy.webp",
    alt: {
        fr: "Chiot Goldendoodle dans le jardin",
        en: "Goldendoodle puppy in the garden",
    },
    published: true,
    order: 0,
};

const validVideo = {
    id: "550e8400-e29b-41d4-a716-446655440001",
    type: "video",
    category: "mother",
    title: {
        fr: "Vidéo exemple",
        en: "Example video",
    },
    videoUrl:
        "https://www.youtube.com/watch?v=jfKfPfyJRdk",
    published: false,
    order: 1,
};

describe("Gallery validation", () => {
    it("accepts an empty gallery", () => {
        expect(validateGallery([])).toEqual([]);
    });

    it("accepts a valid photo", () => {
        expect(validateGallery([validPhoto])).toHaveLength(1);
    });

    it("accepts a valid video", () => {
        expect(validateGallery([validVideo])).toHaveLength(1);
    });

    it("accepts mixed photo and video entries", () => {
        expect(
            validateGallery([validPhoto, validVideo]),
        ).toHaveLength(2);
    });

    it("rejects duplicate gallery IDs", () => {
        const duplicate = {
            ...validVideo,
            id: validPhoto.id,
        };

        expect(() =>
            validateGallery([validPhoto, duplicate]),
        ).toThrow();
    });

    it("rejects missing English titles", () => {
        const invalid = {
            ...validPhoto,
            title: {
                fr: "Chiot exemple",
                en: "",
            },
        };

        expect(() => validateGallery([invalid])).toThrow();
    });

    it("rejects invalid image paths", () => {
        const invalid = {
            ...validPhoto,
            image: "https://example.com/photo.jpg",
        };

        expect(() => validateGallery([invalid])).toThrow();
    });

    it("rejects image paths outside the gallery directory", () => {
        const invalid = {
            ...validPhoto,
            image: "/images/branding/logo.png",
        };

        expect(() => validateGallery([invalid])).toThrow();
    });

    it("rejects non-YouTube video URLs", () => {
        const invalid = {
            ...validVideo,
            videoUrl: "https://example.com/video",
        };

        expect(() => validateGallery([invalid])).toThrow();
    });

    it("rejects puppyPeriod on parent dogs", () => {
        const invalid = {
            ...validVideo,
            puppyPeriod: "former",
        };

        expect(() => validateGallery([invalid])).toThrow();
    });

    it("rejects negative display order", () => {
        const invalid = {
            ...validPhoto,
            order: -1,
        };

        expect(() => validateGallery([invalid])).toThrow();
    });

    it("rejects entries without a publication flag", () => {
        const { published: _published, ...invalid } = validPhoto;

        expect(() => validateGallery([invalid])).toThrow();
    });

    it("rejects unknown entry types", () => {
        const invalid = {
            ...validPhoto,
            type: "audio",
        };

        expect(() => validateGallery([invalid])).toThrow();
    });
});

describe("YouTube URL validation", () => {
    it.each([
        "https://www.youtube.com/watch?v=jfKfPfyJRdk",
        "https://youtu.be/jfKfPfyJRdk",
        "https://www.youtube.com/shorts/jfKfPfyJRdk",
        "https://www.youtube.com/embed/jfKfPfyJRdk",
    ])("accepts supported URL: %s", (url) => {
        expect(isSupportedYouTubeUrl(url)).toBe(true);
    });

    it.each([
        "https://youtube.com.example.org/watch?v=jfKfPfyJRdk",
        "http://www.youtube.com/watch?v=jfKfPfyJRdk",
        "https://www.youtube.com/watch",
        "https://example.com/video",
        "not-a-url",
    ])("rejects unsupported URL: %s", (url) => {
        expect(isSupportedYouTubeUrl(url)).toBe(false);
    });

    it("normalizes empty photo fields on a video", () => {
        const cmsVideo = {
            ...validVideo,
            image: "",
            alt: {
                fr: "",
                en: "",
            },
        };

        const result = validateGallery([cmsVideo]);

        expect(result[0]).not.toHaveProperty("image");
        expect(result[0]).not.toHaveProperty("alt");
    });

    it("normalizes an empty puppy period on a parent dog", () => {
        const cmsVideo = {
            ...validVideo,
            puppyPeriod: "",
        };

        const result = validateGallery([cmsVideo]);

        expect(result[0]).not.toHaveProperty("puppyPeriod");
    });

    it("normalizes an empty video URL on a photograph", () => {
        const cmsPhoto = {
            ...validPhoto,
            videoUrl: "",
        };

        const result = validateGallery([cmsPhoto]);

        expect(result[0]).not.toHaveProperty("videoUrl");
    });

    it("rejects meaningful photo fields on a video", () => {
        const invalidVideo = {
            ...validVideo,
            alt: {
                fr: "Description inattendue",
                en: "Unexpected description",
            },
        };

        expect(() => validateGallery([invalidVideo])).toThrow();
    });

    it("rejects a puppy period assigned to a parent dog", () => {
        const invalidParent = {
            ...validVideo,
            puppyPeriod: "former",
        };

        expect(() => validateGallery([invalidParent])).toThrow();
    });
});
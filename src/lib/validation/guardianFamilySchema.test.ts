import { describe, expect, it } from "vitest";

import {
    validateGuardianFamilyContent,
} from "./guardianFamilySchema";

const validDraft = {
    published: false,
    fr: {
        introduction: "",
        process: "",
    },
    en: {
        introduction: "",
        process: "",
    },
    photos: [],
};

const validPublished = {
    published: true,
    fr: {
        introduction: "Présentation du programme.",
        process: "Explication du fonctionnement.",
    },
    en: {
        introduction: "Program introduction.",
        process: "Explanation of the process.",
    },
    photos: [],
};

const validPhoto = {
    image: "/images/guardian-family/famille-1.webp",
    alt: {
        fr: "Une famille avec un Goldendoodle",
        en: "A family with a Goldendoodle",
    },
};

describe("Guardian family validation", () => {
    it("accepts an incomplete unpublished draft", () => {
        expect(() =>
            validateGuardianFamilyContent(validDraft),
        ).not.toThrow();
    });

    it("accepts complete published content", () => {
        expect(() =>
            validateGuardianFamilyContent(validPublished),
        ).not.toThrow();
    });

    it("rejects published content missing a description", () => {
        const data = structuredClone(validPublished);
        data.fr.process = "";

        expect(() =>
            validateGuardianFamilyContent(data),
        ).toThrow();
    });

    it("accepts up to three photographs", () => {
        const data = {
            ...validPublished,
            photos: [validPhoto, validPhoto, validPhoto],
        };

        expect(() =>
            validateGuardianFamilyContent(data),
        ).not.toThrow();
    });

    it("rejects more than three photographs", () => {
        const data = {
            ...validPublished,
            photos: Array.from({ length: 4 }, () => validPhoto),
        };

        expect(() =>
            validateGuardianFamilyContent(data),
        ).toThrow();
    });

    it("rejects photographs without alternative text", () => {
        const data = {
            ...validPublished,
            photos: [
                {
                    image: validPhoto.image,
                },
            ],
        };

        expect(() =>
            validateGuardianFamilyContent(data),
        ).toThrow();
    });

    it("rejects photographs outside the approved directory", () => {
        const data = {
            ...validPublished,
            photos: [
                {
                    ...validPhoto,
                    image: "https://example.com/photo.jpg",
                },
            ],
        };

        expect(() =>
            validateGuardianFamilyContent(data),
        ).toThrow();
    });

    it("rejects unexpected fields", () => {
        expect(() =>
            validateGuardianFamilyContent({
                ...validDraft,
                privateNotes: "Not for publication",
            }),
        ).toThrow();
    });
});
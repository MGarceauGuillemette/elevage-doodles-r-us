import { describe, expect, it } from "vitest";

import {
    getPageFromPath,
    getPageUrl,
} from "./routes";

/**
 * Tests for bilingual site navigation.
 *
 * These tests ensure that routes remain consistent
 * when new pages or languages are introduced.
 */
describe("Bilingual route utilities", () => {
    it("returns the French homepage", () => {
        expect(getPageUrl("home", "fr")).toBe("/fr/");
    });

    it("returns the English homepage", () => {
        expect(getPageUrl("home", "en")).toBe("/en/");
    });

    it("uses localized puppy page names", () => {
        expect(getPageUrl("puppies", "fr")).toBe(
            "/fr/chiots/",
        );

        expect(getPageUrl("puppies", "en")).toBe(
            "/en/puppies/",
        );
    });

    it("uses localized About page names", () => {
        expect(getPageUrl("about", "fr")).toBe(
            "/fr/a-propos/",
        );

        expect(getPageUrl("about", "en")).toBe(
            "/en/about/",
        );
    });

    it("resolves equivalent pages in both languages", () => {
        expect(getPageFromPath("/fr/chiots/")).toBe(
            "puppies",
        );

        expect(getPageFromPath("/en/puppies/")).toBe(
            "puppies",
        );
    });

    it("handles paths without trailing slashes", () => {
        expect(getPageFromPath("/fr/contact")).toBe(
            "contact",
        );
    });

    it("returns null for unknown paths", () => {
        expect(getPageFromPath("/fr/unknown/")).toBeNull();
    });

    it("uses localized gallery page names", () => {
        expect(getPageUrl("gallery", "fr")).toBe(
            "/fr/galerie/",
        );

        expect(getPageUrl("gallery", "en")).toBe(
            "/en/gallery/",
        );
    });

    it("recognizes gallery pages in both languages", () => {
        expect(getPageFromPath("/fr/galerie/")).toBe(
            "gallery",
        );

        expect(getPageFromPath("/en/gallery/")).toBe(
            "gallery",
        );
    });

    it("recognizes gallery paths without trailing slashes", () => {
        expect(getPageFromPath("/fr/galerie")).toBe(
            "gallery",
        );

        expect(getPageFromPath("/en/gallery")).toBe(
            "gallery",
        );
    });

    it("uses localized guardian-family page names", () => {
        expect(getPageUrl("guardianFamily", "fr")).toBe(
            "/fr/famille-accueil/",
        );

        expect(getPageUrl("guardianFamily", "en")).toBe(
            "/en/guardian-family/",
        );
    });

    it("recognizes guardian-family pages", () => {
        expect(getPageFromPath("/fr/famille-accueil/")).toBe(
            "guardianFamily",
        );

        expect(getPageFromPath("/en/guardian-family/")).toBe(
            "guardianFamily",
        );
    });

    it("recognizes guardian-family paths without trailing slashes", () => {
        expect(getPageFromPath("/fr/famille-accueil")).toBe(
            "guardianFamily",
        );

        expect(getPageFromPath("/en/guardian-family")).toBe(
            "guardianFamily",
        );
    });
});
import { describe, expect, it } from "vitest";

import {
    getGuardianFamilyMailto,
} from "./guardianFamily";

describe("Guardian family email links", () => {
    const email = "contact@example.com";

    it("generates a French inquiry subject", () => {
        const link = getGuardianFamilyMailto(email, "fr");

        expect(link).toBe(
            `mailto:${email}?subject=${encodeURIComponent(
                "Intérêt pour le programme de famille d'accueil",
            )}`,
        );
    });

    it("generates an English inquiry subject", () => {
        const link = getGuardianFamilyMailto(email, "en");

        expect(link).toBe(
            `mailto:${email}?subject=${encodeURIComponent(
                "Guardian Family Program Inquiry",
            )}`,
        );
    });

    it("does not generate a link without an email", () => {
        expect(getGuardianFamilyMailto(null, "fr")).toBeNull();
        expect(getGuardianFamilyMailto("", "en")).toBeNull();
    });

    it("does not use the temporary development email", () => {
        expect(
            getGuardianFamilyMailto("tempemail@temp.com", "fr"),
        ).toBeNull();
    });

    it("trims a configured email address", () => {
        expect(
            getGuardianFamilyMailto(
                "  contact@example.com  ",
                "en",
            ),
        ).toContain("mailto:contact@example.com?");
    });
});
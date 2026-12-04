export type GuardianFamilyLanguage = "fr" | "en";

/**
 * Creates a localized email link for guardian-family inquiries.
 *
 * Returns null when no usable business email is configured.
 * The temporary development address must never receive
 * inquiries from real visitors.
 */
export function getGuardianFamilyMailto(
    email: string | null | undefined,
    lang: GuardianFamilyLanguage,
): string | null {
    if (!email) {
        return null;
    }

    const address = email.trim();

    if (
        !address ||
        address.toLowerCase() === "tempemail@temp.com"
    ) {
        return null;
    }

    const subject =
        lang === "fr"
            ? "Intérêt pour le programme de famille d'accueil"
            : "Guardian Family Program Inquiry";

    return `mailto:${address}?subject=${encodeURIComponent(subject)}`;
}
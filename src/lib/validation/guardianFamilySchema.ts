import { z } from "zod";

const MAX_PHOTOS = 3;

/**
 * Draft text can be empty while the owner prepares
 * the official program details.
 */
const languageSchema = z.strictObject({
    introduction: z.string().trim().max(2000),
    process: z.string().trim().max(10000),
});

const altSchema = z.strictObject({
    fr: z.string().trim().min(1).max(300),
    en: z.string().trim().min(1).max(300),
});

/**
 * Restrict photos to their dedicated public directory.
 * This prevents arbitrary URLs or unsupported file types.
 */
const photoSchema = z.strictObject({
    image: z.string().regex(
        /^\/images\/guardian-family\/[a-zA-Z0-9/_-]+\.(webp|jpg|jpeg|png|avif)$/i,
        "Invalid guardian family image path.",
    ),
    alt: altSchema,
});

export const guardianFamilySchema = z
    .strictObject({
        published: z.boolean(),
        fr: languageSchema,
        en: languageSchema,
        photos: z.array(photoSchema).max(MAX_PHOTOS),
    })
    .superRefine((data, ctx) => {
        if (!data.published) {
            return;
        }

        // Published program information must be complete
        // in both languages.
        for (const lang of ["fr", "en"] as const) {
            for (const field of ["introduction", "process"] as const) {
                if (!data[lang][field]) {
                    ctx.addIssue({
                        code: "custom",
                        path: [lang, field],
                        message:
                            "Published guardian family content must be complete.",
                    });
                }
            }
        }
    });

export type GuardianFamilyContent = z.infer<
    typeof guardianFamilySchema
>;

/**
 * Validate CMS-managed data before Astro renders it.
 */
export function validateGuardianFamilyContent(data: unknown) {
    return guardianFamilySchema.parse(data);
}
import { expect, test } from "@playwright/test";

/**
 * Gallery integration tests.
 *
 * These tests intentionally do not require gallery
 * photographs or videos to be present. The owner's
 * CMS-managed content may change at any time.
 */
test.describe("Bilingual gallery navigation", () => {
    test("French gallery page renders", async ({ page }) => {
        await page.goto("/fr/galerie/");

        await expect(
            page.getByRole("main").getByRole("heading", {
                level: 1,
                name: "Galerie photos et vidéos",
            }),
        ).toBeVisible();
    });

    test("English gallery page renders", async ({ page }) => {
        await page.goto("/en/gallery/");

        await expect(
            page.getByRole("main").getByRole("heading", {
                level: 1,
                name: "Photo and video gallery",
            }),
        ).toBeVisible();
    });

    test("French homepage preview links to gallery", async ({
                                                                page,
                                                            }) => {
        await page.goto("/fr/");

        /**
         * Match the main gallery call-to-action exactly.
         *
         * Preview cards also contain "Voir toute la galerie"
         * in their accessible names, so partial matching could
         * select multiple links.
         */
        await page.getByRole("link", {
            name: "Voir toute la galerie",
            exact: true,
        }).click();

        await expect(page).toHaveURL(/\/fr\/galerie\/$/);
    });

    test("English homepage preview links to gallery", async ({
                                                                 page,
                                                             }) => {
        await page.goto("/en/");

        // Avoid matching individual gallery preview cards.
        await page.getByRole("link", {
            name: "View the full gallery",
            exact: true,
        }).click();

        await expect(page).toHaveURL(/\/en\/gallery\/$/);
    });

    test("language switching preserves gallery route", async ({
                                                                  page,
                                                              }) => {
        await page.goto("/fr/galerie/");

        // The header's language switch is available in
        // either the desktop navigation or mobile menu.
        // Locate the visible link to avoid hidden nav copies.
        const englishLink = page.locator(
            'header a[href="/en/gallery/"]:visible',
        );

        // On small viewports the link is inside <details>.
        if (!(await englishLink.isVisible())) {
            await page.locator("header details summary").click();
        }

        await page.locator(
            'header a[href="/en/gallery/"]:visible',
        ).click();

        await expect(page).toHaveURL(/\/en\/gallery\/$/);
    });

    test("gallery is linked from the footer", async ({
                                                         page,
                                                     }) => {
        await page.goto("/fr/");

        const footer = page.locator("footer");

        await expect(
            footer.getByRole("link", { name: "Galerie" }),
        ).toHaveAttribute("href", "/fr/galerie/");
    });
});
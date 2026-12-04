import { expect, test } from "@playwright/test";

/**
 * Guardian-family integration tests.
 *
 * They work with the initial unpublished CMS draft,
 * without requiring owner-approved program details.
 */
test.describe("Bilingual guardian-family navigation", () => {
    test("French page renders its main heading", async ({
                                                            page,
                                                        }) => {
        await page.goto("/fr/famille-accueil/");

        await expect(
            page.getByRole("main").getByRole("heading", {
                level: 1,
                name: "Devenir famille d'accueil",
            }),
        ).toBeVisible();
    });

    test("English page renders its main heading", async ({
                                                             page,
                                                         }) => {
        await page.goto("/en/guardian-family/");

        await expect(
            page.getByRole("main").getByRole("heading", {
                level: 1,
                name: "Become a guardian family",
            }),
        ).toBeVisible();
    });

    test("French footer links to guardian-family page", async ({
                                                                   page,
                                                               }) => {
        await page.goto("/fr/");

        await expect(
            page.locator("footer").getByRole("link", {
                name: "Famille d'accueil",
                exact: true,
            }),
        ).toHaveAttribute("href", "/fr/famille-accueil/");
    });

    test("English footer links to guardian-family page", async ({
                                                                    page,
                                                                }) => {
        await page.goto("/en/");

        await expect(
            page.locator("footer").getByRole("link", {
                name: "Guardian family",
                exact: true,
            }),
        ).toHaveAttribute("href", "/en/guardian-family/");
    });

    test("French header contains the correct navigation link", async ({
                                                                          page,
                                                                      }) => {
        await page.goto("/fr/");

        await expect(
            page.locator(
                'header a[href="/fr/famille-accueil/"]',
            ),
        ).toHaveCount(2);
    });

    test("language switching preserves guardian-family page", async ({
                                                                         page,
                                                                         isMobile,
                                                                     }) => {
        await page.goto("/fr/famille-accueil/");

        // The language link is inside the disclosure menu
        // on mobile and tablet-sized layouts.
        const mobileMenu = page.locator(
            "header details summary",
        );

        if (await mobileMenu.isVisible()) {
            await mobileMenu.click();
        }

        await page.locator(
            'header a[href="/en/guardian-family/"]:visible',
        ).click();

        await expect(page).toHaveURL(
            /\/en\/guardian-family\/$/,
        );

        await expect(
            page.getByRole("main").getByRole("heading", {
                level: 1,
                name: "Become a guardian family",
            }),
        ).toBeVisible();
    });

    test("draft program details are not exposed", async ({
                                                             page,
                                                         }) => {
        await page.goto("/fr/famille-accueil/");

        await expect(
            page.getByRole("heading", {
                name: "Informations à venir",
            }),
        ).toBeVisible();

        await expect(
            page.getByRole("heading", {
                name: "Comment fonctionne le programme?",
            }),
        ).toHaveCount(0);
    });
});
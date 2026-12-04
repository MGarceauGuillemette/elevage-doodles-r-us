import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Public bilingual routes.
 *
 * Keeping the route list in one place ensures that
 * accessibility checks cover every published page,
 * not only the homepage.
 */
const routes = [
    "/fr/",
    "/en/",
    "/fr/chiots/",
    "/en/puppies/",
    "/fr/a-propos/",
    "/en/about/",
    "/fr/galerie/",
    "/en/gallery/",
    "/fr/famille-accueil/",
    "/en/guardian-family/",
    "/fr/contact/",
    "/en/contact/",
] as const;

test.describe("Website accessibility", () => {
    for (const route of routes) {
        test(`${route} has no detected WCAG A/AA violations`, async ({
                                                                         page,
                                                                     }) => {
            await page.goto(route);

            // Let self-hosted web fonts finish loading before
            // analyzing the page's rendered appearance.
            await page.evaluate(() => document.fonts.ready);

            /**
             * axe-core checks automatically detectable issues,
             * including many colour-contrast and semantic errors.
             *
             * Restricting the audit to WCAG A/AA rules keeps
             * failures relevant to our accessibility target.
             */
            const results = await new AxeBuilder({ page })
                .withTags([
                    "wcag2a",
                    "wcag2aa",
                    "wcag21a",
                    "wcag21aa",
                    "wcag22aa",
                ])
                .analyze();

            /**
             * Produce a concise accessibility report.
             *
             * For each violation, show the WCAG rule, severity,
             * affected element, and recommended correction.
             * This makes repeated failures across shared components
             * easier to diagnose without hiding any violations.
             */
            const violationSummary = results.violations
                .map((violation) => {
                    const affectedNodes = violation.nodes
                        .map(
                            (node) =>
                                `  Element: ${node.target.join(", ")}\n` +
                                `  Issue: ${node.failureSummary ?? "No details"}`,
                        )
                        .join("\n");

                    return (
                        `Rule: ${violation.id}\n` +
                        `Impact: ${violation.impact}\n` +
                        `Description: ${violation.help}\n` +
                        `${affectedNodes}`
                    );
                })
                .join("\n\n");

            expect(
                results.violations,
                `Accessibility violations on ${route}:\n${violationSummary}`,
            ).toEqual([]);
        });
    }
});
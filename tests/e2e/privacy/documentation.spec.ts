import { expect, test } from "@playwright/test";

test("verifier refuses premature file selection while its component is loading", async ({ page }) => {
  let resume: () => void = () => {};
  const gate = new Promise<void>((resolve) => { resume = resolve; });
  await page.route("**/_astro/VerifyPanel.*.js", async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto("/app/privacy/verify/", { waitUntil: "domcontentloaded" });
    await expect(page.getByLabel("Dossier ZIP à vérifier")).toBeDisabled();
    await expect(page.getByRole("status")).toHaveText("Chargement du vérificateur local…");
  } finally {
    resume();
  }
  await expect(page.getByLabel("Dossier ZIP à vérifier")).toBeEnabled();
  await expect(page.getByRole("status")).toHaveCount(0);
  await page.getByLabel("Dossier ZIP à vérifier").setInputFiles({
    name: "invalid.zip", mimeType: "application/zip", buffer: Buffer.from("synthetic invalid ZIP"),
  });
  await expect(page.getByRole("status")).toContainText("Dossier refusé");
});

test("guide is readable without JavaScript and every local link and chapter resolves", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto("/app/privacy/guide/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Utiliser RGPDESK");
    const chapters = page.getByRole("navigation", { name: "Sommaire du guide" }).getByRole("link");
    await expect(chapters).toHaveCount(22);
    await expect(chapters.filter({ hasText: "Partir des faits et des droits dans une analyse d’impact" })).toHaveCount(1);
    await expect(chapters.filter({ hasText: "Suivre les réponses, réutiliser les preuves et comparer les dossiers" })).toHaveCount(1);
    await expect(chapters.filter({ hasText: "Un inventaire, quatre lectures" })).toHaveCount(1);
    await expect(chapters.filter({ hasText: "Comprendre ce qu’un changement remet en question" })).toHaveCount(1);
    await expect(chapters.filter({ hasText: "Les dossiers du DPO" })).toHaveCount(1);
    await expect(chapters.filter({ hasText: "Restituer une AIPD" })).toHaveCount(1);
    await expect(page.locator(".business-chapter")).toHaveCount(12);
    await page.locator("#entretien-recruitment summary").first().click();
    await expect(page.locator("#entretien-recruitment .business-questions > li")).toHaveCount(6);
    await expect(page.locator("#entretien-recruitment")).toContainText("Fiche 13");
    for (const chapter of await page.locator(".business-chapter").all()) {
      if (!(await chapter.locator(".business-questions").isVisible())) await chapter.locator("summary").first().click();
      await expect(chapter.locator(".question-source")).toHaveCount(6);
      for (const link of await chapter.locator(".question-source").evaluateAll((links) => links.map((link) => ({ href: (link as HTMLAnchorElement).href, title: link.textContent!.trim() })))) {
        const source = new URL(link.href);
        expect(source.protocol).toBe("https:");
        if (link.title.startsWith("RGPD ·")) {
          expect(source.href).toBe("https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=fr");
        } else {
          expect(source.origin).toBe("https://www.cnil.fr");
        }
      }
    }
    await expect(page.locator('.question-source[href="https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=fr"]')).not.toHaveCount(0);
    const localLinks = await page.locator('a[href^="/"], a[href^="#"]').evaluateAll((elements) => elements.map((element) => (element as HTMLAnchorElement).getAttribute("href")!));
    for (const href of new Set(localLinks)) {
      if (href.startsWith("#")) {
        await expect(page.locator(`[id=${JSON.stringify(decodeURIComponent(href.slice(1)))}]`)).toHaveCount(1);
      } else {
        // Release metadata and preserved notices are added only by the isolated builder.
        // The CI artifact pass must check them, including release.json.
        const releaseOnly = ["/release.json", "/NOTICE.txt", "/THIRD_PARTY_NOTICES.txt", "/TRADEMARKS.txt"];
        if (process.env.PLAYWRIGHT_RGPD_RELEASE !== "1" && releaseOnly.includes(href)) continue;
        const response = await page.request.get(href);
        expect(response.status(), href).toBe(200);
      }
    }
    await expect(page.getByRole("article")).toContainText("La sauvegarde du serveur RGPDESK ne contient pas vos coffres.");
    await expect(page.getByRole("article")).toContainText("il ne remplace pas votre analyse");
    await expect(page.locator("figure.guide-visual")).toHaveCount(5);
    await expect(page.getByRole("article")).not.toContainText("qualification Firefox");
    await expect(page.locator("script, iframe, form")).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test("entry explains the product, keeps the guide separate from an open vault and fits small screens", async ({ page }) => {
  await page.goto("/app/privacy/");
  await expect(page.locator('[data-rgpdesk-ready="true"]')).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Registres et analyses");
  const guide = page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: "Guide", exact: false });
  await expect(guide).toHaveAttribute("target", "_blank");
  await expect(guide).toHaveAttribute("rel", /noopener/);
  await page.getByRole("link", { name: "Ouvrir un coffre", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Reprendre votre travail", exact: true })).toBeInViewport();
  const limits = page.locator(".limits details");
  await expect(limits).not.toHaveAttribute("open", "");
  await limits.locator("summary").press("Enter");
  await expect(limits).toHaveAttribute("open", "");
  await expect(limits).toContainText("1 minute en arrière-plan");
  await page.getByRole("link", { name: "Commencer mon registre" }).click();
  await expect(page.getByRole("heading", { name: "Créer le registre de mon organisation" })).toBeInViewport();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow, `entry width ${width}`).toBe(false);
  }
  await page.goto("/app/privacy/guide/");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), `guide width ${width}`).toBe(false);
  }
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("navigation", { name: "Sommaire du guide" })).toBeHidden();
  await expect(page.getByRole("heading", { name: "9. Sauvegarder et restaurer sans perdre son travail", exact: true })).toBeVisible();
});


test("FAQ works without JavaScript and the mobile navigation stays local", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    const origins: string[] = [];
    page.on("request", (request) => origins.push(new URL(request.url()).origin));
    await page.goto("/app/privacy/faq/");
    await expect(page.locator(".faq-question")).toHaveCount(25);
    await page.locator("#sauvegarde > summary").press("Enter");
    await expect(page.locator("#sauvegarde .faq-answer")).toBeVisible();
    await expect(page.locator("#sauvegarde .faq-answer")).toContainText("les sauvegardes du serveur ne contiennent pas les coffres");
    await page.setViewportSize({ width: 320, height: 800 });
    await page.locator(".desk-menu > summary").click();
    await expect(page.getByRole("navigation", { name: "Navigation mobile" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('a[href="/app/privacy/soutenir/"]')).toHaveCount(0);
    await page.getByRole("navigation", { name: "Navigation mobile" }).getByRole("link", { name: /Guide/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Utiliser RGPDESK");
    await expect(page.locator('a[href*="stripe.com"], script, iframe, form')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(new Set(origins)).toEqual(new Set([new URL(baseURL!).origin]));
  } finally { await context.close(); }
});

test("the header keeps the current dossier and opens auxiliary pages separately", async ({ page }) => {
  await page.goto("/app/privacy/");
  await expect(page.locator('[data-rgpdesk-ready="true"]')).toBeVisible();
  await page.getByRole("button", { name: "Explorer la démo", exact: true }).click();
  await page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: "Mon bureau", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Maison Sillage · organisme fictif", exact: true })).toBeVisible();
  for (const link of await page.locator('.desk-nav a:not([href="#main"])').all()) {
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
});

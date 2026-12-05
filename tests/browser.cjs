const { chromium } = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox"],
  });
  const context = await browser.newContext({
    viewport: { width: 360, height: 780 },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const base = process.env.STUDIO_URL || "http://127.0.0.1:3000";
  await page.goto(base);
  page.on("dialog", (d) => d.accept());
  await fs.mkdir("test-results", { recursive: true });
  assert.equal(await page.locator("#entries fieldset").count(), 0);
  await page.getByRole("button", { name: "Load example", exact: true }).click();
  assert.equal(await page.locator("#entries fieldset").count(), 4);
  const add = page.getByRole("button", {
    name: "Add résumé item",
    exact: true,
  });
  await add.focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("#entries fieldset").count(), 5);
  assert.equal(
    await page
      .locator("#entries fieldset")
      .last()
      .locator("[data-field=title]")
      .evaluate((e) => e === document.activeElement),
    true,
  );
  await page.keyboard.type("Keyboard example");
  await page
    .getByRole("button", { name: "Move up résumé item 5", exact: true })
    .focus();
  await page.keyboard.press("Enter");
  assert.equal(
    await page
      .locator("#entries fieldset")
      .nth(3)
      .locator("[data-field=title]")
      .inputValue(),
    "Keyboard example",
  );
  await page
    .getByRole("button", { name: "Remove résumé item 4", exact: true })
    .focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("#entries fieldset").count(), 4);
  await page.locator("#show-settings").click();
  await page.locator("#theme").selectOption("light");
  await page.locator("#text-size").selectOption("xl");
  await page.locator("#contrast").check();
  await page.locator("#close-settings").click();
  await page.locator("#icon-set").selectOption("outline");
  await page.locator("summary").filter({ hasText: "Reusable brand" }).click();
  await page.locator("#brand-name").fill("Ocean");
  await page.locator("#save-brand").click();
  await page.locator("#icon-set").selectOption("solid");
  await page.locator("#brand").selectOption("0");
  await page.locator("#apply-brand").click();
  assert.equal(await page.locator("#icon-set").inputValue(), "outline");
  // An explicit marker must not leak its title or destination into page markup.
  await page
    .locator("#links fieldset")
    .first()
    .locator("[data-field=explicit]")
    .check();
  await page
    .locator("#links fieldset")
    .first()
    .locator("[data-field=title]")
    .fill("PRIVATE_MARKER");
  const reports = [];
  for (const layout of ["free", "professional", "creator", "business"]) {
    await page.locator("#layout").selectOption(layout);
    await page.waitForTimeout(250);
    const src = await page.locator("#preview").getAttribute("srcdoc");
    assert.ok(!src.includes("PRIVATE_MARKER"));
    const [dl] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#download").click(),
    ]);
    const file = path.resolve("test-results/" + layout + ".html");
    await dl.saveAs(file);
    assert.equal(await fs.readFile(file, "utf8"), src);
    const exported = await context.newPage();
    await exported.goto(base + "/test-results/" + layout + ".html");
    assert.equal(
      await exported.locator("html").getAttribute("data-layout"),
      layout,
    );
    assert.equal(await exported.locator("svg").count(), 1);
    for (const width of [320, 360, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 780 });
      await exported.setViewportSize({ width, height: 780 });
      await page.waitForTimeout(100);
      for (const p of [page, exported])
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          layout + " overflows at " + width,
        );
      const frame = page.frameLocator("#preview");
      assert.ok(
        await frame
          .locator("body")
          .evaluate(
            (e) => e.scrollWidth <= e.ownerDocument.defaultView.innerWidth,
          ),
      );
    }
    // At equal content width, preview and saved document have identical geometry.
    const width = await page.locator("#preview").evaluate((e) => e.clientWidth);
    await exported.setViewportSize({ width, height: 780 });
    const previewGeometry = await page
      .frameLocator("#preview")
      .locator("main")
      .evaluate((e) => ({
        width: e.getBoundingClientRect().width,
        height: e.getBoundingClientRect().height,
      }));
    const exportGeometry = await exported.locator("main").evaluate((e) => ({
      width: e.getBoundingClientRect().width,
      height: e.getBoundingClientRect().height,
    }));
    assert.deepEqual(exportGeometry, previewGeometry);
    const a11y = await new AxeBuilder({ page: exported })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      a11y.violations.map((v) => v.id),
      [],
      layout + " accessibility violations",
    );
    await exported.screenshot({
      path: "test-results/" + layout + ".png",
      fullPage: true,
    });
    reports.push(
      layout + " preview/export parity, 5 widths, WCAG automated scan",
    );
    await exported.close();
  }
  // Check every coordinated set with every layout using actual downloaded bytes.
  for (const layout of ["free", "professional", "creator", "business"]) {
    for (const iconSet of ["custom", "outline", "solid", "type"]) {
      await page.locator("#layout").selectOption(layout);
      await page.locator("#icon-set").selectOption(iconSet);
      await page.waitForTimeout(250);
      const markup = await page.locator("#preview").getAttribute("srcdoc");
      await page.locator("#download").focus();
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.keyboard.press("Enter"),
      ]);
      await download.saveAs(`test-results/${layout}-${iconSet}.html`);
      assert.equal(
        await fs.readFile(`test-results/${layout}-${iconSet}.html`, "utf8"),
        markup,
      );
      const exported = await context.newPage();
      await exported.goto(`${base}/test-results/${layout}-${iconSet}.html`);
      const width = await page
        .locator("#preview")
        .evaluate((e) => e.clientWidth);
      await exported.setViewportSize({ width, height: 780 });
      const geometry = (e) => ({
        width: e.getBoundingClientRect().width,
        height: e.getBoundingClientRect().height,
      });
      assert.deepEqual(
        await exported.locator("main").evaluate(geometry),
        await page.frameLocator("#preview").locator("main").evaluate(geometry),
      );
      assert.equal(
        await exported.locator("svg").count(),
        ["outline", "solid"].includes(iconSet) ? 1 : 0,
      );
      await exported.close();
    }
  }
  await page.locator("#icon-set").selectOption("outline");
  // Also check 200% text at a 320 CSS-pixel viewport.
  await page.setViewportSize({ width: 320, height: 780 });
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "200% editor text overflows",
  );
  await page.screenshot({
    path: "test-results/editor-200-percent.png",
    fullPage: true,
  });
  await page.evaluate(() => (document.documentElement.style.fontSize = ""));
  await page.setViewportSize({ width: 360, height: 780 });
  const action = page.locator("#show-preview");
  await action.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(250);
  const box = await action.boundingBox();
  assert.ok(Math.abs(box.x + box.width / 2 - 180) < 2);
  assert.equal(
    await page
      .locator("#preview-title")
      .evaluate((e) => e === document.activeElement),
    true,
  );
  const scroll = await page.evaluate(() => scrollY);
  await page.waitForTimeout(300);
  await page.reload();
  await page.waitForTimeout(600);
  assert.ok(
    Math.abs((await page.evaluate(() => scrollY)) - scroll) < 8,
    "scroll restored",
  );
  assert.equal(await page.locator("[name=name]").inputValue(), "Alex Morgan");
  await page.locator("[name=name]").focus();
  assert.equal(
    await page
      .locator(".phone-action")
      .evaluate((e) => getComputedStyle(e).visibility),
    "hidden",
  );
  // Exercise actual JSON download and import, including the old unversioned structure.
  const [json] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#save-data").click(),
  ]);
  await json.saveAs("test-results/backup.json");
  const backup = JSON.parse(
    await fs.readFile("test-results/backup.json", "utf8"),
  );
  assert.equal(backup.links[0].explicit, true);
  assert.equal(backup.brands[0].name, "Ocean");
  const old = {
    eyebrow: "Remote",
    name: "Legacy sample",
    headline: "Developer",
    accent: "#d8bd80",
    links: [
      {
        group: "Projects",
        title: "Legacy site",
        description: "Saved before v2",
        url: "https://example.com",
      },
    ],
  };
  await page.locator("#import").setInputFiles({
    name: "old.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(old)),
  });
  await page.waitForTimeout(250);
  assert.equal(await page.locator("[name=name]").inputValue(), "Legacy sample");
  assert.equal(await page.locator("#entries fieldset").count(), 0);
  await page.locator("#import").setInputFiles("test-results/backup.json");
  await page.waitForTimeout(250);
  assert.equal(await page.locator("[name=name]").inputValue(), "Alex Morgan");
  // Offline editing and HTML export, after loading the static app.
  await context.setOffline(true);
  await page.locator("[name=headline]").fill("Edited offline");
  const [offline] = await Promise.all([
    page.waitForEvent("download"),
    page.locator("#download").click(),
  ]);
  await offline.saveAs("test-results/offline.html");
  assert.ok(
    (await fs.readFile("test-results/offline.html", "utf8")).includes(
      "Edited offline",
    ),
  );
  await context.setOffline(false);
  await page.evaluate(() =>
    window.offerSharedURL("https://example.com/shared"),
  );
  await page.locator("#accept-share").click();
  assert.equal(
    await page
      .locator("#links fieldset")
      .last()
      .locator("[data-field=url]")
      .inputValue(),
    "https://example.com/shared",
  );
  await page.locator("#show-settings").click();
  await page.locator("#theme").selectOption("dark");
  await page.locator("#close-settings").click();
  await page.waitForTimeout(300);
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    scan.violations.map((v) => v.id),
    [],
    "editor accessibility violations",
  );
  await page.screenshot({
    path: "test-results/editor-mobile.png",
    fullPage: true,
  });
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify(
      {
        passed: reports,
        editor:
          "Keyboard add/move/remove, XL text, contrast, draft/scroll restore, centered action, imports, offline export, shared URL confirmation, axe scan",
      },
      null,
      2,
    ),
  );
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

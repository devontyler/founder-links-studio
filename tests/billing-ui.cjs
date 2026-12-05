// Native bridge simulator tests UI boundaries only; these are NOT Play transaction evidence.
const { chromium } = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox"],
    headless: true,
  });
  const context = await browser.newContext({
    viewport: { width: 360, height: 780 },
    userAgent: "SyntheticTest FounderLinksStudioAndroid",
  });
  await context.addInitScript(() => {
    window.testActions = [];
    window.testExports = [];
    window.prompt = (name, payload) => {
      if (name === "founder-links-billing") {
        window.testActions.push(payload);
        return "opened";
      }
      if (name === "founder-links-save") {
        window.testExports.push(JSON.parse(payload));
        return "opened";
      }
      return null;
    };
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  await page.goto(process.env.STUDIO_URL || "http://127.0.0.1:3000");
  await page.locator("#example").click();
  const state = async (value) =>
    page.evaluate((v) => window.receiveBillingState(v), value);
  await state({
    active: true,
    owned: false,
    state: "not_owned",
    price: "$4.99",
    message: "Synthetic test: not owned",
  });
  await page.locator("#layout").selectOption("business");
  await page.locator("#icon-set").selectOption("outline");
  await page.waitForTimeout(200);
  assert.equal(await page.locator("#download").isDisabled(), true);
  assert.equal(await page.locator("#save-free").isVisible(), true);
  const before = await page.locator("#preview").getAttribute("srcdoc");
  assert.ok(before.includes('data-layout="business"'));
  await page.locator("#save-free").click();
  let exports = await page.evaluate(() => window.testExports);
  assert.ok(exports.at(-1).content.includes('data-layout="free"'));
  assert.ok(!exports.at(-1).content.includes("<svg"));
  assert.equal(exports.at(-1).requiresPack, false);
  assert.equal(await page.locator("#layout").inputValue(), "business");
  await page.locator("#save-data").click();
  exports = await page.evaluate(() => window.testExports);
  const backup = JSON.parse(exports.at(-1).content);
  assert.equal(backup.layout, "business");
  assert.equal(backup.iconSet, "outline");
  assert.equal(backup.owned, undefined);
  assert.equal(backup.billingState, undefined);
  await page.locator("#buy-pack").focus();
  await page.keyboard.press("Enter");
  assert.ok((await page.evaluate(() => window.testActions)).includes("buy"));
  await state({
    active: true,
    owned: false,
    state: "pending",
    price: "$4.99",
    message: "Synthetic pending",
  });
  assert.equal(await page.locator("#buy-pack").isDisabled(), true);
  assert.equal(await page.locator("#download").isDisabled(), true);
  await page.locator("#restore-pack").click();
  assert.ok(
    (await page.evaluate(() => window.testActions)).includes("restore"),
  );
  await state({
    active: true,
    owned: true,
    state: "owned",
    price: "$4.99",
    message: "Synthetic restored",
  });
  await page.waitForTimeout(200);
  assert.equal(await page.locator("#download").isDisabled(), false);
  const preview = await page.locator("#preview").getAttribute("srcdoc");
  await page.locator("#download").click();
  exports = await page.evaluate(() => window.testExports);
  assert.equal(exports.at(-1).content, preview);
  assert.equal(exports.at(-1).requiresPack, true);
  await state({
    active: true,
    owned: false,
    state: "not_owned",
    price: "$4.99",
    message: "Synthetic revocation",
  });
  assert.equal(await page.locator("#download").isDisabled(), true);
  assert.equal(await page.locator("#entries fieldset").count(), 4);
  await state({ active: "true", owned: "true", state: "owned" });
  assert.equal(await page.locator("#download").isDisabled(), true);
  await state({
    active: true,
    owned: false,
    state: "canceled",
    price: "$4.99",
    message: "Synthetic canceled",
  });
  assert.equal(await page.locator("#buy-pack").isDisabled(), false);
  await state({
    active: true,
    owned: false,
    state: "unavailable",
    price: "",
    message: "Synthetic unavailable",
  });
  await page.locator("#layout").selectOption("free");
  await page.locator("#icon-set").selectOption("custom");
  assert.equal(await page.locator("#download").isDisabled(), false);
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    scan.violations.map((v) => v.id),
    [],
  );
  await state({
    active: false,
    owned: false,
    state: "disabled",
    price: "",
    message: "Evaluation build",
  });
  await page.locator("#layout").selectOption("creator");
  assert.equal(await page.locator("#download").isDisabled(), false);
  assert.equal(await page.locator("#billing-panel").isVisible(), false);
  assert.deepEqual(errors, []);
  await browser.close();
  console.log(
    "Purchase UI simulator: previews, price, buy/restore, pending/canceled/revoked/restored states, free exports, draft/JSON preservation and accessibility passed. No real Play transaction tested.",
  );
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

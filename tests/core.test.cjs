const { test } = require("node:test");
const assert = require("node:assert/strict");
const S = require("../core.js");
const old = {
  eyebrow: "Remote",
  name: "Synthetic Person",
  headline: "Developer",
  accent: "#d8bd80",
  links: [
    {
      group: "Work",
      title: "Site",
      description: "Example",
      url: "https://example.com",
    },
  ],
};
test("original unversioned backup migrates without losing links", () => {
  const d = S.readDraft(old);
  assert.equal(d.layout, "free");
  assert.equal(d.entries.length, 0);
  assert.equal(d.links[0].url, old.links[0].url);
  assert.equal(d.settings.hideExplicit, true);
  assert.deepEqual(S.readDraft(JSON.parse(JSON.stringify(d))), d);
});
test("explicit labels survive JSON but destinations are private by default", () => {
  const d = S.readDraft({
    ...old,
    links: [
      {
        ...old.links[0],
        explicit: true,
        title: "EXPLICIT LABEL",
        url: "https://example.com/private",
      },
    ],
  });
  assert.ok(JSON.stringify(d).includes("EXPLICIT LABEL"));
  assert.ok(!S.page(d).includes("EXPLICIT LABEL"));
  assert.ok(!S.page(d).includes("/private"));
  d.settings.hideExplicit = false;
  assert.ok(S.page(d).includes("EXPLICIT LABEL"));
});
test("HTML escapes input and excludes unsafe and invalid URLs", () => {
  const d = S.readDraft({
    ...old,
    name: "<script>alert(1)</script>",
    links: [
      {
        ...old.links[0],
        title: "<img src=x onerror=alert(1)>",
        url: "javascript:alert(1)",
      },
      { ...old.links[0], url: 'https://example.com/?x="&a=<test>' },
    ],
  });
  const html = S.page(d);
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes("javascript:"));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("&amp;a="));
  for (const url of [
    "data:text/html,x",
    "file:///tmp/x",
    "intent://example",
    "not a url",
  ])
    assert.equal(S.safeURL(url), "");
});
test("resume content without URLs is exported across all four layouts", () => {
  const d = S.readDraft({
    ...old,
    entries: [
      {
        group: "Education",
        title: "Qualification",
        organization: "Example College",
        period: "2026",
        detail: "First line\nSecond line",
      },
    ],
  });
  for (const layout of Object.keys(S.layouts)) {
    d.layout = layout;
    const html = S.page(d);
    assert.ok(html.includes("Qualification"));
    assert.ok(html.includes("Example College"));
    assert.ok(html.includes('data-layout="' + layout + '"'));
    assert.ok(!html.includes("https://fonts."));
  }
});
test("round-trips all layouts, custom symbols, icon sets and brands", () => {
  for (const layout of Object.keys(S.layouts))
    for (const iconSet of S.iconSets) {
      const d = S.readDraft({
        ...old,
        layout,
        iconSet,
        brands: [{ name: "Test brand", accent: "#123456", iconSet }],
        links: [{ ...old.links[0], icon: "♫" }],
      });
      assert.deepEqual(S.readDraft(JSON.parse(JSON.stringify(d))), d);
      assert.equal(d.links[0].icon, "♫");
      assert.equal(d.brands[0].name, "Test brand");
    }
});
test("malformed and excessive backups fail safely; unknown layouts fall back", () => {
  for (const v of [
    null,
    {},
    { ...old, links: {} },
    { ...old, links: Array(101).fill(old.links[0]) },
    { ...old, entries: [{}] },
    { ...old, accent: "red;display:none" },
  ])
    assert.equal(S.readDraft(v), null);
  assert.equal(S.readDraft({ ...old, layout: "__proto__" }).layout, "free");
});
test("accent fallbacks meet normal text contrast on both surfaces", () => {
  const d = S.readDraft(old);
  const html = S.page(d);
  assert.ok(html.includes("--accent:#184e85"));
  assert.ok(S.ratio("#184e85", "#f2eee6") >= 4.5);
  assert.ok(S.ratio("#a9d3ff", "#1d222a") >= 4.5);
});

test("business card puts contact links before supporting resume details", () => {
  const draft = S.readDraft({
    ...old,
    layout: "business",
    entries: [
      {
        group: "Experience",
        title: "Work role",
        organization: "Example",
        period: "2026",
        detail: "Details",
      },
    ],
  });
  const html = S.page(draft);
  assert.ok(
    html.indexOf("<h2>Work</h2>") < html.indexOf("<h2>Experience</h2>"),
  );
});

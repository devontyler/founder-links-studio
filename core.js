/* Original text and geometry only. No external fonts, logos, artwork or requests. */
"use strict";
const Studio = (() => {
  const defaults = {
    theme: "system",
    size: "standard",
    contrast: false,
    hideExplicit: true,
  };
  const layouts = {
    free: "Essential · Free",
    professional: "Professional Résumé",
    creator: "Creator Portfolio",
    business: "Independent Business Card",
  };
  const iconSets = ["custom", "outline", "solid", "type"];
  const blank = {
    eyebrow: "",
    name: "",
    headline: "",
    about: "",
    accent: "#184e85",
    links: [],
    entries: [],
    layout: "free",
    iconSet: "custom",
    brands: [],
  };
  const profileFields = ["eyebrow", "name", "headline", "about"];
  const linkFields = {
    group: "Section",
    title: "Title",
    description: "Description",
    url: "Link URL",
  };
  const entryFields = {
    group: "Section",
    title: "Role, qualification or project",
    organization: "Organization or context",
    period: "Dates or location",
    detail: "Details, achievements or skills",
  };
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  function preferences(v) {
    return {
      theme: ["system", "light", "dark"].includes(v?.theme)
        ? v.theme
        : defaults.theme,
      size: ["standard", "large", "xl"].includes(v?.size)
        ? v.size
        : defaults.size,
      contrast: v?.contrast === true,
      hideExplicit: v?.hideExplicit !== false,
    };
  }
  const color = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
  const strings = (v, keys, limit) =>
    v && keys.every((k) => typeof v[k] === "string" && v[k].length <= limit);
  function readDraft(v) {
    if (
      !v ||
      !color(v.accent) ||
      !strings(v, ["eyebrow", "name", "headline"], 300) ||
      !Array.isArray(v.links) ||
      v.links.length > 100 ||
      !v.links.every((l) => strings(l, Object.keys(linkFields), 2000))
    )
      return null;
    if (
      v.entries !== undefined &&
      (!Array.isArray(v.entries) ||
        v.entries.length > 100 ||
        !v.entries.every((e) => strings(e, Object.keys(entryFields), 4000)))
    )
      return null;
    return {
      schemaVersion: 2,
      eyebrow: v.eyebrow,
      name: v.name,
      headline: v.headline,
      about: typeof v.about === "string" ? v.about.slice(0, 4000) : "",
      accent: v.accent,
      links: v.links.map((l) => ({
        ...Object.fromEntries(Object.keys(linkFields).map((k) => [k, l[k]])),
        icon: typeof l.icon === "string" ? l.icon.slice(0, 16) : "",
        explicit: l.explicit === true,
      })),
      entries: (v.entries || []).map((e) =>
        Object.fromEntries(Object.keys(entryFields).map((k) => [k, e[k]])),
      ),
      settings: preferences(v.settings),
      layout: Object.hasOwn(layouts, v.layout) ? v.layout : "free",
      iconSet: iconSets.includes(v.iconSet) ? v.iconSet : "custom",
      brands: Array.isArray(v.brands)
        ? v.brands
            .filter(
              (b) =>
                strings(b, ["name"], 50) &&
                color(b.accent) &&
                iconSets.includes(b.iconSet),
            )
            .slice(0, 12)
            .map((b) => ({
              name: b.name,
              accent: b.accent,
              iconSet: b.iconSet,
            }))
        : [],
    };
  }
  function safeURL(v) {
    try {
      const u = new URL(v);
      return ["https:", "http:", "mailto:", "tel:"].includes(u.protocol)
        ? u.href
        : "";
    } catch {
      return "";
    }
  }
  function luminance(hex) {
    const c = hex
      .slice(1)
      .match(/../g)
      .map((c) => {
        const v = parseInt(c, 16) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
    return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  }
  function ratio(a, b) {
    const v = [luminance(a), luminance(b)].sort((a, b) => b - a);
    return (v[0] + 0.05) / (v[1] + 0.05);
  }
  const readable = (a, b, f) => (b.every((b) => ratio(a, b) >= 4.5) ? a : f);
  function icon(link, set) {
    if (set === "custom")
      return link.icon?.trim()
        ? '<span class="symbol" aria-hidden="true">' +
            escape(link.icon.trim()) +
            "</span>"
        : "";
    if (set === "type")
      return (
        '<span class="symbol type" aria-hidden="true">' +
        escape((link.title.trim() || "L").slice(0, 2).toUpperCase()) +
        "</span>"
      );
    return (
      '<span class="symbol" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="' +
      (set === "solid" ? "currentColor" : "none") +
      '" stroke="currentColor" stroke-width="1.8"><path d="M4 5h15v15H4z"/><path d="M8 16 16 8M8 8h8v8" stroke="' +
      (set === "solid" ? "var(--bg)" : "currentColor") +
      '" fill="none"/></svg></span>'
    );
  }
  function page(draft) {
    const { settings, accent } = draft;
    const light = readable(accent, ["#fcfaf5", "#f2eee6"], "#184e85");
    const dark = readable(accent, ["#101217", "#1d222a"], "#a9d3ff");
    const groups = new Map();
    for (const entry of draft.entries || []) {
      const g = entry.group.trim() || "Experience";
      if (!groups.has(g)) groups.set(g, []);
      groups
        .get(g)
        .push(
          '<article class="entry"><h3>' +
            escape(entry.title) +
            '</h3><p class="meta">' +
            escape(
              [entry.organization, entry.period].filter(Boolean).join(" · "),
            ) +
            '</p><p class="detail">' +
            escape(entry.detail) +
            "</p></article>",
        );
    }
    const resume = [...groups]
      .map(
        ([g, entries]) =>
          '<section class="resume-section"><h2>' +
          escape(g) +
          "</h2><div>" +
          entries.join("") +
          "</div></section>",
      )
      .join("");
    const links = new Map();
    for (const link of draft.links) {
      if ((settings.hideExplicit && link.explicit) || !safeURL(link.url))
        continue;
      const g = link.group.trim() || "Links";
      if (!links.has(g)) links.set(g, []);
      links
        .get(g)
        .push(
          '<a class="card" href="' +
            escape(safeURL(link.url)) +
            '" rel="noopener noreferrer">' +
            icon(link, draft.iconSet) +
            "<span><strong>" +
            escape(link.title.trim() || "Untitled link") +
            "</strong>" +
            (link.description
              ? "<small>" + escape(link.description) + "</small>"
              : "") +
            "</span></a>",
        );
    }
    const cards = [...links]
      .map(
        ([g, ls]) =>
          "<section><h2>" +
          escape(g) +
          '</h2><div class="cards">' +
          ls.join("") +
          "</div></section>",
      )
      .join("");
    const title = escape(draft.name.trim() || "Your name");
    const darkVars =
      "--bg:#101217;--card:#1d222a;--ink:#f6f3ed;--muted:#c1c6cf;--line:#8d95a3;--accent:" +
      dark;
    return `<!doctype html>
<html lang="en" data-theme="${settings.theme}" data-size="${settings.size}" data-contrast="${settings.contrast}" data-layout="${draft.layout}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>
:root{color-scheme:light dark;--bg:#fcfaf5;--card:#f2eee6;--ink:#171a21;--muted:#454b56;--line:#777e8b;--accent:${light}}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){${darkVars}}}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark;${darkVars}}
:root[data-contrast=true]{--muted:var(--ink);--line:var(--ink)}
:root[data-size=large]{font-size:112.5%}:root[data-size=xl]{font-size:125%}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.6 system-ui,sans-serif;overflow-wrap:anywhere}
main{max-width:58rem;margin:auto;padding:clamp(1rem,5vw,3rem)}header{padding:1.5rem 0;border-top:4px solid var(--accent);border-bottom:1px solid var(--line)}
h1,h2,h3{line-height:1.2}h1{font-size:clamp(2rem,8vw,4rem);margin:.4rem 0}h2{font-size:1.25rem;margin:2rem 0 1rem}h3{font-size:1.1rem;margin:0}p{color:var(--muted)}.label{color:var(--accent);font-weight:700;letter-spacing:.06em}.headline{font-size:1.2rem}.about,.detail{white-space:pre-line}.meta{margin:.3rem 0}.entry{padding:1rem 0;border-bottom:1px solid var(--line)}.detail{margin:.5rem 0}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:.75rem}.card{display:flex;gap:.7rem;align-items:center;min-height:48px;padding:1rem;border:1px solid var(--line);border-radius:.65rem;background:var(--card);color:var(--ink);text-decoration:none}.card strong{color:var(--accent);text-decoration:underline}.symbol{display:inline-flex;flex-shrink:0;color:var(--accent);font-weight:700}.type{border:1px solid currentColor;padding:.3em}small{display:block;margin-top:.25rem;color:var(--muted)}a:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
[data-layout=free] h1,[data-layout=free] h2{font-family:Georgia,serif}
[data-layout=professional] main{max-width:64rem}[data-layout=professional] h1{font-family:Georgia,serif}[data-layout=professional] .resume-section{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,3fr);gap:1.5rem;border-top:1px solid var(--line);margin-top:1.5rem}[data-layout=professional] .resume-section h2{color:var(--accent);margin-top:1rem}[data-layout=professional] .cards{grid-template-columns:1fr}[data-layout=professional] .card{border-radius:0;background:transparent;border-width:0 0 1px}
[data-layout=creator] header{padding:2rem;border:2px solid var(--accent);border-radius:1.5rem;background:var(--card)}[data-layout=creator] h1{font-weight:900;letter-spacing:-.045em}[data-layout=creator] .card{min-height:8rem;align-items:start;border-radius:1.25rem;border-top:5px solid var(--accent)}[data-layout=creator] .entry{border-left:4px solid var(--accent);padding:1rem;margin:1rem 0;background:var(--card)}
[data-layout=business] main{max-width:42rem}[data-layout=business] header{text-align:center;border:0;padding:2rem 1rem;background:var(--card);border-radius:1rem}[data-layout=business] h1{font-size:clamp(2rem,8vw,3rem)}[data-layout=business] .about{text-align:center}[data-layout=business] .cards{grid-template-columns:1fr}[data-layout=business] .card{border-radius:3rem;padding:1rem 1.5rem}[data-layout=business] h2{text-align:center;color:var(--accent)}
@media(max-width:32rem){[data-layout=professional] .resume-section{grid-template-columns:1fr;gap:0}[data-layout=creator] header{padding:1rem}}
@media print{ :root{color-scheme:light;--bg:white;--card:white;--ink:black;--muted:#222;--line:#555;--accent:#184e85}main{max-width:none;padding:0}h2,h3{break-after:avoid}.entry,.card{break-inside:avoid} }
</style></head><body><main><header>${draft.eyebrow ? '<p class="label">' + escape(draft.eyebrow) + "</p>" : ""}<h1>${title}</h1>${draft.headline ? '<p class="headline">' + escape(draft.headline) + "</p>" : ""}</header>${draft.about ? '<p class="about">' + escape(draft.about) + "</p>" : ""}${draft.layout === "business" ? cards + resume : resume + cards}</main></body></html>`;
  }
  return {
    defaults,
    blank,
    profileFields,
    linkFields,
    entryFields,
    layouts,
    iconSets,
    readDraft,
    preferences,
    escape,
    safeURL,
    page,
    ratio,
  };
})();
if (typeof module !== "undefined") module.exports = Studio;

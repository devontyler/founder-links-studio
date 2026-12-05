"use strict";
const {
  defaults,
  blank,
  profileFields,
  linkFields,
  entryFields,
  layouts,
  readDraft,
  preferences,
  escape,
  safeURL,
  page,
} = Studio;
const platforms = new Map([
  ["Website", ["Portfolio", "↗"]],
  ["Résumé / CV", ["Experience", "CV"]],
  ["Selected project", ["Projects", "◆"]],
  ["LinkedIn", ["Professional", "in"]],
  ["GitHub", ["Projects", "GH"]],
  ["GitLab", ["Projects", "GL"]],
  ["CodePen", ["Projects", "CP"]],
  ["Stack Overflow", ["Professional", "SO"]],
  ["Behance", ["Portfolio", "Bē"]],
  ["Dribbble", ["Portfolio", "Dr"]],
  ["Figma", ["Portfolio", "Fi"]],
  ["Substack", ["Writing", "S"]],
  ["Medium", ["Writing", "M"]],
  ["YouTube", ["Video", "▶"]],
  ["TikTok", ["Video", "♪"]],
  ["Twitch", ["Video", "Tw"]],
  ["Vimeo", ["Video", "V"]],
  ["Instagram", ["Social", "◎"]],
  ["Facebook", ["Social", "f"]],
  ["Threads", ["Social", "@"]],
  ["Bluesky", ["Social", "BS"]],
  ["Mastodon", ["Social", "M"]],
  ["X", ["Social", "X"]],
  ["Discord", ["Community", "DC"]],
  ["WhatsApp", ["Contact", "WA"]],
  ["Telegram", ["Contact", "TG"]],
  ["Email", ["Contact", "✉"]],
  ["Spotify", ["Music", "♫"]],
  ["Apple Music", ["Music", "♪"]],
  ["Bandcamp", ["Music", "BC"]],
  ["SoundCloud", ["Music", "SC"]],
  ["LANDR", ["Music", "L"]],
]);
// Presets only: no APIs, scraping, tokens or account connections.
for (const [name, group, icon] of [
  ["ORCID", "Professional", "ID"],
  ["Google Scholar", "Professional", "GS"],
  ["ResearchGate", "Professional", "RG"],
  ["Kaggle", "Projects", "K"],
  ["Dev.to", "Writing", "DEV"],
  ["Hashnode", "Writing", "H"],
  ["Notion", "Portfolio", "N"],
  ["Pinterest", "Social", "P"],
  ["Reddit", "Community", "R"],
  ["Patreon", "Support", "P"],
  ["Ko-fi", "Support", "K"],
  ["Buy Me a Coffee", "Support", "C"],
  ["Etsy", "Shop", "E"],
  ["Gumroad", "Shop", "G"],
  ["Audiomack", "Music", "A"],
  ["Mixcloud", "Music", "MC"],
  ["TIDAL", "Music", "T"],
  ["Deezer", "Music", "D"],
  ["Beatport", "Music", "BP"],
  ["Amazon Music", "Music", "AM"],
  ["Bandsintown", "Events", "BT"],
  ["Songkick", "Events", "SK"],
])
  platforms.set(name, [group, icon]);
const $ = (s) => document.querySelector(s);
const form = $("#editor");
const storageKey = "founder-links-studio-v1"; // Keep the original key and accept unversioned backups.
const demo = {
  ...structuredClone(blank),
  eyebrow: "DESIGN · BUILD · COLLABORATE",
  name: "Alex Morgan",
  headline: "Independent designer and developer",
  about:
    "I turn complex ideas into useful, accessible experiences.\nOpen to thoughtful collaborations.",
  entries: [
    {
      group: "Experience",
      title: "Product designer",
      organization: "Example Studio",
      period: "2023 – Present",
      detail:
        "Designed a simpler onboarding experience. Collaborated with engineering and tested with users.",
    },
    {
      group: "Education",
      title: "B.A. Design",
      organization: "Example College",
      period: "2020",
      detail: "Interaction design and visual communication.",
    },
    {
      group: "Skills",
      title: "What I bring",
      organization: "",
      period: "",
      detail: "Accessible design · Prototyping · HTML and CSS · Research",
    },
    {
      group: "Projects",
      title: "Community guide",
      organization: "Independent project",
      period: "2025",
      detail: "A plain-language resource created with community feedback.",
    },
  ],
  links: [
    {
      group: "Contact",
      title: "Email Alex",
      description: "Say hello",
      url: "mailto:alex@example.com",
      icon: "@",
      explicit: false,
    },
    {
      group: "Selected work",
      title: "Portfolio",
      description: "A selection of recent projects",
      url: "https://example.com/",
      icon: "↗",
      explicit: false,
    },
  ],
};
let data;
try {
  data = readDraft(JSON.parse(localStorage.getItem(storageKey)));
} catch {}
if (!data) data = readDraft({ ...structuredClone(blank), settings: defaults });
const isAndroid = navigator.userAgent.endsWith(" FounderLinksStudioAndroid");
let billingState = {
  active: isAndroid,
  owned: false,
  state: isAndroid ? "checking" : "disabled",
  price: "",
  message: isAndroid ? "Checking Google Play purchase availability…" : "",
};
function packSelected() {
  return data.layout !== "free" || data.iconSet !== "custom";
}
function packLocked() {
  return (
    isAndroid && billingState.active && !billingState.owned && packSelected()
  );
}
function renderBilling() {
  $("#billing-panel").hidden = !isAndroid || !billingState.active;
  $("#pack-availability").textContent =
    isAndroid && billingState.active
      ? "Preview Professional Résumé, Creator Portfolio and Independent Business Card before buying the one-time Profile Pack. No subscription."
      : "These Profile Pack evaluation previews are free to try and export in this build. No purchase is enabled.";
  $("#billing-status").textContent = billingState.message;
  const busy = ["checking", "pending"].includes(billingState.state);
  $("#buy-pack").disabled = billingState.owned || busy || !billingState.price;
  $("#buy-pack").textContent = billingState.owned
    ? "Profile Pack owned"
    : billingState.price
      ? "Buy Profile Pack · " + billingState.price
      : "Play price unavailable";
  $("#restore-pack").disabled = billingState.state === "checking";
  $("#download").disabled = packLocked();
  $("#save-free").hidden = !packLocked();
}
function billingAction(action) {
  if (!isAndroid) return;
  if (window.prompt("founder-links-billing", action) !== "opened")
    announce(
      "Google Play billing is unavailable. Your free editor and backups still work.",
    );
}
window.receiveBillingState = (value) => {
  if (
    !isAndroid ||
    !value ||
    typeof value.active !== "boolean" ||
    typeof value.owned !== "boolean"
  )
    return;
  billingState = {
    active: value.active,
    owned: value.owned,
    state: String(value.state || "unavailable"),
    price: typeof value.price === "string" ? value.price : "",
    message: typeof value.message === "string" ? value.message : "",
  };
  renderBilling();
  update();
};
$("#buy-pack").onclick = () => billingAction("buy");
$("#restore-pack").onclick = () => billingAction("restore");
let previewTimer, previewObserver;
let restoredScroll = null;
try {
  const savedScroll = Number(sessionStorage.getItem("studio-scroll"));
  if (savedScroll > 0) restoredScroll = savedScroll;
} catch {}
function announce(message) {
  $("#message").textContent = message;
}
function update() {
  Object.assign(document.documentElement.dataset, {
    theme: data.settings.theme,
    size: data.settings.size,
    contrast: data.settings.contrast,
  });
  data.schemaVersion = 2;
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    announce("Storage is unavailable. Save a JSON backup to keep your work.");
  }
  $("#layout-note").textContent =
    data.layout === "free"
      ? "Essential is free, including HTML and JSON exports."
      : "Profile Pack evaluation preview. Save preview HTML to review this layout. No purchase or entitlement is available in this build.";
  if (isAndroid && billingState.active) {
    $("#layout-note").textContent = packSelected()
      ? billingState.owned
        ? "Profile Pack unlocked. The selected layout and icons will be exported."
        : "Profile Pack preview. Buy or restore the pack to export this selection, or save free Essential HTML. Your draft is preserved."
      : "Essential and your custom symbols are free, including HTML and JSON exports.";
  }
  $("#download").textContent = packLocked()
    ? "Profile Pack required for this export"
    : data.layout === "free"
      ? "Save HTML page"
      : billingState.active
        ? "Save Profile Pack HTML"
        : "Save preview HTML";
  renderBilling();
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    $("#preview").srcdoc = page(data);
  }, 150);
}
$("#preview").addEventListener("load", () => {
  const frame = $("#preview"),
    doc = frame.contentDocument;
  if (!doc) return;
  previewObserver?.disconnect();
  function size() {
    frame.style.height =
      Math.ceil(doc.body.getBoundingClientRect().height) + "px";
  }
  // The same standalone document is displayed here; only editor-side events stop navigation.
  doc.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      e.preventDefault();
      announce(
        "Preview links are read-only. Open your saved HTML to follow links.",
      );
    }
  });
  previewObserver = new ResizeObserver(size);
  previewObserver.observe(doc.body);
  size();
  if (restoredScroll !== null) {
    const y = restoredScroll;
    restoredScroll = null;
    requestAnimationFrame(() => window.scrollTo(0, y));
  }
});
function controls(index, length, kind) {
  return [
    ["up", "Move up", index === 0],
    ["down", "Move down", index === length - 1],
    ["remove", "Remove", false],
  ]
    .map(
      ([action, label, off]) =>
        '<button type="button" data-action="' +
        action +
        '" aria-label="' +
        label +
        " " +
        kind +
        " " +
        (index + 1) +
        '" aria-disabled="' +
        off +
        '">' +
        label +
        "</button>",
    )
    .join("");
}
function renderList(kind) {
  const entries = kind === "entries",
    list = data[kind],
    fields = entries ? entryFields : linkFields,
    singular = entries ? "résumé item" : "link";
  $("#" + kind).innerHTML = list
    .map((item, index) => {
      const inputs = Object.entries(fields)
        .map(
          ([key, label]) =>
            "<label>" +
            label +
            (key === "detail" || key === "description"
              ? '<textarea rows="3" maxlength="' +
                (entries ? 4000 : 2000) +
                '" data-field="' +
                key +
                '">' +
                escape(item[key]) +
                "</textarea>"
              : '<input maxlength="' +
                (key === "url" ? 2000 : 300) +
                '" data-field="' +
                key +
                '" value="' +
                escape(item[key]) +
                '"' +
                (key === "url" ? ' inputmode="url" spellcheck="false"' : "") +
                ">") +
            "</label>",
        )
        .join("");
      const extra = entries
        ? ""
        : '<label>Custom icon or symbol<input maxlength="16" data-field="icon" value="' +
          escape(item.icon || "") +
          '"></label><label class="choice"><input type="checkbox" data-field="explicit"' +
          (item.explicit ? " checked" : "") +
          "> Mark as explicit</label>";
      return (
        '<fieldset data-kind="' +
        kind +
        '" data-index="' +
        index +
        '"><legend>' +
        (entries ? "Résumé item " : "Link ") +
        (index + 1) +
        '</legend><div class="fields">' +
        inputs +
        extra +
        '</div><div class="link-controls">' +
        controls(index, list.length, singular) +
        "</div></fieldset>"
      );
    })
    .join("");
}
function renderBrands() {
  $("#brand").innerHTML =
    '<option value="">Choose a brand preset</option>' +
    data.brands
      .map(
        (b, i) => '<option value="' + i + '">' + escape(b.name) + "</option>",
      )
      .join("");
}
function render() {
  for (const key of profileFields) form.elements[key].value = data[key];
  $("#theme").value = data.settings.theme;
  $("#text-size").value = data.settings.size;
  $("#contrast").checked = data.settings.contrast;
  $("#hide-explicit").checked = data.settings.hideExplicit;
  $("#accent").value = data.accent;
  $("#layout").value = data.layout;
  $("#icon-set").value = data.iconSet;
  renderList("links");
  renderList("entries");
  renderBrands();
  update();
}
form.addEventListener("submit", (e) => e.preventDefault());
form.addEventListener("input", ({ target }) => {
  if (target.dataset.field) {
    const fs = target.closest("fieldset");
    data[fs.dataset.kind][Number(fs.dataset.index)][target.dataset.field] =
      target.type === "checkbox" ? target.checked : target.value;
  } else if (profileFields.includes(target.name))
    data[target.name] = target.value;
  update();
});
for (const kind of ["entries", "links"])
  $("#" + kind).addEventListener("click", ({ target }) => {
    const button = target.closest("button[data-action]");
    if (!button || button.getAttribute("aria-disabled") === "true") return;
    const index = Number(button.closest("fieldset").dataset.index),
      action = button.dataset.action,
      list = data[kind];
    const [item] = list.splice(index, 1),
      next = action === "up" ? index - 1 : index + 1;
    if (action !== "remove") list.splice(next, 0, item);
    renderList(kind);
    update();
    if (action === "remove") {
      (
        $(
          "#" +
            kind +
            ' [data-index="' +
            Math.min(index, list.length - 1) +
            '"] input',
        ) || $(kind === "links" ? "#add" : "#add-entry")
      ).focus();
      announce("Item removed.");
    } else {
      $(
        "#" +
          kind +
          ' [data-index="' +
          next +
          '"] [data-action="' +
          action +
          '"]',
      ).focus();
      announce(
        "Item moved to position " +
          (next + 1) +
          ". Items with the same section appear together on your page.",
      );
    }
  });
function add(kind, item) {
  if (data[kind].length >= 100) {
    announce("You can add up to 100 " + kind + ".");
    return;
  }
  data[kind].push(item);
  renderList(kind);
  update();
  $(
    "#" +
      kind +
      ' [data-index="' +
      (data[kind].length - 1) +
      '"] [data-field="title"]',
  ).focus();
  announce("Item added.");
}
$("#add").onclick = () =>
  add("links", {
    group: "",
    title: "",
    description: "",
    url: "",
    icon: "",
    explicit: false,
  });
$("#add-entry").onclick = () =>
  add("entries", {
    group: $("#entry-type").value,
    title: "",
    organization: "",
    period: "",
    detail: "",
  });
for (const name of platforms.keys()) $("#platform").add(new Option(name, name));
$("#add-preset").onclick = () => {
  const name = $("#platform").value;
  if (!platforms.has(name)) {
    $("#platform").focus();
    announce("Choose a platform preset.");
    return;
  }
  const [group, icon] = platforms.get(name);
  add("links", {
    group,
    title: name,
    description: "",
    url: "",
    icon,
    explicit: false,
  });
};
const settingsPanel = $("#settings"),
  settingsTrigger = $("#show-settings");
function showSettings(open) {
  settingsPanel.hidden = !open;
  settingsTrigger.setAttribute("aria-expanded", String(open));
  (open ? $("#theme") : settingsTrigger).focus();
}
settingsTrigger.onclick = () => showSettings(settingsPanel.hidden);
$("#close-settings").onclick = () => showSettings(false);
settingsPanel.addEventListener("keydown", (e) => {
  if (e.key === "Escape") showSettings(false);
});
settingsPanel.addEventListener("input", () => {
  data.settings = preferences({
    theme: $("#theme").value,
    size: $("#text-size").value,
    contrast: $("#contrast").checked,
    hideExplicit: $("#hide-explicit").checked,
  });
  update();
});
for (const [id, key] of [
  ["layout", "layout"],
  ["icon-set", "iconSet"],
  ["accent", "accent"],
])
  $("#" + id).addEventListener("input", () => {
    data[key] = $("#" + id).value;
    update();
  });
$("#save-brand").onclick = () => {
  const name = $("#brand-name").value.trim();
  if (!name) {
    $("#brand-name").focus();
    announce("Name this brand preset first.");
    return;
  }
  const existing = data.brands.findIndex((b) => b.name === name);
  if (existing < 0 && data.brands.length >= 12) {
    announce("Keep up to 12 brand presets. Remove one first.");
    return;
  }
  const brand = { name, accent: data.accent, iconSet: data.iconSet };
  if (existing < 0) data.brands.push(brand);
  else data.brands[existing] = brand;
  renderBrands();
  update();
  $("#brand").value = String(existing < 0 ? data.brands.length - 1 : existing);
  announce("Brand preset saved.");
};
$("#apply-brand").onclick = () => {
  const b = data.brands[$("#brand").value];
  if (!b) {
    announce("Choose a saved brand preset.");
    return;
  }
  data.accent = b.accent;
  data.iconSet = b.iconSet;
  $("#accent").value = b.accent;
  $("#icon-set").value = b.iconSet;
  update();
  announce("Brand preset applied.");
};
$("#remove-brand").onclick = () => {
  const i = $("#brand").value;
  if (i === "") {
    announce("Choose a saved brand preset.");
    return;
  }
  data.brands.splice(Number(i), 1);
  renderBrands();
  update();
  $("#brand").focus();
  announce("Brand preset removed.");
};
function replaceDraft(template, prompt, message) {
  if (!confirm(prompt)) return;
  data = readDraft({
    ...structuredClone(template),
    accent: data.accent,
    settings: data.settings,
    brands: data.brands,
  });
  render();
  form.elements.name.focus();
  announce(message);
}
$("#example").onclick = () =>
  replaceDraft(
    demo,
    "Replace your draft with the example? Save a JSON backup first if you want to keep it.",
    "Example loaded.",
  );
$("#clear").onclick = () =>
  replaceDraft(
    blank,
    "Clear your current résumé and links? Save a JSON backup first if you want to keep it.",
    "Blank draft ready.",
  );
function download(content, name, type, requiresPack = false) {
  if (navigator.userAgent.endsWith(" FounderLinksStudioAndroid"))
    return (
      window.prompt(
        "founder-links-save",
        JSON.stringify({
          content,
          name,
          type: type.split(";")[0],
          requiresPack,
        }),
      ) === "opened"
    );
  const url = URL.createObjectURL(new Blob([content], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
$("#download").onclick = () => {
  if (packLocked()) {
    announce(
      "This selection is a Profile Pack preview. Use the free Essential export, or buy/restore the pack.",
    );
    return;
  }
  const started = download(
    page(data),
    "my-links.html",
    "text/html;charset=utf-8",
    packSelected(),
  );
  announce(
    started
      ? "HTML ready to save. This saves a file; it does not publish a public page. Invalid URLs" +
          (data.settings.hideExplicit ? " and links marked explicit" : "") +
          " are excluded."
      : "Could not open the save dialog.",
  );
};
$("#save-free").onclick = () => {
  const freeDraft = { ...data, layout: "free", iconSet: "custom" };
  announce(
    download(page(freeDraft), "my-links.html", "text/html;charset=utf-8")
      ? "Free Essential HTML ready to save, using your preserved custom symbols. Your selected preview and draft have not changed."
      : "Could not open the save dialog.",
  );
};
$("#save-data").onclick = () =>
  announce(
    download(
      JSON.stringify(data, null, 2),
      "founder-links-data.json",
      "application/json",
    )
      ? "JSON backup ready to save. It includes all links, including explicit labels."
      : "Could not open the save dialog.",
  );
$("#import").onchange = async ({ target }) => {
  const file = target.files[0];
  if (!file) return;
  try {
    if (file.size > 2000000) throw Error();
    const imported = readDraft(JSON.parse(await file.text()));
    if (!imported) throw Error();
    if (!confirm("Replace your current draft with this backup?")) return;
    data = imported;
    render();
    form.elements.name.focus();
    announce("Backup imported.");
  } catch {
    announce(
      "Could not import this file. Choose a valid Founder Links JSON backup (up to 2 MB).",
    );
  } finally {
    target.value = "";
  }
};
$("#show-preview").onclick = () => {
  $("#preview-title").focus();
  $("#preview-title").scrollIntoView({ block: "start" });
};
// One document scroll surface. Hide the phone action while editing so it cannot cover the keyboard.
function keyboardState() {
  document.body.classList.toggle(
    "typing",
    document.activeElement?.matches("input,textarea,select") || false,
  );
}
document.addEventListener("focusin", keyboardState);
document.addEventListener("focusout", () => setTimeout(keyboardState, 0));
let scrollTimer;
window.addEventListener(
  "scroll",
  () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      try {
        sessionStorage.setItem("studio-scroll", String(window.scrollY));
      } catch {}
    }, 120);
  },
  { passive: true },
);
window.addEventListener("pagehide", () => {
  try {
    sessionStorage.setItem("studio-scroll", String(window.scrollY));
  } catch {}
});
render();
// Native incoming shares are staged for explicit confirmation, never silently merged.
window.offerSharedURL = (value) => {
  if (!/^https?:/i.test(value) || !safeURL(value)) return;
  $("#shared-url").textContent = value;
  $("#incoming-share").hidden = false;
  $("#accept-share").focus();
  announce("A shared URL is ready. Add it to your draft or dismiss it.");
};
$("#accept-share").onclick = () => {
  add("links", {
    group: "Links",
    title: "Shared link",
    description: "",
    url: $("#shared-url").textContent,
    icon: "↗",
    explicit: false,
  });
  $("#incoming-share").hidden = true;
};
$("#dismiss-share").onclick = () => {
  $("#incoming-share").hidden = true;
  $("#add").focus();
};

if (isAndroid) billingAction("status");

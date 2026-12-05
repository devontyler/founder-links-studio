'use strict';

const storageKey = 'founder-links-studio-v1';
const defaults = { theme: 'system', size: 'standard', contrast: false, hideExplicit: true };
const blank = { eyebrow: '', name: '', headline: '', about: '', accent: '#d8bd80', links: [] };
const demo = {
  ...blank,
  eyebrow: 'INDEPENDENT CREATOR',
  name: 'Alex Morgan',
  headline: 'Builder and designer',
  links: [
    { group: 'Work with me', title: 'Start a project', description: 'Tell me what you have in mind.', url: 'https://example.com/contact' },
    { group: 'Find me online', title: 'Portfolio', description: 'Explore recent projects.', url: 'https://example.com/' },
  ],
};
const profileFields = ['eyebrow', 'name', 'headline', 'about'];
const platforms = new Map([
  ['Website', ['Portfolio', '↗']], ['Résumé / CV', ['Experience', 'CV']],
  ['Selected project', ['Projects', '◆']], ['LinkedIn', ['Professional', 'in']],
  ['GitHub', ['Projects', 'GH']], ['GitLab', ['Projects', 'GL']],
  ['CodePen', ['Projects', 'CP']], ['Stack Overflow', ['Professional', 'SO']],
  ['Behance', ['Portfolio', 'Bē']], ['Dribbble', ['Portfolio', 'Dr']],
  ['Figma', ['Portfolio', 'Fi']], ['Substack', ['Writing', 'S']],
  ['Medium', ['Writing', 'M']], ['YouTube', ['Video', '▶']],
  ['TikTok', ['Video', '♪']], ['Twitch', ['Video', 'Tw']],
  ['Vimeo', ['Video', 'V']], ['Instagram', ['Social', '◎']],
  ['Facebook', ['Social', 'f']], ['Threads', ['Social', '@']],
  ['Bluesky', ['Social', 'BS']], ['Mastodon', ['Social', 'M']],
  ['X', ['Social', 'X']], ['Discord', ['Community', 'DC']],
  ['WhatsApp', ['Contact', 'WA']], ['Telegram', ['Contact', 'TG']],
  ['Email', ['Contact', '✉']], ['Spotify', ['Music', '♫']],
  ['Apple Music', ['Music', '♪']], ['Bandcamp', ['Music', 'BC']],
  ['SoundCloud', ['Music', 'SC']], ['LANDR', ['Music', 'L']],
]);
const linkFields = { group: 'Section', title: 'Title', description: 'Description', url: 'Link URL' };
const $ = (selector) => document.querySelector(selector);
const form = $('#editor');

function preferences(value) {
  return {
    theme: ['system', 'light', 'dark'].includes(value?.theme) ? value.theme : defaults.theme,
    size: ['standard', 'large', 'xl'].includes(value?.size) ? value.size : defaults.size,
    contrast: value?.contrast === true,
    hideExplicit: value?.hideExplicit !== false,
  };
}

function readDraft(value) {
  if (!value || !/^#[0-9a-f]{6}$/i.test(value.accent)
      || !profileFields.filter((key) => key !== 'about').every((key) => typeof value[key] === 'string' && value[key].length <= 300)
      || !Array.isArray(value.links) || value.links.length > 100) return null;
  if (!value.links.every((link) => link && Object.keys(linkFields).every(
    (key) => typeof link[key] === 'string' && link[key].length <= 2000,
  ))) return null;
  return {
    eyebrow: value.eyebrow, name: value.name, headline: value.headline, accent: value.accent,
    about: typeof value.about === 'string' ? value.about.slice(0, 300) : '',
    links: value.links.map(({ group, title, description, url, icon, explicit }) => ({
      group, title, description, url, icon: typeof icon === 'string' ? icon.slice(0, 16) : '', explicit: explicit === true,
    })),
    settings: preferences(value.settings),
  };
}

function restore() {
  try {
    const saved = readDraft(JSON.parse(localStorage.getItem(storageKey)));
    if (saved) return saved;
  } catch {
    // Browser storage is optional. Download and export remain available.
  }
  return { ...structuredClone(blank), settings: { ...defaults } };
}

let data = restore();
const escape = (value) => value.replace(/[&<>"']/g, (char) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));

function safeURL(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrastRatio(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function readableAccent(accent, backgrounds, fallback) {
  return backgrounds.every((background) => contrastRatio(accent, background) >= 4.5)
    ? accent : fallback;
}

function page(draft, preview = false) {
  const { accent, settings } = draft;
  const lightAccent = readableAccent(accent, ['#fcfaf5', '#f2eee6'], '#184e85');
  const darkAccent = readableAccent(accent, ['#101217', '#1d222a'], '#a9d3ff');
  const groups = new Map();
  for (const link of draft.links) {
    if (settings.hideExplicit && link.explicit) continue;
    const name = link.group.trim() || 'Links';
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(link);
  }
  const sections = [...groups].map(([group, links]) => {
    const cards = links.map((link) => {
      const url = safeURL(link.url);
      const icon = link.icon?.trim() ? '<span class="symbol" aria-hidden="true">' + escape(link.icon.trim()) + '</span>' : '';
      const content = icon + '<strong>' + escape(link.title.trim() || 'Untitled link') + '</strong>'
        + (link.description ? '<small>' + escape(link.description) + '</small>' : '')
        + (!url && preview ? '<small>Add a valid link URL</small>' : '');
      if (preview) return '<div class="card">' + content + '</div>';
      return url ? '<a class="card" href="' + escape(url) + '">' + content + '</a>' : '';
    }).join('');
    return cards ? '<section><h2>' + escape(group) + '</h2><div class="cards">' + cards + '</div></section>' : '';
  }).join('');
  const title = escape(draft.name.trim() || 'My links');
  const dark = '--bg:#101217;--card:#1d222a;--ink:#f6f3ed;--muted:#c1c6cf;--line:#8d95a3;--accent:' + darkAccent;
  return `<!doctype html>
<html lang="en" data-theme="${settings.theme}" data-size="${settings.size}" data-contrast="${settings.contrast}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
:root{color-scheme:light dark;--bg:#fcfaf5;--card:#f2eee6;--ink:#171a21;--muted:#454b56;--line:#777e8b;--accent:${lightAccent}}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){${dark}}}
:root[data-theme=light]{color-scheme:light}
:root[data-theme=dark]{color-scheme:dark;${dark}}
:root[data-contrast=true]{--muted:var(--ink);--line:var(--ink)}
:root[data-size=large]{font-size:112.5%}:root[data-size=xl]{font-size:125%}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,sans-serif;line-height:1.5;overflow-wrap:anywhere}
main{max-width:53rem;margin:auto;padding:clamp(1rem,5vw,3rem)}
header{border-block:4px solid var(--accent);border-block-end:1px solid var(--line);padding:1.5rem 0}
.label{color:var(--accent);font-weight:700}
h1,h2{font-family:Georgia,serif;line-height:1.2}
h1{font-size:clamp(2rem,8vw,4rem);margin:.4rem 0}
p,small{color:var(--muted)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:.75rem}
.card{display:block;min-height:44px;padding:.85rem;border:1px solid var(--line);border-radius:.65rem;background:var(--card);color:var(--ink)}
a.card strong{color:var(--accent);text-decoration:underline}
.symbol{display:inline-block;margin-inline-end:.55em;font-weight:700;color:var(--accent)}
.about{white-space:pre-line}
a:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
small{display:block;margin-top:.25rem}
</style></head><body><main><header>${draft.eyebrow ? '<p class="label">' + escape(draft.eyebrow) + '</p>' : ''}
<h1>${title}</h1>${draft.headline ? '<p>' + escape(draft.headline) + '</p>' : ''}</header>${draft.about ? '<p class="about">' + escape(draft.about) + '</p>' : ''}${sections}</main></body></html>`;
}

function announce(message) {
  $('#message').textContent = message;
}

function update() {
  const { theme, size, contrast } = data.settings;
  Object.assign(document.documentElement.dataset, { theme, size, contrast });
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    announce('Browser storage is unavailable. Export your data to keep a copy.');
  }
  $('#preview').srcdoc = page(data, true);
}

function renderLinks() {
  $('#add').setAttribute('aria-disabled', String(data.links.length >= 100));
  $('#links').innerHTML = data.links.map((link, index) => {
    const fields = Object.entries(linkFields).map(([key, label]) =>
      '<label>' + label + '<input maxlength="' + (key === 'url' ? 2000 : 300) + '" data-field="'
      + key + '" value="' + escape(link[key]) + '"></label>').join('');
    const icon = '<label>Icon or symbol<input maxlength="16" data-field="icon" value="' + escape(link.icon || '') + '"></label>';
    const explicit = '<label class="choice"><input type="checkbox" data-field="explicit"' + (link.explicit ? ' checked' : '') + '> Mark as explicit</label>';
    const controls = [['up', 'Move up', index === 0], ['down', 'Move down', index === data.links.length - 1], ['remove', 'Remove', false]]
      .map(([action, label, unavailable]) => '<button type="button" data-action="' + action
        + '" aria-label="' + label + ' link ' + (index + 1) + '" aria-disabled="' + unavailable + '">' + label + '</button>').join('');
    return '<fieldset data-index="' + index + '"><legend>Link ' + (index + 1)
      + '</legend><div class="fields">' + fields + icon + explicit + '</div><div class="link-controls">' + controls + '</div></fieldset>';
  }).join('');
}

function render() {
  for (const field of profileFields) form.elements[field].value = data[field];
  $('#theme').value = data.settings.theme;
  $('#text-size').value = data.settings.size;
  $('#contrast').checked = data.settings.contrast;
  $('#hide-explicit').checked = data.settings.hideExplicit;
  $('#accent').value = data.accent;
  renderLinks();
  update();
}

form.addEventListener('submit', (event) => event.preventDefault());
form.addEventListener('input', ({ target }) => {
  if (target.dataset.field) {
    data.links[Number(target.closest('fieldset').dataset.index)][target.dataset.field] = target.type === 'checkbox' ? target.checked : target.value;
  } else if (profileFields.includes(target.name)) {
    data[target.name] = target.value;
  }
  update();
});

$('#links').addEventListener('click', ({ target }) => {
  const button = target.closest('button[data-action]');
  if (!button || button.getAttribute('aria-disabled') === 'true') return;
  const index = Number(button.closest('fieldset').dataset.index);
  const action = button.dataset.action;
  const [link] = data.links.splice(index, 1);
  const next = action === 'up' ? index - 1 : index + 1;
  if (action !== 'remove') data.links.splice(next, 0, link);
  renderLinks();
  update();
  if (action === 'remove') {
    ($('[data-index="' + Math.min(index, data.links.length - 1) + '"] input') || $('#add')).focus();
    announce('Link removed.');
  } else {
    $('[data-index="' + next + '"] [data-action="' + action + '"]').focus();
    announce('Link moved to position ' + (next + 1) + '.');
  }
});

function addLink(title = '', group = '', icon = '') {
  if (data.links.length >= 100) {
    announce('You can add up to 100 links.');
    return;
  }
  data.links.push({ group, title, description: '', url: '', icon, explicit: false });
  renderLinks();
  update();
  $('[data-index="' + (data.links.length - 1) + '"] [data-field="title"]').focus();
  announce('Link added.');
}

$('#add').addEventListener('click', () => addLink());
const platformSelect = $('#platform');
for (const name of platforms.keys()) platformSelect.add(new Option(name, name));
$('#add-preset').addEventListener('click', () => {
  const name = platformSelect.value;
  if (!platforms.has(name)) {
    platformSelect.focus();
    announce('Choose a platform or résumé preset.');
    return;
  }
  const [group, icon] = platforms.get(name);
  addLink(name, group, icon);
});

const settingsPanel = $('#settings');
const settingsTrigger = $('#show-settings');
function showSettings(open) {
  settingsPanel.hidden = !open;
  settingsTrigger.setAttribute('aria-expanded', String(open));
  (open ? $('#theme') : settingsTrigger).focus();
}
settingsTrigger.onclick = () => showSettings(settingsPanel.hidden);
$('#close-settings').onclick = () => showSettings(false);
settingsPanel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') showSettings(false);
});
settingsPanel.addEventListener('input', () => {
  data.settings = preferences({
    theme: $('#theme').value, size: $('#text-size').value, contrast: $('#contrast').checked,
    hideExplicit: $('#hide-explicit').checked,
  });
  data.accent = $('#accent').value;
  update();
});

function replaceDraft(template, prompt, message) {
  if (!confirm(prompt)) return;
  data = { ...structuredClone(template), accent: data.accent, settings: data.settings };
  render();
  form.elements.name.focus();
  announce(message);
}

$('#example').onclick = () => replaceDraft(demo, 'Replace your draft with the example?', 'Example loaded.');
$('#clear').onclick = () => replaceDraft(blank, 'Clear your current page and links?', 'Blank draft ready.');

function download(content, name, type) {
  if (navigator.userAgent.endsWith(' FounderLinksStudioAndroid')) {
    return window.prompt('founder-links-save', JSON.stringify({
      content, name, type: type.split(';')[0],
    })) === 'opened';
  }
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

$('#download').onclick = () => {
  const started = download(page(data), 'my-links.html', 'text/html;charset=utf-8');
  const omitted = data.links.filter((link) => !safeURL(link.url)).length;
  const hidden = data.settings.hideExplicit ? data.links.filter((link) => link.explicit).length : 0;
  if (!started) {
    announce('Could not open the save dialog.');
    return;
  }
  announce('Page ready to save.' + (omitted ? ' Invalid or empty URLs were excluded.' : '')
    + (hidden ? ' Links marked explicit were excluded.' : ''));
};
$('#save-data').onclick = () => {
  const started = download(JSON.stringify(data, null, 2), 'founder-links-data.json', 'application/json');
  announce(started ? 'Data ready to save.' : 'Could not open the save dialog.');
};
$('#import').onchange = async ({ target }) => {
  const file = target.files[0];
  if (!file) return;
  try {
    if (file.size > 1000000) throw new Error('File exceeds size limit');
    const imported = readDraft(JSON.parse(await file.text()));
    if (!imported) throw new Error('Invalid data');
    data = imported;
    render();
    announce('Your data was imported.');
  } catch {
    announce('Could not import this file. Choose a valid Founder Links data export.');
  } finally {
    target.value = '';
  }
};
render();

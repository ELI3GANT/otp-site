'use strict';

const origin = 'https://www.onlytrueperspective.tech';
// Public fallback articles only. Never query drafts, reflect a slug, or fetch remote artwork here.
const posts = Object.freeze({
  'spooky-luh-ooky': {
    title: 'Deconstruction: Spooky (Luh Ooky)',
    summary: 'A look at the low-key lighting, beat-synced edits, and cinematic color behind the Spooky (Luh Ooky) visual direction.',
    image: '/assets/otp-social-preview.png',
    imageAlt: 'OnlyTruePerspective editorial artwork'
  },
  'whats-elegant-about-eli3gant': {
    title: 'The Architecture of ELI3GANT',
    summary: 'How ELI3GANT connects creative direction, brand identity, and web infrastructure into one independent practice.',
    image: '/assets/seo/eli3gant-founder.webp',
    imageAlt: 'ELI3GANT, founder and creative director of OnlyTruePerspective'
  },
  '24h-tech-repair-fixline-playbook': {
    title: '24h FIXLINE: Emergency Tech Diagnostics & Repair Playbook',
    summary: 'How OTP diagnoses broken websites, portals, and automations and scopes the repairs.',
    image: '/assets/fixline-product-preview.png',
    imageAlt: 'OTP FIXLINE website diagnostics page'
  },
  'next-gen-web-portals-for-creators': {
    title: 'High-Converting Client Portals: Elevating Creator Commerce',
    summary: 'A look at milestone dashboards, payment links, and client portals designed for independent creators.',
    image: '/assets/demos/otp-os-desktop.webp',
    imageAlt: 'OnlyTruePerspective client system on desktop'
  }
});

const escapes = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
const escapeHtml = text => text.replace(/[&<>"']/g, c => escapes[c]);
function renderJournalMetadata(template, slug) {
  if (typeof slug !== 'string' || !Object.hasOwn(posts, slug)) return template;
  const {title, summary, image, imageAlt} = posts[slug];
  const url = origin + '/insight.html?slug=' + encodeURIComponent(slug);
  const fullTitle = title + ' | OnlyTruePerspective';
  const tags = {
    'name="description"': summary,
    'property="og:title"': fullTitle,
    'property="og:description"': summary,
    'property="og:url"': url,
    'property="og:image"': origin + image,
    'name="twitter:title"': title,
    'name="twitter:description"': summary,
    'name="twitter:image"': origin + image
  };
  return template.replace(/<head>[\s\S]*?<\/head>/, head => {
    let updated = head.replace(/<title>[^<]*<\/title>/, () => '<title>' + escapeHtml(fullTitle) + '</title>')
      .replace(/<link rel="canonical" href="[^"]*" \/>/, () => '<link rel="canonical" href="' + escapeHtml(url) + '" />');
    for (const [attribute, value] of Object.entries(tags)) {
      const matcher = new RegExp('<meta ' + attribute + ' content="[^"]*" />');
      updated = updated.replace(matcher, () => '<meta ' + attribute + ' content="' + escapeHtml(value) + '" />');
    }
    return updated.replace('</head>', '  <meta property="og:image:alt" content="' + escapeHtml(imageAlt) + '" />\n</head>');
  });
}
module.exports = { renderJournalMetadata };

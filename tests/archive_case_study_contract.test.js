const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const library = require('../otp-projects.js');

console.log('OTP ARCHIVE CASE-STUDY CONTRACT...');

const archive = read('archive.html');
const archiveClient = read('archive.js');
const archiveStyles = read('archive.css');
const notFound = read('404.html');
const sitemap = read('sitemap.xml');
const server = read('server.js');
const projects = library.getProjects();

assert.ok(Array.isArray(projects) && projects.length >= 3, 'archive exposes an initial multi-project collection');
assert.deepStrictEqual(
  library.getStatuses(),
  ['Live', 'Released', 'In Progress', 'Archived', 'Internal', 'Private Beta', 'Coming Soon'],
  'archive statuses remain standardized'
);

const requiredCategories = [
  'Architecture',
  'Music',
  'Events',
  'Branding',
  'Creative Direction',
  'AI',
  'Software',
  'Internal Systems',
  'Marketing',
  'Content Production',
  'Product Design',
  'Web Development',
  'Client Work',
  'Experimental',
  'Business Diagnostic'
];
requiredCategories.forEach((category) => {
  assert.ok(library.getCategories().includes(category), `standard category is available: ${category}`);
});

projects.forEach((project) => {
  [
    'id',
    'title',
    'shortDescription',
    'status',
    'projectUrl',
    'bookingUrl',
    'bookingCtaLabel',
    'heroImage'
  ].forEach((field) => assert.ok(project[field], `${project.id} supplies ${field}`));
  if (project.id !== 'floivation') assert.ok(project.launchDate, `${project.id} supplies launchDate`);
  ['categories', 'disciplines', 'services', 'technology', 'tags', 'collections'].forEach((field) => {
    assert.ok(Array.isArray(project[field]) && project[field].length > 0, `${project.id} supplies ${field}`);
  });
  assert.ok(project.heroImage.src && project.heroImage.alt, `${project.id} hero image is accessible`);
  assert.ok(library.getStatuses().includes(project.status), `${project.id} uses a supported status`);
});

const protocol = projects.find((project) => project.id === 'protocol');
const songWars = projects.find((project) => project.id === 'song-wars');
const hyh = projects.find((project) => project.id === 'hyh-architecture-design');
const floorops = projects.find((project) => project.id === 'floorops');
const floivation = projects.find((project) => project.id === 'floivation');
assert.ok(floorops, 'FloorOps project record stays available');
assert.ok(floivation && floivation.status === 'Live', 'FLOIVATION is live client work with ongoing updates');
assert.strictEqual(floivation.caseStudyUrl, '/projects/floivation', 'FLOIVATION archive card opens the public case study');
assert.ok(archive.includes('data-project-id="floivation"') && archive.includes('href="/projects/floivation"'), 'static Archive includes a no-JavaScript FLOIVATION case-study card');
const staticOrder = [...archive.matchAll(/<article class="archive-case-study-card[^>]*" data-project-id="([^"]+)"/g)].map((match) => match[1]);
assert.deepStrictEqual(staticOrder, ['floivation', 'hyh-architecture-design', 'weatheros', 'otp-os', 'otp-fixline', 'protocol', 'song-wars'], 'static Archive starts with the newest FLOIVATION client work');
assert.ok(archive.includes('class="archive-case-study-card is-featured" data-project-id="floivation"'), 'FLOIVATION leads the archive as the featured newest project');
assert.ok(archive.includes('class="archive-project-newest">Newest</span>'), 'FLOIVATION is clearly marked newest');
assert.ok(archiveClient.includes("const order = ['floivation', 'hyh-architecture-design'"), 'client renderer uses the same newest-first order');
const archiveJsonLd = JSON.parse(archive.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const archiveList = archiveJsonLd['@graph'].find((entry) => entry['@type'] === 'ItemList');
assert.deepStrictEqual(archiveList.itemListElement.slice(0, 2).map((item) => item.name), ['FLOIVATION', 'HYH Architecture & Design'], 'structured project list follows the same newest-first order');
assert.ok(archiveClient.includes("floivation: 'A live site"), 'client-side Archive keeps the FLOIVATION description');
assert.strictEqual(floorops.heroImage.src, '/images/warehouse/handheld-barcode-scanning.jpg', 'FloorOps uses a warehouse scanner photo rather than the parent-company logo');
assert.strictEqual(floorops.heroFit, 'cover', 'FloorOps photograph fills the Archive thumbnail');
assert.ok(!archive.includes('archive-floorops-mini-panel'), 'static Archive does not render unlisted FloorOps');
assert.ok(archiveClient.includes('archive-floorops-mini-panel'), 'client-side renderer preserves the new FloorOps product interface');
assert.ok(archiveStyles.includes('.archive-floorops-scene {'), 'Archive provides responsive styling for the bespoke FloorOps cover');


assert.ok(protocol && protocol.featured, 'PROTOCOL remains as Archive proof of past work');
assert.strictEqual(protocol.projectUrl, '/protocol', 'PROTOCOL direct project route remains intact outside the Archive');
assert.strictEqual(protocol.bookingUrl, '/bookings?source=archive-protocol&service=artist-campaign', 'PROTOCOL routes conversion CTA to artist campaign intake');
assert.ok(protocol.disciplines.includes('Music Rollout'), 'PROTOCOL exposes rollout discipline');
assert.ok(protocol.disciplines.includes('Brand Identity'), 'PROTOCOL exposes identity discipline');
assert.strictEqual(protocol.status, 'Released');

assert.ok(songWars && songWars.featured, 'Song Wars is a featured Archive case study');
assert.strictEqual(songWars.projectUrl, '/songwars', 'Song Wars links to its live project');
assert.strictEqual(songWars.bookingUrl, '/bookings?source=archive-songwars&service=event-community-rollout', 'Song Wars routes conversion CTA to event rollout intake');
assert.ok(songWars.disciplines.includes('Live Event'), 'Song Wars exposes event discipline');
assert.ok(songWars.disciplines.includes('Community'), 'Song Wars exposes community discipline');
assert.strictEqual(songWars.status, 'Released');
assert.ok(songWars.shortDescription.includes('KawaiiBoyDamani'), 'winner is credited in the Archive project data');
assert.ok(archive.includes('href="/songwars#winner"'), 'static Archive spotlights the winner on the event page');

assert.ok(hyh && hyh.beforeAfter, 'HYH keeps its existing before-and-after case-study media');
assert.strictEqual(hyh.bookingUrl, '/bookings?source=archive-hyh&service=website-business-fix', 'HYH routes conversion CTA to website/business fix intake');
assert.strictEqual(hyh.heroFit, 'contain', 'HYH Archive card contains the project screenshot instead of cropping it');
assert.strictEqual(hyh.beforeAfter.before.width, 1600, 'HYH previous-state image declares its width');
assert.strictEqual(hyh.beforeAfter.before.height, 816, 'HYH previous-state image declares its height');
assert.strictEqual(hyh.beforeAfter.after.width, 1600, 'HYH rebuild image declares its width');
assert.strictEqual(hyh.beforeAfter.after.height, 869, 'HYH rebuild image declares its height');
assert.deepStrictEqual(
  library.getFeaturedProjects().map((project) => project.id),
  ['hyh-architecture-design'],
  'homepage featured work remains intentionally unchanged'
);

assert.ok(archive.includes('data-archive-projects'), 'archive mounts the dedicated project renderer');
assert.ok(archive.includes('data-archive-search'), 'archive exposes project search');
assert.ok(archive.includes('data-archive-category'), 'archive exposes category filtering');
assert.ok(archive.includes('data-archive-status'), 'archive exposes status filtering');
assert.ok(archive.includes('data-archive-year'), 'archive exposes year filtering');
assert.ok(archive.includes('data-archive-technology'), 'archive exposes technology filtering');
assert.ok(archive.includes('data-archive-timeline'), 'archive exposes the OTP timeline');
assert.ok(archive.includes('Featured Projects') && archive.includes('Internal Products'), 'archive exposes collection discovery');
assert.ok(archive.includes('data-video-feed="archive"'), 'existing visual vault remains available');
assert.ok(archive.includes('data-video-sync="curated"'), 'archive renders its curated video set without a launch-blocking sync');
assert.ok(archive.includes('archive.css?v=') && archive.includes('archive.js?v='), 'archive loads scoped production assets');
assert.ok(!/gsap|ScrollTrigger|supabase-js|kursor|dompurify|stars-v2/i.test(archive), 'archive avoids unrelated animation and application dependencies');
assert.ok(archive.includes('"@type": "CollectionPage"'), 'archive includes CollectionPage schema');
assert.ok(archive.includes('"@type": "ItemList"'), 'archive includes project ItemList schema');
assert.ok(archive.includes('https://www.onlytrueperspective.tech/protocol'), 'schema references PROTOCOL');
assert.ok(archive.includes('https://www.onlytrueperspective.tech/songwars'), 'schema references Song Wars');
assert.ok(archive.includes('https://www.onlytrueperspective.tech/archive'), 'archive metadata uses the clean public route');
assert.ok(!archive.includes('https://www.onlytrueperspective.tech/archive.html'), 'archive metadata does not publish the duplicate .html route');

assert.ok(archiveClient.includes('replaceChildren'), 'renderer updates project results without HTML injection');
assert.ok(archiveClient.includes('textContent'), 'renderer treats project copy as text');
assert.ok(archiveClient.includes("new URL("), 'renderer validates project links');
assert.ok(archiveClient.includes("aria-disabled"), 'future case-study action has an accessible unavailable state');
assert.ok(read('public-system.css').includes('prefers-reduced-motion'), 'shared Archive design respects reduced motion');

assert.match(server, /'\/archive': 'archive\.html'/, 'clean /archive route remains available');
assert.match(server, /'\/vault': 'vault\/index\.html'/, '/vault serves the released VAULT product');
assert.match(server, /app\.get\('\/archive\.html',[^\n]+res\.redirect\(308, '\/archive'\)/, 'legacy archive.html route consolidates on the clean public URL');

assert.ok(sitemap.includes('<loc>https://www.onlytrueperspective.tech/archive</loc>'), 'sitemap publishes the clean Archive route');
assert.ok(sitemap.includes('<loc>https://www.onlytrueperspective.tech/protocol</loc>'), 'sitemap publishes PROTOCOL');
assert.ok(sitemap.includes('<loc>https://www.onlytrueperspective.tech/songwars</loc>'), 'sitemap publishes Song Wars');
assert.ok(!sitemap.includes('https://www.onlytrueperspective.tech/archive.html'), 'sitemap avoids the duplicate Archive HTML URL');

['/styles.css', '/speed-insights-bundle.js'].forEach((asset) => {
  assert.ok(notFound.includes(asset), `404 uses a root-relative ${asset} asset on nested unknown routes`);
});
['theme-chrono.js', 'site-config.js', 'stars-v2.js', 'otp-attribution.js', 'site-init.js'].forEach((asset) => {
  assert.ok(!notFound.includes(asset), `404 remains standalone and does not load ${asset}`);
});
assert.ok(notFound.includes('/assets/otp-logo-transparent.png'), '404 renders the OTP logo from a root-relative asset');
assert.ok(notFound.includes('class="error-particles"'), '404 renders a CSS-only branded particle layer');
assert.ok(notFound.includes('href="/"'), '404 exposes a Return Home action');
assert.ok(notFound.includes('href="/archive"'), '404 exposes a View Archive action');
assert.ok(notFound.includes('href="/bookings"'), '404 exposes a Book OTP action');
assert.ok(notFound.includes('data-disable-service-worker="true"'), '404 avoids stale service-worker interception');

const dom = new JSDOM(archive, { url: 'https://www.onlytrueperspective.tech/archive', runScripts: 'outside-only' });
dom.window.eval(read('otp-projects.js'));
dom.window.eval(archiveClient);
const renderedDocument = dom.window.document;
const flooropsCard = renderedDocument.querySelector('[data-project-id="floorops"]');
const floivationCard = renderedDocument.querySelector('[data-project-id="floivation"]');
assert.equal(flooropsCard, null, 'runtime Archive does not reintroduce unlisted FloorOps');
assert.strictEqual(floivationCard.querySelector('.archive-project-action-primary').textContent, 'Read Case Study', 'FLOIVATION keeps its custom case-study action in the rendered Archive card');
assert.ok(archive.includes('archive.css?v=20261112-floivation-newest-v1') && archive.includes('archive.js?v=archive-gallery-v3-os-v2'), 'Archive refreshes its newest-first project layout assets');

const proofCard = renderedDocument.querySelector('[data-project-id="protocol"]');
assert.ok(proofCard.textContent.includes('Past release'), 'PROTOCOL stays visible as past work');
const staticProof = new JSDOM(archive).window.document.querySelector('[data-project-id="protocol"]');
assert.ok(!staticProof.querySelector('a, button, [tabindex]'), 'static PROTOCOL is display-only');
assert.ok(!proofCard.querySelector('a, button, [tabindex]'), 'runtime PROTOCOL is display-only');
assert.ok(!renderedDocument.querySelector('[data-archive-timeline] a[href*="/projects/protocol"]'), 'timeline does not link PROTOCOL');
assert.ok(archive.includes('/archive-gallery.css?v=archive-gallery-v3') && archive.includes('/archive-gallery.js?v=archive-gallery-v3'), 'new gallery assets are versioned');
assert.ok(archive.includes('data-archive-showcase'), 'archive renders the featured gallery');
for (const slug of ['vault','os','fixline']) assert.ok(fs.statSync(path.join(root, 'assets', 'archive', slug + '-gallery-v3.jpg')).size > 10000, slug + ' ships a local gallery cover');
const publicProjects = projects.filter(project => project.id !== 'floorops');
assert.strictEqual(renderedDocument.querySelectorAll('.archive-case-study-card').length, publicProjects.length, 'runtime renders every public project');
assert.strictEqual(renderedDocument.querySelectorAll('.archive-project-action-primary').length, publicProjects.length - 1, 'runtime renders one primary action per navigable project');
assert.strictEqual(renderedDocument.querySelectorAll('.archive-project-action-conversion').length, publicProjects.length - 1, 'runtime renders one booking conversion action per navigable project');
const ids = () => [...renderedDocument.querySelectorAll('[data-project-id]')].map(card => card.dataset.projectId);
const set = (key, value) => {
  const control = renderedDocument.querySelector(`[data-archive-${key}]`);
  control.value = value;
  control.dispatchEvent(new dom.window.Event(key === 'search' ? 'input' : 'change', { bubbles: true }));
};
const reset = () => renderedDocument.querySelector('[data-archive-reset]').click();
set('search', 'HYH');
assert.deepStrictEqual(ids(), [hyh.id], 'search narrows results');
set('status', hyh.status);
set('category', hyh.categories[0]);
set('technology', hyh.technology[0]);
set('year', String(hyh.year));
assert.deepStrictEqual(ids(), [hyh.id], 'all filters combine with search');
set('search', 'unmatched-project-123');
assert.deepStrictEqual(ids(), []);
assert.strictEqual(renderedDocument.querySelector('[data-archive-empty]').hidden, false, 'empty search explains zero results');
assert.match(renderedDocument.querySelector('[data-archive-result-count]').textContent, /^00/);
reset();
assert.strictEqual(ids().length, publicProjects.length, 'reset restores public catalog');
assert.strictEqual(renderedDocument.querySelector('[data-archive-empty]').hidden, true);
for (const key of ['search', 'category', 'technology', 'year', 'status']) assert.equal(renderedDocument.querySelector(`[data-archive-${key}]`).value, '', 'reset clears ' + key);
for (const button of renderedDocument.querySelectorAll('[data-archive-collection]')) {
  button.click();
  assert.equal(button.getAttribute('aria-pressed'), 'true');
  const collection = button.dataset.archiveCollection;
  const expected = publicProjects.filter(project => collection === 'Everything' || (collection === 'Creative' ? project.collections.some(c => ['Music', 'Events'].includes(c)) : project.collections.includes(collection)));
  assert.deepStrictEqual(ids().sort(), expected.map(project => project.id).sort(), collection + ' shows correct projects');
}
reset();
for (const project of publicProjects) {
  if (project.id === 'protocol') continue;
  const card = renderedDocument.querySelector(`[data-project-id="${project.id}"]`);
  assert.equal(card.querySelector('.archive-project-action-primary').getAttribute('href'), new URL(project.id === 'song-wars' ? '/songwars#winner' : project.caseStudyUrl, dom.window.location.origin).href);
  assert.equal(card.querySelector('.archive-project-action-conversion').getAttribute('href'), new URL(project.bookingUrl, dom.window.location.origin).href);
}
const image = renderedDocument.querySelector('.archive-project-media img');
image.dispatchEvent(new dom.window.Event('error'));
assert.equal(image.hidden, true);
assert.ok(renderedDocument.querySelector('.archive-image-unavailable'), 'broken image has truthful unavailable state');
dom.window.close();
const { renderProjectPage } = require('../project-stories');
assert.equal(projects.length, 8, 'all eight project stories are covered');
for (const project of projects) {
  const page = new JSDOM(renderProjectPage(project, projects)).window.document;
  assert.equal(page.querySelectorAll('h1').length, 1);
  if (project.id === 'floivation') {
    assert.ok([...page.querySelectorAll('a')].some(a => a.getAttribute('href') === '/start-project?source=archive-floivation'), 'floivation preserves its Start a Project path');
  } else {
    assert.ok([...page.querySelectorAll('a')].some(a => a.getAttribute('href') === new URL(project.bookingUrl, 'https://www.onlytrueperspective.tech').pathname + new URL(project.bookingUrl, 'https://www.onlytrueperspective.tech').search), project.id + ' preserves its project-specific booking path');
  }
  assert.ok(page.querySelector('.project-status-note').textContent.trim(), project.id + ' gives evidence context');
  assert.doesNotMatch(page.body.textContent, /\b\d+(?:\.\d+)?\s*(?:%|x growth|million users|conversions)/i, 'no fabricated performance metrics');
  for (const img of page.querySelectorAll('main img')) {
    assert.ok(img.alt);
    assert.ok(img.width && img.height);
    const imagePath = img.getAttribute('src');
    const proxiedWarehouseImage = project.id === 'floorops' && imagePath.startsWith('/images/warehouse/');
    assert.ok(proxiedWarehouseImage || fs.existsSync(path.join(root, imagePath)), project.id + ' local or explicitly proxied evidence asset exists');
  }
  if (project.id === 'otp-os') {
    assert.equal(page.querySelector('.os-hero h1').textContent, 'From the first inquiry to final delivery.');
    assert.equal(page.querySelector('.os-cover img').getAttribute('src'), '/assets/otp-os-case/cover-v2.jpg');
    assert.ok(page.querySelector('.os-sample-note').textContent.includes('fictional records'));
    assert.equal(page.querySelectorAll('.os-steps details').length, 4);
    assert.equal(page.querySelector('.os-screenshot a').getAttribute('href'), '/assets/otp-os-case/client-workspace.jpg');
    assert.ok(!page.querySelector('a[href="/archive-card.html"]'), 'preview-only link never ships');
    assert.ok(archive.includes('/assets/otp-os-case/cover-v2.jpg') && archiveClient.includes('/assets/otp-os-case/cover-v2.jpg'), 'static and enhanced Archive use the approved cover');
  }
  if (project.id === hyh.id) {
    assert.equal(page.querySelectorAll('.project-comparison img').length, 2);
    assert.equal(page.querySelectorAll('.hyh-presets button').length, 3);
    assert.equal(page.querySelector('.hyh-range input').value, '48');
    for (const state of ['before', 'after']) {
      assert.ok([...page.querySelectorAll('.hyh-open a')].some(a => a.getAttribute('href') === '/' + hyh.beforeAfter[state].src), 'full-size proof link uses the original evidence');
      assert.ok([...page.querySelectorAll('.project-comparison img')].some(img => img.getAttribute('src').endsWith(hyh.beforeAfter[state].src)), 'comparison uses original evidence');
    }
  }
}
const hostile = new JSDOM(archive, { url: 'https://www.onlytrueperspective.tech/archive', runScripts: 'outside-only' });
const unsafeProjects = projects.map(p => ({ ...p, title: '<img src=x onerror=alert(1)>', projectUrl: 'javascript:alert(1)', caseStudyUrl: 'javascript:alert(1)', bookingUrl: 'data:text/html,bad', heroImage: { ...p.heroImage, src: 'javascript:alert(1)' } }));
hostile.window.OTP_PROJECT_LIBRARY = { ...library, getProjects: () => unsafeProjects };
hostile.window.eval(archiveClient);
assert.equal(hostile.window.document.querySelectorAll('[href^="javascript:"], [href^="data:"], [src^="javascript:"], [onerror]').length, 0, 'unsafe project URLs and markup cannot execute');
assert.equal(hostile.window.document.querySelectorAll('.archive-project-action-primary[aria-disabled="true"]').length, publicProjects.length - 1);
hostile.window.close();
console.log('Archive filtering, safe rendering and eight project detail contracts passed.');

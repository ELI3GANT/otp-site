const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

console.log('OTP LAUNCH STOREFRONT CONTRACT...');

const launchHtml = read('launch.html');
const launchCss = read('launch.css');
const bookingsJs = read('bookings.js');
const proposalHtml = read('proposal.html');
const serverJs = read('server.js');
const vercelJson = JSON.parse(read('vercel.json'));
const catalog = require('../launch-catalog.js');

// 1. Catalog completeness and pricing approval invariant
assert.equal(catalog.SERVICES.length, 9, 'All 9 core OTP LAUNCH catalog offerings are present');
const starter = catalog.findService('starter-website');
assert.equal(starter.fixedPriceCents, 19900);
assert.equal(starter.checkoutEligible, true);
assert.equal(starter.ownerApprovalRequired, false);

for (const svc of catalog.SERVICES) {
  if (svc.id === 'starter-website') continue;
  assert.equal(svc.ownerApprovalRequired, true, `${svc.id} pricing requires owner approval`);
  assert.equal(svc.checkoutEligible, false, `${svc.id} cannot bypass owner approval`);
}

// 2. Storefront /launch renders catalog, accessible custom service selector & configurator cleanly in JSDOM
const dom = new JSDOM(launchHtml, { url: 'https://www.onlytrueperspective.tech/launch', runScripts: 'outside-only' });
const mediaManifest = require('../launch-media-manifest.js');
dom.window.OTP_LAUNCH_CATALOG = catalog;
dom.window.OTP_LAUNCH_MEDIA = mediaManifest;
dom.window.eval(read('launch-context.js'));
dom.window.eval(read('launch-proof-components.js'));
dom.window.eval(read('launch.js'));

const cards = dom.window.document.querySelectorAll('.launch-service-card');
assert.equal(cards.length, 9, 'Storefront renders all 9 service cards');
const serviceTabs = dom.window.document.querySelectorAll('.launch-cat-tab');
assert.equal(serviceTabs.length, 4);
assert.ok([...serviceTabs].every(tab => tab.querySelector('svg[aria-hidden="true"]') && tab.hasAttribute('aria-label')));
serviceTabs[1].click();
assert.equal(dom.window.document.querySelectorAll('.launch-service-card:not([hidden])').length, 5);
dom.window.document.querySelector('[data-category="all"]').click();
assert.equal(dom.window.document.querySelectorAll('.launch-service-card:not([hidden])').length, 9);
assert.equal(dom.window.document.querySelectorAll('.launch-scope-icons li').length, 4);
assert.equal(dom.window.document.querySelector('.launch-starter-details').open, false);

assert.ok(dom.window.document.getElementById('lc-summary-price').textContent.includes('$199'));
assert.ok(dom.window.document.querySelector('#lc-reference-links'));
assert.ok(dom.window.document.querySelector('#lc-asset-picker').hidden, 'Do not show file picking before verifying storage support');
assert.ok(dom.window.document.querySelector('#lc-assets').disabled);
assert.match(launchHtml, /Up to 8 links/);

assert.equal(dom.window.document.getElementById('lc-checkout-btn').disabled, false, 'Pure $199 starter enables checkout button');
assert.ok(dom.window.document.getElementById('lc-submit-proposal-btn').hidden, 'Starter has only one primary action');
assert.ok(dom.window.document.getElementById('lc-checkout-btn').textContent.includes('Get started for $199'));
assert.equal(dom.window.document.querySelectorAll('[data-starter-demo-open]').length, 1);
assert.ok([...dom.window.document.querySelectorAll('[data-starter-demo-open]')].every(el => el.getAttribute('href') === '/starter-tide-and-torque.html'));
const exampleHtml = read('starter-tide-and-torque.html');
const exampleDom = new JSDOM(exampleHtml);
assert.equal(exampleDom.window.document.querySelectorAll('main article').length, 1);
assert.equal(exampleDom.window.document.querySelectorAll('form, iframe').length, 0);
const tideVersion = require('node:crypto').createHash('sha256').update(read('tide-motion.js').replace(/\r\n/g, '\n')).digest('hex').slice(0,12);
assert.deepEqual([...exampleDom.window.document.querySelectorAll('script')].map(x=>x.getAttribute('src')), ['/tide-motion.js?v=' + tideVersion], 'The only demo script uses a content-versioned cache key');
assert.match(read('index.html'), /\/launch\?source=homepage-hero&amp;service=starter-website#starter-order/);
assert.match(launchHtml, /'starter-black-card','start-project','homepage-hero','homepage-cta'/);
assert.ok(exampleHtml.includes('Fictional $199 Starter example'));
assert.ok(exampleDom.window.document.querySelector('footer a[href$="#starter-order"]'));
assert.ok(exampleDom.window.document.querySelector('button#tide-quote-button[type="button"]'), 'Example demonstrates a non-submitting inquiry preview');
assert.ok(exampleDom.window.document.querySelector('input[type="range"]'), 'Example supports a keyboard-operable comparison');
exampleDom.window.close();
// Demo appearance must survive a failed linked stylesheet request.
for (const [demo, css] of [
  ['starter-tide-and-torque.html', 'tide-motion.css'],
  ['starter-bloom-room.html', 'afterglow-bloom.css'],
  ['starter-first-light.html', 'afterglow-coffee.css'],
  ['systems-fieldflow.html', 'fieldflow-motion.css'],
]) {
  const doc = new JSDOM(read(demo));
  const sheet = doc.window.document.querySelector('style[data-demo-css]');
  assert.equal(sheet?.getAttribute('data-demo-css'), css, demo + ' embeds its primary stylesheet');
  assert.equal(sheet.textContent.trim(), read(css).replace(/\r\n/g, '\n').trim(), demo + ' uses the exact canonical stylesheet');
  assert.equal(doc.window.document.querySelectorAll('link[rel="stylesheet"]').length, 0, demo + ' does not require a separate stylesheet fetch');
  doc.window.close();
}

assert.ok(dom.window.document.getElementById('lc-pathway-custom'), 'Custom projects keep their own path');
const disclosures = [...dom.window.document.querySelectorAll('details.launch-options')];
assert.equal(disclosures.length, 2);
assert.ok(disclosures.every(panel => !panel.open), 'Optional controls stay collapsed until requested');
assert.ok(disclosures[0].querySelector('input[value="mobile-responsive"]').checked, 'Collapsing options preserves Starter defaults');
assert.equal(dom.window.document.getElementById('lc-mobile-price').textContent, '$199 fixed');
for (const id of ['lc-hero-direct-btn', 'lc-mobile-cta']) {
  const starterCTA = dom.window.document.getElementById(id);
  assert.equal(starterCTA.getAttribute('href'), id === 'lc-mobile-cta' ? '#launch-summary-panel' : '#configurator', 'Starter CTA retains native fallback navigation');
  starterCTA.click();
  const directReview = dom.window.document.getElementById('lc-order-review-modal');
  assert.ok(directReview, 'Fresh visitor can open Starter order review without entering contact details first');
  assert.ok(directReview.textContent.includes('$199'));
  const email = directReview.querySelector('#lc-review-email');
  assert.equal(email.required, true);
  assert.equal(email.value, '');
  assert.equal(email.checkValidity(), false);
  email.value = 'invalid';
  assert.equal(email.checkValidity(), false);
  email.value = 'buyer@studio.example';
  assert.equal(email.checkValidity(), true);
  directReview.querySelector('[aria-label="Close order review"]').click();
  assert.equal(dom.window.document.getElementById('lc-order-review-modal'), null);
}

assert.match(launchCss, /@media\s*\(min-width:\s*1025px\)[\s\S]*?\.launch-hero \.public-title\s*\{[^}]*font-size:\s*clamp\(3\.2rem,\s*6\.2vw,\s*5\.15rem\)/, 'Desktop Launch hero keeps heading scale compact enough for first-screen checkout visibility');
assert.match(launchCss, /@media\s*\(min-width:\s*1025px\)[\s\S]*?\.launch-pathway-card\s*\{[^}]*min-height:\s*92px/, 'Desktop Launch pathways use a compact row while preserving all three start options');

// Independent card accordion test: expanding one card leaves all 8 others collapsed with accurate aria-expanded
const t1 = dom.window.document.getElementById('lc-card-toggle-starter-website');
const t2 = dom.window.document.getElementById('lc-card-toggle-artist-epk');
assert.equal(t1.getAttribute('aria-expanded'), 'false');
assert.equal(t2.getAttribute('aria-expanded'), 'false');
t1.click();
assert.equal(t1.getAttribute('aria-expanded'), 'true', 'Clicked service card expands');
assert.equal(t2.getAttribute('aria-expanded'), 'false', 'Sibling card stays collapsed independently');
assert.equal(dom.window.document.querySelectorAll('.launch-card-details.is-expanded').length, 1);

// Accessible custom service combobox selector checks
const combo = dom.window.document.getElementById('lc-service-trigger');
assert.ok(combo && combo.getAttribute('role') === 'combobox', 'Accessible custom combobox replaces native select visually');
const opts = dom.window.document.querySelectorAll('#lc-service-listbox [role="option"]');
assert.equal(opts.length, 9, 'Custom service selector renders all 9 service options');
for (const opt of opts) {
  assert.ok(!/owner approved/i.test(opt.textContent || ''), 'Selector options avoid repetitive Owner approved text');
}
// Keyboard ArrowDown + Enter selects second option (artist-epk) and disables fixed $199 checkout
combo.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
combo.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
combo.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
assert.equal(dom.window.document.getElementById('lc-service').value, 'artist-epk', 'Keyboard navigation switches active service');
assert.equal(dom.window.document.getElementById('lc-checkout-btn').disabled, true, 'Switching via keyboard disables fixed checkout');
assert.equal(dom.window.document.getElementById('lc-option-note').hidden, true);
const customMobile = dom.window.document.getElementById('lc-mobile-cta');
assert.equal(customMobile.textContent, 'Review estimate');
customMobile.click();
assert.equal(dom.window.document.getElementById('lc-order-review-modal'), null, 'Custom mobile action stays quote-first');


// Bidirectional context persists contact, objectives, features, and idempotent booking_token
dom.window.document.getElementById('lc-name').value = 'Maya Lin';
dom.window.document.getElementById('lc-email').value = 'maya@studio.example';
dom.window.document.getElementById('launch-configurator-form').dispatchEvent(new dom.window.Event('input', { bubbles: true }));
const savedCtx = dom.window.OTP_LAUNCH_CONTEXT.load();
assert.equal(savedCtx.service_id, 'artist-epk');
assert.equal(savedCtx.name, 'Maya Lin');
assert.equal(savedCtx.email, 'maya@studio.example');
assert.ok(savedCtx.booking_token && savedCtx.booking_token.startsWith('LAUNCH-'), 'Session maintains unified idempotent token');
const firstCheckoutAttempt = dom.window.OTP_LAUNCH_CONTEXT.getOrCreateCheckoutAttemptId(savedCtx.booking_token);
assert.equal(firstCheckoutAttempt, savedCtx.booking_token, 'First checkout retains the legacy idempotency key for in-flight sessions');
assert.equal(dom.window.OTP_LAUNCH_CONTEXT.getOrCreateCheckoutAttemptId(), firstCheckoutAttempt, 'Checkout attempt stays stable across reloads until the customer retries');

// Programmatic change to custom-web-app continues to sync cleanly
dom.window.document.getElementById('lc-service').value = 'custom-web-app';
dom.window.document.getElementById('lc-service').dispatchEvent(new dom.window.Event('change'));
assert.equal(dom.window.document.getElementById('lc-checkout-btn').disabled, true, 'Custom web app requires owner approval before checkout');
assert.ok(combo.textContent.includes('Custom Web Applications'), 'Combobox trigger stays synchronized on programmatic select change');
// Authoritative order review opens cleanly before Stripe redirect & checkout status route exists
assert.ok(serverJs.includes("app.get('/api/launch/checkout/status'"), 'server.js exposes authoritative checkout status proxy');
dom.window.document.getElementById('lc-service').value = 'starter-website';
dom.window.document.getElementById('lc-service').dispatchEvent(new dom.window.Event('change'));
dom.window.document.getElementById('lc-email').value = 'buyer@studio.example';
dom.window.document.getElementById('lc-checkout-btn').click();
const reviewDialog = dom.window.document.getElementById('lc-order-review-modal');
assert.ok(reviewDialog, 'Order review modal opens before checkout');
assert.equal(reviewDialog.querySelector('.launch-review-amount').textContent, '$199');
assert.ok(reviewDialog.textContent.includes('Total at Stripe'));
assert.ok(!/remaining balance|\$0 remaining/i.test(reviewDialog.textContent), 'Checkout must not imply payment already happened');
assert.ok(reviewDialog.textContent.includes('Apple Pay'), 'Order review mentions supported digital wallets');
assert.ok(reviewDialog.textContent.includes('One-time payment'));
assert.ok(reviewDialog.textContent.includes('What happens after payment'));
assert.equal(reviewDialog.querySelectorAll('.launch-review-steps li').length, 3);
assert.ok([...reviewDialog.querySelectorAll('.launch-review-steps svg')].every(svg => svg.getAttribute('aria-hidden') === 'true'));
assert.ok(reviewDialog.textContent.includes('Pay securely with Stripe'));
assert.ok(reviewDialog.querySelector('.launch-review-scroll .launch-review-scope'));
assert.ok(reviewDialog.querySelector('.launch-review-scope .launch-review-client-proof a[href="/projects/floivation"]'));
assert.ok(reviewDialog.querySelector('.launch-review-footer #lc-review-email'));
assert.equal(reviewDialog.querySelector('.launch-review-footer #lc-review-proceed-btn').textContent.trim(), 'Continue to Stripe');
assert.equal(reviewDialog.querySelector('.launch-review-price-art').getAttribute('aria-hidden'), 'true');
assert.equal(dom.window.document.querySelector('.starter-demo-button').getAttribute('href'), '#starter-demo-picker');
assert.equal(mediaManifest.getAssetById('vault-ios').href, '/vault');
assert.equal(reviewDialog.querySelector('.launch-review-scroll #lc-review-proceed-btn'), null);
const sampleLinks = [...dom.window.document.querySelectorAll('.starter-example-card')];
assert.equal(sampleLinks.length, 3);
assert.ok(sampleLinks.every(link => link.href.includes('/starter-') && link.textContent.includes('$199')));
const systemsLink = dom.window.document.querySelector('.starter-systems-card');
assert.equal(systemsLink.getAttribute('href'), '/systems-fieldflow.html');
assert.ok(systemsLink.textContent.includes('Not part of the $199 Starter'));

assert.ok(reviewDialog.querySelector('a[href^="/start-project?source=starter-review-help"]'));
assert.ok(reviewDialog.querySelector('a[href="/terms"]'));
const termsPanel = reviewDialog.querySelector('.launch-review-price + .launch-review-starter-terms');
assert.ok(termsPanel, 'Domain, hosting, and revisions are listed directly below the price');
assert.deepEqual([...termsPanel.querySelectorAll('dt')].map(term => term.textContent), ['Domain', 'Hosting', 'Revisions']);
assert.match(termsPanel.textContent, /You own it/);
assert.match(termsPanel.textContent, /Quoted separately if needed/);
assert.match(termsPanel.textContent, /1 in-scope round included/);

assert.equal(reviewDialog.querySelector('.launch-review-scope').open, false);
assert.equal(reviewDialog.querySelectorAll('.launch-review-amount').length, 1);
dom.window.close();

// A return URL alone does not prove an earlier session is expired or unpaid.
const retryDom = new JSDOM(launchHtml, { url: 'https://www.onlytrueperspective.tech/launch?checkout=expired', runScripts: 'outside-only' });
retryDom.window.HTMLElement.prototype.scrollIntoView = function () {};
retryDom.window.OTP_LAUNCH_CATALOG = catalog;
retryDom.window.OTP_LAUNCH_MEDIA = mediaManifest;
retryDom.window.eval(read('launch-context.js'));
retryDom.window.eval(read('launch-proof-components.js'));
retryDom.window.eval(read('launch.js'));
const initialAttempt = retryDom.window.OTP_LAUNCH_CONTEXT.load().checkout_attempt_id;
const retryButton = [...retryDom.window.document.querySelectorAll('button')].find((button) => button.textContent.includes('Review & Retry Checkout'));
assert.ok(retryButton, 'Expired checkout offers a retry action');
retryButton.click();
const retryAttempt = retryDom.window.OTP_LAUNCH_CONTEXT.load().checkout_attempt_id;
assert.equal(retryAttempt, initialAttempt, 'An unverified checkout=expired URL cannot rotate the payment idempotency key');
assert.equal(retryDom.window.OTP_LAUNCH_CONTEXT.load().booking_token, initialAttempt, 'Retry preserves the original booking identity');
(async () => {
const retryPayloads = [];
retryDom.window.fetch = async (path, options) => {
  assert.equal(path, '/api/launch/checkout');
  retryPayloads.push(JSON.parse(options.body));
  return { status: 409, json: async () => retryPayloads.length === 1
    ? ({ok: false, code: 'checkout_session_expired'})
    : ({ok: false, code: 'checkout_payment_pending', message: 'Your earlier payment is still being confirmed.'}) };
};
retryDom.window.document.getElementById('lc-checkout-btn').click();
const retriedEmail = retryDom.window.document.getElementById('lc-review-email');
retriedEmail.value = 'synthetic@example.test';
const confirm = retryDom.window.document.getElementById('lc-review-proceed-btn');
assert.ok(confirm);
confirm.click();
await new Promise(resolve => setTimeout(resolve, 0));
assert.equal(retryPayloads.length, 1, 'Verified expiry does not automatically create a new payment attempt');
assert.equal(retryPayloads[0].idempotency_key, 'LAUNCH-CHK-'+initialAttempt);
const replacementAttempt = retryDom.window.OTP_LAUNCH_CONTEXT.load().checkout_attempt_id;
assert.notEqual(replacementAttempt, initialAttempt);
assert.equal(retryDom.window.OTP_LAUNCH_CONTEXT.load().booking_token, initialAttempt);
assert.match(retryDom.window.document.getElementById('lc-order-review-modal').textContent, /previous Stripe checkout expired/i);
confirm.click();
await new Promise(resolve => setTimeout(resolve, 0));
assert.equal(retryPayloads.length, 2);
assert.equal(retryPayloads[1].idempotency_key, 'LAUNCH-CHK-'+replacementAttempt);
assert.equal(retryDom.window.OTP_LAUNCH_CONTEXT.load().checkout_attempt_id, replacementAttempt, 'An uncertain or pending payment never rotates the key');
})().catch(err => { console.error(err); process.exitCode = 1; }).finally(() => retryDom.window.close());

// 3. Private proposal page enforces noindex + no-referrer
assert.ok(proposalHtml.includes('noindex, nofollow'), 'proposal.html stays private from search indexing');
assert.ok(proposalHtml.includes('no-referrer'), 'proposal.html strips referrers');

// 4. Server & Vercel wiring
assert.ok(serverJs.includes("app.get(['/launch', '/launch/']"), 'server.js serves /launch');
assert.ok(serverJs.includes("app.get('/api/launch/catalog'"), 'server.js exposes /api/launch/catalog');
assert.ok(serverJs.includes("app.post('/api/launch/submit'"), 'server.js exposes /api/launch/submit');
assert.ok(serverJs.includes("app.post('/api/launch/checkout'"), 'server.js exposes /api/launch/checkout');
assert.ok(vercelJson.routes.some((r) => r.src === '^/launch/?$'), 'vercel.json routes /launch');
assert.deepEqual(vercelJson.git?.deploymentEnabled, { '*': false, main: false, 'feature/nexus': true }, 'only the permanent QA branch auto-deploys as Preview; main stays disabled');

console.log('   OK: OTP LAUNCH storefront contract');

// 5. V1.2 Unified Conversion Context & Start a Project <-> Launch Bridges
const launchContext = require('../launch-context.js');
const bookingsHtml = read('bookings.html');
const indexHtml = read('index.html');
assert.equal(launchContext.mapBookingServiceToLaunch('Website Cleanup'), 'redesign-repair');
assert.equal(launchContext.mapBookingServiceToLaunch('Music / Artist Rollout'), 'artist-epk');
assert.equal(launchContext.mapBookingServiceToLaunch('Business System'), 'custom-web-app');
assert.ok(launchHtml.includes('id="lc-consult-btn"'), 'Launch exposes direct consultation booking CTA');
assert.ok(launchHtml.includes('Want to talk it through?'), 'Launch shows complementary planning consultation prompt');
assert.ok(launchHtml.includes('Request an online planning meeting'), 'Launch consultation CTA describes the inquiry before a time is confirmed');
assert.ok(launchHtml.includes('mode=consultation">Request an online planning meeting</a>'), 'Launch consultation pathway does not promise live availability');
assert.ok(!launchHtml.includes('Live founder availability &amp; timezone sync'), 'Launch does not claim a live appointment scheduler that is not present');
assert.ok(launchHtml.includes('mode=consultation'), 'Launch consultation handoff carries its consultation mode to the intake route');
assert.ok(bookingsJs.includes("modeParam !== 'consultation'"), 'planning calls do not auto-select a separately priced quote package');
assert.ok(bookingsJs.includes("'Request an online planning meeting'"), 'planning call mode has explicit CTA and form labels');
assert.ok(launchHtml.includes('launch-context.js'), 'Launch loads shared session context bridge');
assert.ok(bookingsHtml.includes('id="booking-launch-bridge"'), 'Start a Project / Bookings hosts Launch bridge');
assert.ok(bookingsHtml.includes('launch-context.js'), 'Bookings loads shared Launch context bridge');
assert.ok(indexHtml.includes('/launch?source=homepage-hero'), 'Homepage integrates Launch discovery CTA');
assert.ok(!indexHtml.includes('Configure on Launch ($199+)'), 'Homepage replaces old $199+ copy with customer-facing Launch CTA');
assert.ok(indexHtml.includes('Build my project — from $199'), 'Homepage exposes plain-language Build my project CTA');
assert.ok(indexHtml.includes('Help me plan'), 'Homepage exposes complementary Help me plan CTA');
console.log('   OK: OTP LAUNCH V1.2–V2 unified conversion bridges');

// 6. V1.3/V2 Visual Media Manifest, Conceptual Service Visuals vs Authentic Portfolio Proof
const seenPreviewImages = new Set(catalog.SERVICES.map((s) => s.previewImage));
assert.equal(seenPreviewImages.size, catalog.SERVICES.length, 'Each of the 9 services uses a distinct preview thumbnail');
assert.ok(Array.isArray(mediaManifest.SERVICE_VISUALS) && mediaManifest.SERVICE_VISUALS.length === 9, 'Manifest registers 9 original conceptual service visuals');
const authPosters = new Set(mediaManifest.AUTHENTIC_ASSETS.map((a) => a.poster).filter(Boolean));
for (const svcVisual of mediaManifest.SERVICE_VISUALS) {
  assert.equal(svcVisual.visualRole, 'conceptual_service_illustration', `${svcVisual.serviceId} keeps conceptual role separate`);
  assert.ok(svcVisual.poster.startsWith('/assets/services/'), `Service visual uses /assets/services/: ${svcVisual.poster}`);
  assert.ok(!authPosters.has(svcVisual.poster), `Conceptual visual stays distinct from authentic proof: ${svcVisual.poster}`);
  assert.ok(fs.existsSync(path.join(root, svcVisual.poster.replace(/^\//, ''))), `Service visual exists on disk: ${svcVisual.poster}`);
}
for (const svc of catalog.SERVICES) {
  assert.equal(svc.visualRole, 'conceptual_service_illustration', `${svc.id} declares conceptual service role`);
  assert.ok(svc.previewImage.startsWith('/assets/services/'), `${svc.id} card preview uses original /assets/services/ asset`);
  assert.ok(fs.existsSync(path.join(root, svc.previewImage.replace(/^\//, ''))), `Card image exists: ${svc.previewImage}`);
}
assert.ok(mediaManifest.AUTHENTIC_ASSETS.length >= 9, 'Manifest tracks authentic portfolio captures and recordings');
assert.ok(mediaManifest.FLOW_SEQUENCES.length >= 4, 'Manifest declares Google Flow cinematic sequence slots');
for (const asset of mediaManifest.AUTHENTIC_ASSETS) {
  if (asset.poster) assert.ok(fs.existsSync(path.join(root, asset.poster.replace(/^\//, ''))), `Asset poster exists: ${asset.poster}`);
  if (asset.mp4) assert.ok(fs.existsSync(path.join(root, asset.mp4.replace(/^\//, ''))), `Asset loop exists: ${asset.mp4}`);
}
for (const pair of mediaManifest.BEFORE_AFTER_PAIRS) {
  assert.ok(fs.existsSync(path.join(root, pair.beforeImage.replace(/^\//, ''))), `Before image exists: ${pair.beforeImage}`);
  assert.ok(fs.existsSync(path.join(root, pair.afterImage.replace(/^\//, ''))), `After image exists: ${pair.afterImage}`);
}
assert.ok(bookingsHtml.includes('id="booking-visual-proof"'), 'Start a Project hosts live visual proof preview stage');

const proofDom = new JSDOM(read('launch.html'), { url: 'https://www.onlytrueperspective.tech/launch', runScripts: 'outside-only' });
proofDom.window.matchMedia = () => ({ matches: true, addEventListener: () => {} });
proofDom.window.OTP_LAUNCH_MEDIA = mediaManifest;
proofDom.window.OTP_LAUNCH_CATALOG = catalog;
proofDom.window.eval(read('launch-proof-components.js'));
proofDom.window.eval(read('launch.js'));
assert.ok(proofDom.window.document.querySelector('.starter-proof img.starter-example-photo'), 'Launch shows the Starter example in its hero');
assert.deepEqual([...proofDom.window.document.querySelectorAll('.starter-proof [data-pick]')].map(b=>b.dataset.pick), ['tide','bloom','coffee'], 'the featured proof switches among the three Starter industries');
assert.deepEqual([...proofDom.window.document.querySelectorAll('.starter-proof [data-example]')].map(a=>a.getAttribute('href')), ['/starter-tide-and-torque.html','/starter-bloom-room.html','/starter-first-light.html'], 'each featured example opens its actual demo');
assert.match(read('starter-polish.css'), /orbit-trace/);
assert.match(read('starter-polish.js'), /prefers-reduced-motion: reduce/);
const homeCatalog = new JSDOM(read('index.html')).window.document.querySelector('#home-examples');
assert.deepEqual([...homeCatalog.querySelectorAll('.af-card')].map(card => card.getAttribute('href')), [
    '/starter-tide-and-torque.html', '/starter-bloom-room.html', '/starter-first-light.html', '/systems-fieldflow.html'
]);
assert.ok(homeCatalog.querySelector('.af-field').textContent.includes('Not part of the $199 Starter'));
assert.ok(proofDom.window.document.querySelector('#launch-compare-stage input[type="range"]'), 'Launch renders Before/After interactive comparison');
proofDom.window.close();
console.log('   OK: OTP LAUNCH V1.3 visual proof, distinct card imagery & device framing');

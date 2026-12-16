/* eslint-disable no-console */
/**
 * OTP Production Full Sweep v2
 *
 * Broader public production health checks with optional admin-authenticated checks.
 * Admin checks prefer OTP_SWEEP_ADMIN_PASSCODE login, then OTP_SWEEP_ADMIN_TOKEN fallback.
 * Useful for deploy verification when you want the whole public surface validated.
 */

const { runSweep, short } = require('./prod_sweep_v2_runner');

const BASE_URL = String(process.env.OTP_SWEEP_BASE_URL || 'https://www.onlytrueperspective.tech').replace(/\/+$/, '');
const TOKEN = String(process.env.OTP_SWEEP_ADMIN_TOKEN || process.env.OTP_ADMIN_TOKEN || '').trim();

const classicHomeMarkers = ['Websites, Booking Systems &amp; Apps | OnlyTruePerspective', 'rel="canonical" href="https://www.onlytrueperspective.tech/"', 'href="/archive"', 'href="/studio#digital"', 'href="/portal"'];
const zeroverseHomeMarkers = ['OnlyTruePerspective | $199 Starter Sites & Custom Websites', 'rel="canonical" href="https://www.onlytrueperspective.tech/"', '<base href="/zeroverse/universe/">', 'href="/launch?source=zeroverse-home&amp;service=starter-website#starter-order"', 'href="/start-project?source=zeroverse-home"', 'href="/classic"'];
const expectsZeroverse = process.env.OTP_SWEEP_EXPECT_HOME === 'zeroverse';
const publicTargets = [
  { name: 'vault-product', path: '/vault', kind: 'html', markers: ['Keep the music.', 'Make the record.', 'Requires iOS 18 or iPadOS 18 or later.', 'https://apps.apple.com/app/id6814101540', '/vault/launch.css?v=20261121-launch'] },
  { name: 'vault-privacy', path: '/vault/privacy', kind: 'html', markers: ['VAULT Privacy Policy', 'Device or iCloud backups'] },
  { name: 'vault-support', path: '/vault/support', kind: 'html', markers: ['VAULT Support', 'Back up before making changes'] },
  { name: 'vault-css', path: '/vault/launch.css?v=20261121-launch', kind: 'css', markers: ['prefers-reduced-motion', '.hero'] },
  { name: 'vault-js', path: '/vault/launch.js?v=20261121-preview-sync', kind: 'js', markers: ['transitionToken', 'artist-setup', 'aria-pressed', 'featureButtons'] },
  ...['app-icon', 'studio', 'player', 'library', 'signal', 'artist-setup', 'onboarding'].map((name) => ({ name: `vault-capture-${name}`, path: `/assets/vault/launch/${name}.png`, kind: 'png' })),
  { name: 'home', path: '/', kind: 'html', markers: expectsZeroverse ? zeroverseHomeMarkers : classicHomeMarkers },
  ...(expectsZeroverse ? [
    { name: 'classic-home-fallback', path: '/classic', kind: 'html', markers: classicHomeMarkers },
    { name: 'zeroverse-screening', path: '/zeroverse/universe/film-archive.html', kind: 'html', markers: ['Back to Studio Nebula', 'id="screen-film"'] },
    { name: 'zeroverse-starter', path: '/launch', kind: 'html', markers: ['$199'] },
    { name: 'zeroverse-starter-availability', path: '/api/launch/checkout-availability', kind: 'json', shape: (data) => data?.checkout_enabled === true && data?.status_code === 'active' }
  ] : []),
  { name: 'bookings', path: '/bookings', kind: 'html', markers: ['/bookings.css?v=20261205-three-paths-v1', '/bookings.js?v=20261206-reply-window-v1', 'canonical', 'Your next project starts here.', 'booking-entry-paths', 'planning-preference', 'service-selector', 'budget-guide-intro', 'booking-budget-options', 'data-quick-fit-preview', 'quick-fit-examples'] },
  { name: 'songwars', path: '/songwars', kind: 'html', markers: ['Song Wars Weekend', 'data-songwars-poster', 'discord.gg/Awk2b7RSW', 'rel="canonical" href="https://www.onlytrueperspective.tech/songwars"'] },
  { name: 'songwars-poster', path: '/assets/songwars/songwars-poster.jpg', kind: 'jpg' },
  { name: 'booking-alias', path: '/booking', kind: 'html', markers: ['/bookings.css', '/bookings.js'] },
  { name: 'book-alias', path: '/book', kind: 'html', markers: ['/bookings.css', '/bookings.js'] },
  { name: 'bookings-html', path: '/bookings.html', kind: 'html', markers: ['Your next project starts here.', '/bookings.css'] },
  { name: 'bookings-css', path: '/bookings.css?v=20261205-three-paths-v1', kind: 'css', markers: ['booking-page', 'package-grid', 'button.budget-range-card.is-selected', '.quick-budget-preview', '.quick-fit-icon svg', 'otpStarDrift 54s'] },
  { name: 'bookings-js', path: '/bookings.js?v=20261206-reply-window-v1', kind: 'js', markers: ['fetch(\'/api/bookings/config\'', 'fetch(\'/api/bookings/submit\'', 'function renderQuickBudgetPreview', 'Under $500 routes toward a Fast Lane', 'The Signal starts at $500'] },
  { name: 'booking-animated-logo', path: '/assets/otp-hero-centered.gif', kind: 'gif' },
  { name: 'booking-static-logo', path: '/assets/otp-hero-poster-frame.png', kind: 'png' },
  { name: 'primary-logo', path: '/assets/otp-logo-transparent.png', kind: 'png' },
  { name: 'app-icon', path: '/icon.png', kind: 'png' },
  { name: 'favicon-32', path: '/favicon-32x32.png', kind: 'png' },
  { name: 'apple-touch-icon', path: '/apple-touch-icon.png', kind: 'png' },
  { name: 'social-preview', path: '/og.jpg', kind: 'jpg' },
  { name: 'client-portal', path: '/portal', kind: 'html', markers: ['Client portal', 'Your project.', 'All in one place.', '/portal-entry.css', '/workspace-v2.css', '/portal.js'] },
  { name: 'client-portal-css', path: '/portal-entry.css', kind: 'css', markers: ['portal-entry-layout', 'portal-entry-capabilities'] },
  { name: 'client-portal-workspace-css', path: '/workspace-v2.css', kind: 'css', markers: ['portal-section-nav', 'prefers-reduced-motion'] },
  { name: 'client-portal-sections-js', path: '/portal-sections.js', kind: 'js', markers: ['createPortalSections', 'tablist'] },
  { name: 'client-portal-js', path: '/portal.js', kind: 'js', markers: ['extractToken', '/client/'] },
  { name: 'private-client-page', path: '/client/test-safe-portal-token', kind: 'html', markers: ['/client.css?v=20261112-client-workspace-v5', '/client.js?v=20261112-client-workspace-v5'] },
  { name: 'synthetic-portal-data-denied', path: '/api/client-portal/test-safe-portal-token', kind: 'json', expectedStatus: 404, shape: (payload) => payload?.ok === false && ['not_found', 'bad_portal_token'].includes(payload.errorCode), forbiddenMarkers: ['OTP Test Client', 'testFixture', 'SAFE E2E TEST FIXTURE'] },
  { name: 'private-client-css-legacy', path: '/client.css', kind: 'css', markers: ['portal-shell', 'portal-root', 'overflow-x: hidden'] },
  { name: 'private-client-js-legacy', path: '/client.js', kind: 'js', markers: ['/api/client-portal/', 'Locked until payment is saved'] },
  { name: 'private-client-css-v2', path: '/client.css?v=20261112-client-workspace-v5', kind: 'css', markers: ['portal-shell', 'portal-root', 'portal-v2-document-identity', 'portal-status-icon', 'document-pdf-action', 'overflow-x: hidden'] },
  { name: 'private-client-js-v2', path: '/client.js?v=20261112-client-workspace-v5', kind: 'js', markers: ['/api/client-portal/', 'createPortalSections', 'client-portal-v2-renderer.js?v=20261112-client-workspace-v5'] },
  { name: 'client-portal-utils', path: '/client-portal-utils.js?v=20261112-client-workspace-v5', kind: 'js', markers: ['normalizePortalPayload', 'businessName'] },
  { name: 'client-portal-v2-model', path: '/client-portal-v2.js?v=20261112-client-workspace-v5', kind: 'js', markers: ['profile', 'paid-receipt', 'documentFreshnessLabel'] },
  { name: 'client-portal-v2-renderer', path: '/client-portal-v2-renderer.js?v=20261112-client-workspace-v5', kind: 'js', markers: ["portalDocumentActionLink('View'", "portalDocumentActionLink('PDF'", 'Download PDF for'] },
  { name: 'synthetic-document-view-denied', path: '/api/client/portal/test-safe-portal-token/documents/invoice/view', kind: 'html', expectedStatus: 404, forbiddenMarkers: ['Safe test document', 'OTP Test Client'] },
  { name: 'synthetic-document-pdf-preview-denied', path: '/api/client/portal/test-safe-portal-token/documents/invoice/pdf?inline=1', kind: 'text', expectedStatus: 404, forbiddenMarkers: ['SAFE TEST DOCUMENT', 'OTP Test Client'] },
  { name: 'synthetic-document-pdf-download-denied', path: '/api/client/portal/test-safe-portal-token/documents/invoice/pdf', kind: 'text', expectedStatus: 404, forbiddenMarkers: ['SAFE TEST DOCUMENT', 'OTP Test Client'] },
  { name: 'portal-gate', path: '/portal-gate', kind: 'html', markers: ['portal', 'gate'] },
  { name: 'terminal-alias', path: '/terminal', kind: 'html', markers: ['postForm', 'admin-core.js'] },
  { name: 'terminal-shell', path: '/otp-terminal', kind: 'html', markers: ['postForm', 'magicBtn', 'admin-core.js', 'blog-enhancements.css', 'window.draftPostWithAI()', 'window.generateOpsDoc(\'Proposal\')'] },
  { name: 'admin-core-js', path: '/admin-core.js', kind: 'js', markers: ['window.draftPostWithAI', 'resetPostComposerState', 'window.generateOpsDoc'] },
  { name: 'insights', path: '/insights', kind: 'html', markers: ['insight-card', 'insight.html?slug='] },
  { name: 'insight', path: '/insight?slug=spooky-luh-ooky', kind: 'html', markers: ['post-content', 'back-to-vault'] },
  { name: 'privacy', path: '/privacy', kind: 'html' },
  { name: 'terms', path: '/terms', kind: 'html' },
  { name: 'archive', path: '/archive', kind: 'html', markers: ['/archive.css?v=20261112-floivation-newest-v1', '/archive.js?v=archive-gallery-v3-os-v2', '/archive-gallery.css?v=archive-gallery-v3', '/archive-gallery.js?v=archive-gallery-v3', 'data-project-id="floivation"', 'archive-project-newest', 'FLOIVATION'] },
  { name: 'archive-css', path: '/archive.css?v=20261112-floivation-newest-v1', kind: 'css', markers: ['.archive-project-newest', '.archive-case-study-card.is-featured'] },
  { name: 'archive-js', path: '/archive.js?v=archive-gallery-v3-os-v2', kind: 'js', markers: ["const order = ['floivation', 'hyh-architecture-design'", 'archive-project-newest'] },
  { name: 'public-navigation-js', path: '/public-shell.js?v=20261112-client-navigation-v1', kind: 'js', markers: ['Client Portal', 'Services', '/portal'] },
  { name: 'public-system-css', path: '/public-system.css?v=20261112-client-navigation-v1', kind: 'css', markers: ['public-light-drift 46s', 'public-light-drift 58s'] },
  { name: 'payment-success', path: '/payment-success', kind: 'html' },
  { name: 'api-health', path: '/api/health', kind: 'json', shape: (payload) => Boolean(payload && typeof payload.status === 'string' && payload.integrations) },
  { name: 'api-status', path: '/api/status', kind: 'json', shape: (payload) => Boolean(payload && typeof payload.status === 'string') },
  { name: 'bookings-config', path: '/api/bookings/config', kind: 'json', shape: (payload) => Boolean(payload && Array.isArray(payload.services) && payload.upload) }
];

function partitionPublicTargets(targets) {
  const defer = new Set(
    String(process.env.OTP_SWEEP_DEFER || '')
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean)
  );
  if (!defer.size) {
    return { active: targets, deferred: [] };
  }
  return {
    active: targets.filter((target) => !defer.has(target.name)),
    deferred: targets.filter((target) => defer.has(target.name))
  };
}

const adminTargets = [
  { name: 'admin-qa-sweep', path: '/api/admin/qa/sweep', kind: 'json', shape: (payload) => Boolean(payload && payload.success === true && payload.fixtures && payload.mutationPolicy) },
  { name: 'admin-knowledge-meta', path: '/api/admin/knowledge/meta', kind: 'json', shape: (payload) => Boolean(payload && typeof payload.success === 'boolean') },
  { name: 'admin-knowledge-files', path: '/api/admin/knowledge/files', kind: 'json', shape: (payload) => Boolean(payload && typeof payload.success === 'boolean') },
  { name: 'admin-docs-templates-status', path: '/api/admin/docs/templates/status', kind: 'json', shape: (payload) => Boolean(payload && typeof payload.success === 'boolean') },
  { name: 'schema-migration', path: '/api/schema-migration', kind: 'text', markers: ['CREATE TABLE', 'ALTER TABLE'] }
];

// Isolated QA disables the legacy direct-Supabase writer, so these routes must fail closed there.
// Only honoured against the protected QA Preview; Production sweeps always require HTTP 200.
const QA_PREVIEW_HOST = 'otp-site-git-feature-nexus-only-true-perspective.vercel.app';
const DIRECT_DB_ADMIN_TARGETS = new Set(['admin-knowledge-meta', 'admin-knowledge-files', 'admin-docs-templates-status']);
const qaDirectDbDisabled = process.env.OTP_SWEEP_QA_DIRECT_DB_DISABLED === '1'
  && (() => { try { return new URL(BASE_URL).hostname === QA_PREVIEW_HOST; } catch (_) { return false; } })();
// The fixed, isolated feature/nexus QA deployment intentionally serves its
// existing booking shell. Keep its full older UI assertions and all admin
// checks. Production continues to require all new release markers.
const legacyBookingsKey = '20261112-budget-fit-preview-v2';
const effectivePublicTargets = qaDirectDbDisabled
  ? publicTargets.map((target) => {
    // Protected QA deliberately retains its original Archive bundle.
    if (target.name === 'archive') {
      return { ...target, markers: target.markers.filter(marker => !marker.startsWith('/archive-gallery.')).map(marker => marker.replace('archive.js?v=archive-gallery-v3-os-v2', 'archive.js?v=20261112-floivation-newest-v1')) };
    }
    if (target.name === 'archive-js') {
      return { ...target, path: target.path.replace('archive.js?v=archive-gallery-v3-os-v2', 'archive.js?v=20261112-floivation-newest-v1') };
    }
    if (target.name === 'home') {
      return { ...target, markers: target.markers.map(marker => marker === 'Websites, Booking Systems &amp; Apps | OnlyTruePerspective' ? 'OnlyTruePerspective | Rhode Island Creative Technology &amp; Media Studio' : marker) };
    }
    // The permanent QA site intentionally keeps its older VAULT copy.
    if (target.name === 'vault-product') {
      return {
        ...target,
        markers: target.markers.map((marker) => marker === 'Requires iOS 18 or iPadOS 18 or later.'
          ? 'Ready for iOS 26.'
          : marker)
      };
    }
    if (target.name === 'bookings') {
      return {
        ...target,
        markers: target.markers
          .filter((marker) => !['booking-entry-paths', 'planning-preference'].includes(marker))
          .map((marker) => marker.replace(/20261205-three-paths-v1|20261206-reply-window-v1/g, legacyBookingsKey))
      };
    }
    if (target.name === 'bookings-css' || target.name === 'bookings-js') {
      return { ...target, path: target.path.replace(/20261205-three-paths-v1|20261206-reply-window-v1/g, legacyBookingsKey) };
    }
    return target;
  })
  : publicTargets;
const effectiveAdminTargets = qaDirectDbDisabled
  ? adminTargets.map((target) => (DIRECT_DB_ADMIN_TARGETS.has(target.name)
    ? {
      ...target,
      expectedStatus: 503,
      shape: (payload) => Boolean(payload && payload.success === false && payload.message === 'Database Admin Interface Offline')
    }
    : target))
  : adminTargets;

async function main() {
  const { active, deferred } = partitionPublicTargets(effectivePublicTargets);
  const sweep = await runSweep({
    baseUrl: BASE_URL,
    schema: 'otp-prod-full-sweep-v2',
    publicTargets: active,
    adminTargets: effectiveAdminTargets,
    browserSmoke: process.env.OTP_SWEEP_HTTP_ONLY !== '1',
    token: TOKEN
  });

  if (process.env.OTP_SWEEP_REQUIRE_ADMIN === '1' && !sweep.adminAuth.configured) {
    sweep.ok = false;
    if (!sweep.errors.includes('Authenticated sweep is required but no QA admin credential was available.')) {
      sweep.errors.push('Authenticated sweep is required but no QA admin credential was available.');
    }
  }

  if (process.env.OTP_SWEEP_HTTP_ONLY === '1') {
    sweep.skipped.push('terminal-browser-smoke');
    sweep.warnings.push('HTTP-only sweep: authenticated browser smoke intentionally omitted.');
  }

  if (deferred.length) {
    sweep.skipped.push(...deferred.map((target) => target.name));
    sweep.warnings.push(
      `Deferred pre-live public checks until after deploy: ${deferred.map((target) => target.name).join(', ')}`
    );
  }

  console.log(JSON.stringify(sweep, null, 2));
  if (!sweep.ok) process.exit(1);
}

main().catch((error) => {
  console.error(JSON.stringify({
    schema: 'otp-prod-full-sweep-v2',
    ok: false,
    baseUrl: BASE_URL,
    publicChecks: [],
    adminChecks: [],
    warnings: [],
    errors: [short(error?.message || error)],
    skipped: []
  }, null, 2));
  process.exit(1);
});

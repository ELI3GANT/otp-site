/* eslint-disable no-console */
const QA_PREVIEW_URL = 'https://otp-site-git-feature-nexus-only-true-perspective.vercel.app';
const QA_OS_PREVIEW_HOST = 'otp-os-git-feature-nexus-only-true-perspective.vercel.app';
const { vercelProtectedRequest } = require('./vercel_protected_request');

const passcode = String(
  process.env.OTP_SWEEP_ADMIN_PASSCODE ||
  process.env.OTP_SANDBOX_ADMIN_PASSCODE ||
  process.env.OTP_SITE_ADMIN_PASSCODE ||
  process.env.OTP_ADMIN_PASSCODE ||
  process.env.ADMIN_PASSCODE ||
  ''
).trim();
// Approved CI fallback: a short-lived admin JWT signed with the Preview-scoped
// JWT_SECRET (same mechanism documented for GitHub Actions). Vercel Secret-typed
// passcodes cannot be pulled locally; the signed token is never printed.
const adminToken = String(process.env.OTP_SWEEP_ADMIN_TOKEN || process.env.OTP_ADMIN_TOKEN || '').trim();
const jwtLike = adminToken.split('.').length === 3;
if (!passcode && !jwtLike) {
  console.error('Protected QA sweep requires the feature/nexus Preview admin credential (passcode or signed admin JWT).');
  process.exit(1);
}

const suppliedBase = String(process.env.OTP_SWEEP_BASE_URL || '').replace(/\/+$/, '');
if (suppliedBase && suppliedBase !== QA_PREVIEW_URL) {
  console.error('QA sweep refused: target must be the permanent protected feature/nexus Preview.');
  process.exit(1);
}

process.env.OTP_SWEEP_BASE_URL = QA_PREVIEW_URL;
process.env.OTP_SWEEP_ADMIN_PASSCODE = passcode;
process.env.OTP_SWEEP_REQUIRE_ADMIN = '1';
process.env.OTP_SWEEP_HTTP_ONLY = '1';
process.env.OTP_VERCEL_CLI_PROTECTED_REQUESTS = '1';

async function main() {
  let readiness;
  try {
    const response = vercelProtectedRequest(`${QA_PREVIEW_URL}/api/qa/readiness`);
    readiness = response.status === 200 ? JSON.parse(response.text) : null;
  } catch (_) {}

  const backend = readiness?.backend || {};
  const safe = readiness?.ok === true
    && readiness.environment === 'preview'
    && readiness.siteStripeMode === 'test'
    && readiness.directSupabaseEnabled === false
    && readiness.upstreamHost === QA_OS_PREVIEW_HOST
    && backend.ok === true
    && backend.environment === 'sandbox'
    && backend.supabaseProjectRef === 'tybgpykqaqaeoghdvpet'
    && backend.stripeMode === 'test'
    && backend.databaseReadOnlyCheck === 'passed';

  if (!safe) {
    console.error('QA sweep refused: protected Preview readiness did not confirm isolated QA Supabase, Stripe Test mode, and read-only database access.');
    process.exitCode = 1;
    return;
  }

  process.env.OTP_SWEEP_QA_DIRECT_DB_DISABLED = '1';
  console.log('Protected QA readiness passed; starting authenticated read-only Preview sweep.');
  require('./prod_full_sweep');
}

main().catch(() => {
  console.error('QA sweep failed before completion.');
  process.exitCode = 1;
});

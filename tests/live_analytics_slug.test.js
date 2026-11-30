/**
 * QA-only live check: malformed analytics slugs must be rejected before any writer.
 * Restricted to the protected permanent QA Preview; never posts to Production.
 */

const { vercelProtectedRequest } = require('../scripts/vercel_protected_request');

(async () => {
    const base = (process.env.LIVE_API_URL || '').replace(/\/$/, '');
    if (!base) {
        console.log('⏭️  Live analytics slug test skipped (set LIVE_API_URL to enable)');
        process.exit(0);
        return;
    }

    const target = new URL(base);
    if (target.protocol !== 'https:' || target.hostname !== 'otp-site-git-feature-nexus-only-true-perspective.vercel.app') {
        console.error('❌ Live analytics checks are restricted to the protected feature/nexus QA Preview.');
        process.exit(1);
        return;
    }

    const url = `${base}/api/analytics/view`;
    try {
        const bad = vercelProtectedRequest(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug: 'x<y>' }),
        });
        if (bad.status !== 400) {
            console.error(`❌ Invalid slug: expected HTTP 400, got ${bad.status}: ${bad.text.slice(0, 200)}`);
            process.exit(1);
            return;
        }

        console.log('✅ QA analytics malformed-slug rejection passed; no valid-format view was posted.');
    } catch (e) {
        console.error('❌ Live analytics slug test failed:', e.message);
        process.exit(1);
    }
})();

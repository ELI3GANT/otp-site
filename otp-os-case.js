'use strict';

module.exports = () => `<a class="project-back os-back" href="/archive">← All projects</a>
<section class="os-hero" aria-labelledby="os-title">
  <div class="os-hero-copy">
    <div class="os-kicker"><span class="os-dot"></span> OTP OS <span class="os-divider"></span> Internal systems</div>
    <h1 id="os-title">From the first inquiry to final delivery.</h1>
    <p>We built one place to track client work, prepare agreements, record payments, and hand off the finished project.</p>
    <div class="os-actions"><a class="project-action" href="#the-workflow">See how it works <span aria-hidden="true">↓</span></a><a class="project-action project-action-secondary" href="/bookings?source=archive-otpos&amp;service=business-systems">Build a system like this <span aria-hidden="true">↗︎</span></a></div>
  </div>
  <figure class="os-cover"><div class="os-cover-frame"><img src="/assets/otp-os-case/cover-v2.jpg" width="1440" height="840" alt="OTP OS client workspace with a close-up of the real sample dashboard against graphite and violet artwork" fetchpriority="high"></div><figcaption><span>OTP OS · Client workspace</span><span>Sample data</span></figcaption></figure>
</section>
<section class="os-context" aria-label="Case study at a glance"><div><span>01 / The problem</span><p>Leads, approvals, and project files are hard to track across separate tools.</p></div><div><span>02 / What we built</span><p>A connected workflow for OTP’s team and a private workspace for clients.</p></div><div><span>03 / Why it matters</span><p>See what’s done, what’s due, and who needs to act next.</p></div></section>
<section class="os-section" id="the-workflow" aria-labelledby="flow-title">
  <p class="project-label">01 / The workflow</p><h2 id="flow-title">Four steps. One clear handoff.</h2>
  <div class="os-steps">
    <details open><summary><span class="os-num">01</span><svg aria-hidden="true"><use href="#os-inbox"/></svg><strong>Intake</strong></summary><p>Capture the request and turn it into a lead with project context.</p></details>
    <details open><summary><span class="os-num">02</span><svg aria-hidden="true"><use href="#os-doc"/></svg><strong>Agreement</strong></summary><p>Prepare the scope and documents for review and signature.</p></details>
    <details open><summary><span class="os-num">03</span><svg aria-hidden="true"><use href="#os-card"/></svg><strong>Payment</strong></summary><p>Record payment status so the team knows what’s been paid and what’s still due.</p></details>
    <details open><summary><span class="os-num">04</span><svg aria-hidden="true"><use href="#os-box"/></svg><strong>Delivery</strong></summary><p>Give clients one place for project updates, files, and next steps.</p></details>
  </div>
  <svg class="os-symbols" aria-hidden="true" width="0" height="0"><symbol id="os-inbox" viewBox="0 0 24 24"><path d="M3 13 6 5h12l3 8v6H3zM3 13h5l2 2h4l2-2h5"/></symbol><symbol id="os-doc" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/></symbol><symbol id="os-card" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 15h4"/></symbol><symbol id="os-box" viewBox="0 0 24 24"><path d="m12 3 8 4v10l-8 4-8-4V7zm0 18V11m-8-4 8 4 8-4"/></symbol></svg>
</section>
<section class="os-section os-split" aria-labelledby="workspace-title"><div><p class="project-label">02 / Inside the build</p><h2 id="workspace-title">What the client sees.</h2><p>Project status and the next action up front. Files, billing, and updates within reach.</p><p class="os-sample-note project-status-note">This is the real read-only sample interface with fictional records. Live client workspaces are private.</p><details class="os-details"><summary>Technical details</summary><p>OTP designed and built the workflow and client workspace, including intake, document generation, and payment-status updates. Node.js, Express, Supabase, Stripe, and Vercel.</p></details></div><figure class="os-screenshot"><a href="/assets/otp-os-case/client-workspace.jpg" target="_blank" rel="noopener" aria-label="Open full-size sample workspace image"><img src="/assets/otp-os-case/client-workspace.jpg" width="1152" height="760" loading="lazy" alt="Read-only OTP OS demo with a fictional Northstar Studio project, status, and next step"></a><figcaption>Read-only workspace · Tap to enlarge ↗︎</figcaption></figure></section>
<section class="os-contact" aria-labelledby="os-contact-title"><div><p class="project-label">Built around the way you work</p><h2 id="os-contact-title">What part of your workflow needs a fix?</h2><p>Start with one bottleneck: onboarding, billing, or delivery. We’ll scope it from there.</p></div><a class="project-action" href="/bookings?source=archive-otpos&amp;service=business-systems">Talk through your workflow <span aria-hidden="true">↗︎</span></a></section>
<nav class="os-next" aria-label="More work"><a href="/archive">← Back to Archive</a><a href="/projects/otp-fixline">Next project · OTP FIXLINE ↗︎</a></nav>
`;

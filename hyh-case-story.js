'use strict';

module.exports = () => `<a class="project-back hyh-back" href="/archive">← All projects</a>
<section class="hyh-hero" aria-labelledby="hyh-title">
 <header class="hyh-copy">
  <p class="project-label">Client work <span aria-hidden="true">/</span> Website redesign</p>
  <p class="hyh-client">HYH Architecture &amp; Design</p>
  <h1 id="hyh-title">A better frame for the work.</h1>
  <p class="hyh-lead">We rebuilt HYH’s website around its architecture and visualization work, with a clearer way to browse projects and start a conversation.</p>
  <a class="project-action project-action-secondary" href="#changes">See what changed <span aria-hidden="true">↓</span></a>
 </header>
 <div class="hyh-compare" aria-label="Compare HYH’s previous website and the OTP rebuild">
  <div class="hyh-compare-head"><span><b></b> Homepage comparison</span><span>Original captures</span></div>
  <div class="hyh-stage project-comparison">
   <img width="1600" height="869" src="/assets/hyh-otp-rebuild.jpg" alt="OTP’s rebuilt HYH homepage: cinematic architectural drawing with a clear navigation and project-start button" fetchpriority="high">
   <img class="hyh-before" width="1600" height="816" src="/assets/hyh-previous-website.jpg" alt="Previous HYH homepage before OTP’s redesign">
   <span class="hyh-divider" aria-hidden="true"></span>
  </div>
  <div class="hyh-control" hidden>
   <div class="hyh-presets" aria-label="Comparison view">
    <button type="button" data-position="100" aria-pressed="false">Before</button>
    <button type="button" data-position="48" aria-pressed="true">Split</button>
    <button type="button" data-position="0" aria-pressed="false">After</button>
   </div>
   <label class="hyh-range"><span>Drag to compare</span><input type="range" min="0" max="100" value="48" aria-label="Amount of the original homepage shown"></label>
  </div>

  <div class="hyh-open"><a href="/assets/hyh-previous-website.jpg" target="_blank" rel="noopener">Open original ↗︎</a><a href="/assets/hyh-otp-rebuild.jpg" target="_blank" rel="noopener">Open rebuild ↗︎</a></div>
 </div>
</section>
<section class="hyh-section" id="changes" aria-labelledby="hyh-changes"><p class="project-label">01 / The redesign</p><h2 id="hyh-changes">What changed.</h2><div class="hyh-grid">
 <article><span>01 / First impression</span><h3>The work leads.</h3><p>A full-width architecture visual and a focused headline replace the quieter opening.</p></article>
 <article><span>02 / Explore</span><h3>Less hunting.</h3><p>Portfolio, visualization, and services get distinct places in the navigation.</p></article>
 <article><span>03 / Next step</span><h3>A clearer way in.</h3><p>“Start a Project” gives interested visitors a direct next step.</p></article>
</div></section>
<section class="hyh-takeaway" aria-labelledby="hyh-takeaway-title"><div><p class="project-label">02 / The takeaway</p><h2 id="hyh-takeaway-title">Make the quality of the work obvious.</h2></div><div><p>A portfolio site should help visitors understand what a studio makes, find work like their own project, and know how to get in touch.</p><details><summary>Project scope &amp; evidence</summary><p class="project-status-note">OTP handled visual direction, homepage copy, navigation, portfolio structure, responsive layout, and calls to action. These are original desktop captures; no traffic or conversion lift is claimed.</p></details></div></section>
<section class="hyh-contact" aria-labelledby="hyh-cta"><div><p class="project-label">Your website</p><h2 id="hyh-cta">Good work. Site not showing it?</h2><p>Tell us what you’d change. We’ll help you scope the fix.</p></div><a class="project-action" href="/bookings?source=archive-hyh&amp;service=website-business-fix">Get a site fix quote <span aria-hidden="true">↗︎</span></a></section>
<nav class="hyh-next" aria-label="More projects"><a href="/archive">← Back to Archive</a><a href="/projects/floivation">Next case study · FLOIVATION ↗︎</a></nav>
`;

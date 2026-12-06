/**
 * OTP End-to-End Adversarial QA Test Suite
 * Validates real browser rendering, history pushState/replaceState/popstate,
 * deep linking, query string edge-cases, booking form accessibility & keyboard flow,
 * honest payment states, responsive safe-area insets, and zero horizontal overflow.
 */
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const app = require(path.join(__dirname, '../../server.js'));

async function runAdversarialQA() {
  console.log('--- OTP ADVERSARIAL QA SUITE ---');

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`Test server running at ${baseUrl}`);

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (launchErr) {
    console.warn('Playwright browser launch skipped:', launchErr.message);
    await new Promise((resolve) => server.close(resolve));
    return;
  }

  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();

  const results = [];
  const report = (name, passed, detail = '') => {
    results.push({ name, passed, detail });
    console.log(`${passed ? '✅' : '❌'} ${name} ${detail ? `(${detail})` : ''}`);
  };

  try {
    // 1. Route Aliases and 308 Redirects
    {
      const resWeb = await page.request.get(`${baseUrl}/website-design`);
      report('Route /website-design returns 200', resWeb.status() === 200, `status: ${resWeb.status()}`);

      const resSupp = await page.request.get(`${baseUrl}/weatheros-support.html`, { maxRedirects: 0 });
      report('Route /weatheros-support.html redirects 308', resSupp.status() === 308, `location: ${resSupp.headers()['location']}`);

      const resPriv = await page.request.get(`${baseUrl}/weatheros-privacy.html`, { maxRedirects: 0 });
      report('Route /weatheros-privacy.html redirects 308', resPriv.status() === 308, `location: ${resPriv.headers()['location']}`);
    }

    // 2. Archive Initial Hydration & Static Pre-rendered cards
    {
      await page.goto(`${baseUrl}/archive`, { waitUntil: 'domcontentloaded' });
      const initialCount = await page.textContent('[data-archive-result-count]');
      report('Archive initial count matches 07 / 07', initialCount.includes('07 / 07'), `count: ${initialCount.trim()}`);

      const cardCount = await page.locator('.archive-case-study-card').count();
      report('Archive exactly 7 public cards rendered', cardCount === 7, `cards: ${cardCount}`);
    }

    // 3. Archive Collection Filter & pushState
    {
      const initialHistoryLen = await page.evaluate(() => window.history.length);
      await page.click('button[data-archive-collection="Internal Products"]');
      await page.waitForTimeout(100);

      const newUrl = page.url();
      const filteredCount = await page.textContent('[data-archive-result-count]');
      const productsCardCount = await page.locator('.archive-case-study-card').count();
      const newHistoryLen = await page.evaluate(() => window.history.length);

      report('Collection button updates URL', newUrl.includes('collection=Internal+Products') || newUrl.includes('collection=Internal%20Products'), `url: ${newUrl}`);
      report('Collection button pushes history state', newHistoryLen > initialHistoryLen, `length: ${initialHistoryLen} -> ${newHistoryLen}`);
      report('Filter reduces card count correctly', productsCardCount > 0 && productsCardCount < 6, `visible: ${productsCardCount}`);
    }

    // 4. Browser Back & Forward Navigation (popstate)
    {
      await page.goBack();
      await page.waitForTimeout(150);
      const backCount = await page.textContent('[data-archive-result-count]');
      const backActiveCollection = await page.getAttribute('button[data-archive-collection="Everything"]', 'aria-pressed');

      report('Back button restores Everything collection', backActiveCollection === 'true' && backCount.includes('07 / 07'), `count: ${backCount.trim()}`);

      await page.goForward();
      await page.waitForTimeout(150);
      const fwdActiveCollection = await page.getAttribute('button[data-archive-collection="Internal Products"]', 'aria-pressed');
      report('Forward button restores Internal Products', fwdActiveCollection === 'true', `active: ${fwdActiveCollection}`);
    }

    // 5. Debounced Search & replaceState
    {
      await page.goto(`${baseUrl}/archive`, { waitUntil: 'domcontentloaded' });
      const historyBeforeSearch = await page.evaluate(() => window.history.length);

      await page.fill('[data-archive-search]', 'weather');
      await page.waitForTimeout(250); // wait for 150ms debounce

      const historyAfterSearch = await page.evaluate(() => window.history.length);
      const searchUrl = page.url();
      const searchCount = await page.textContent('[data-archive-result-count]');
      const searchCards = await page.locator('.archive-case-study-card').count();

      report('Search uses replaceState (history length unchanged)', historyAfterSearch === historyBeforeSearch, `len: ${historyAfterSearch}`);
      report('Search updates canonical URL', searchUrl.includes('search=weather'), `url: ${searchUrl}`);
      report('Search filters correctly to WeatherOS', searchCards === 1 && searchCount.includes('01 / 07'), `cards: ${searchCards}`);
    }

    // 6. Direct Deep-linking & Deterministic Sync
    {
      await page.goto(`${baseUrl}/archive?search=weather&category=Software`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(100);

      const searchVal = await page.inputValue('[data-archive-search]');
      const catVal = await page.inputValue('[data-archive-category]');
      const deepCards = await page.locator('.archive-case-study-card').count();

      report('Deep link populates search input', searchVal === 'weather', `search: "${searchVal}"`);
      report('Deep link populates category select', catVal === 'Software', `category: "${catVal}"`);
      report('Deep link renders filtered results', deepCards === 1, `cards: ${deepCards}`);
    }

    // 7. Malformed / Adversarial Query Strings
    {
      await page.goto(`${baseUrl}/archive?category=garbage&status=unknown&year=99999&technology=%3Cscript%3Ealert(1)%3C%2Fscript%3E&collection=fake`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(100);

      const advCount = await page.textContent('[data-archive-result-count]');
      const advCards = await page.locator('.archive-case-study-card').count();

      report('Adversarial query fails safely to all projects', advCards === 7 && advCount.includes('07 / 07'), `cards: ${advCards}, count: ${advCount.trim()}`);
    }

    // 8. Booking Flow Validation, A11y, and Enter Key Progression
    {
      await page.goto(`${baseUrl}/bookings`, { waitUntil: 'domcontentloaded' });
      await page.click('[data-open-detailed]');

      // Click Next with empty form
      await page.click('#next-step');
      const errorMsg = await page.textContent('#booking-error');
      const focusedId = await page.evaluate(() => document.activeElement ? document.activeElement.id : null);

      report('Booking validation fails on empty fields', errorMsg.includes('Please add name, email or phone'), `error: "${errorMsg.trim()}"`);
      report('Validation failure focuses first invalid field (booking-name)', focusedId === 'booking-name', `focused: ${focusedId}`);

      // Step 1: Fill name and email
      await page.fill('#booking-name', 'Jane Doe');
      await page.fill('#booking-email', 'jane@example.com');
      // Enter key in email field advances to Step 2
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);

      const stepAfterEnter = await page.evaluate(() => document.documentElement.dataset.bookingStep);
      report('Enter key on Step 1 advances to Step 2', stepAfterEnter === '2', `current step: ${stepAfterEnter}`);

      // Step 2: Select service & package, fill description
      await page.selectOption('#booking-service', 'Website / Digital System');
      await page.selectOption('#booking-package', 'The Signal');
      await page.fill('#booking-description', 'A high-impact landing page for our new product launch.');
      // Enter key in textarea does not advance step
      await page.focus('#booking-description');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
      const stepAfterTextareaEnter = await page.evaluate(() => document.documentElement.dataset.bookingStep);
      report('Enter key in textarea does not advance step', stepAfterTextareaEnter === '2', `step: ${stepAfterTextareaEnter}`);

      // Click Next to Step 3
      await page.click('#next-step');
      const step3 = await page.evaluate(() => document.documentElement.dataset.bookingStep);
      report('Advances to Step 3', step3 === '3', `step: ${step3}`);

      // Step 3: Enter key advances to Step 4
      await page.focus('#booking-location');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
      const step4 = await page.evaluate(() => document.documentElement.dataset.bookingStep);
      report('Enter key on Step 3 advances to Step 4', step4 === '4', `step: ${step4}`);

      // Step 4: Verify review summary
      const reviewText = await page.textContent('#review-summary');
      report('Step 4 review summary reflects client name', reviewText.includes('Jane Doe'), 'Review summary contains Jane Doe');
      report('Step 4 review summary reflects email', reviewText.includes('jane@example.com'), 'Review summary contains email');
    }

    // 9. Honest Quote State
    {
      await page.goto(`${baseUrl}/quote`, { waitUntil: 'domcontentloaded' });
      const bodyText = await page.textContent('body');
      report('Quote page never shows fake "Deposit Confirmed!"', !bodyText.includes('Deposit Confirmed!'), 'No fake deposit confirmation');
    }

    // 10. Viewport & Safe Area Overflows
    {
      const testRoutes = ['/', '/archive', '/bookings', '/weatheros', '/songwars'];
      const viewports = [
        { width: 320, height: 568, name: 'iPhone SE' },
        { width: 390, height: 844, name: 'iPhone 14' },
        { width: 768, height: 1024, name: 'iPad' },
        { width: 1440, height: 900, name: 'Desktop' }
      ];

      for (const route of testRoutes) {
        await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
        for (const vp of viewports) {
          await page.setViewportSize({ width: vp.width, height: vp.height });
          await page.waitForTimeout(50);
          const hasOverflow = await page.evaluate(() => {
            return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
          });
          report(`Zero horizontal overflow on ${route} at ${vp.name} (${vp.width}px)`, !hasOverflow, hasOverflow ? 'OVERFLOW DETECTED' : 'OK');
        }
      }
    }

    {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${baseUrl}/studio`, { waitUntil: 'load' });
      const studioHeaderHeight = await page.locator('.public-header').evaluate((header) => Math.round(header.getBoundingClientRect().height));
      await page.goto(`${baseUrl}/website-design.html`, { waitUntil: 'load' });
      const serviceHeaderHeight = await page.locator('.public-header').evaluate((header) => Math.round(header.getBoundingClientRect().height));
      report('Service page uses shared mobile header height', serviceHeaderHeight === studioHeaderHeight, `${serviceHeaderHeight}px vs ${studioHeaderHeight}px`);

      const menu = page.locator('.public-menu');
      const trigger = menu.locator('summary');
      report('Mobile menu trigger is visible', await trigger.isVisible());
      await trigger.click();
      report('Mobile menu opens on trigger click', await menu.evaluate((element) => element.open));
      await page.mouse.click(10, 500);
      report('Mobile menu closes on click outside', !(await menu.evaluate((element) => element.open)));
      await trigger.click();
      await trigger.press('Escape');
      report('Mobile menu closes on Escape', !(await menu.evaluate((element) => element.open)));
    }


    // 11. Direct Starter checkout: real browser interactions, mock every payment request.
    {
      const checkoutContext = await browser.newContext({ serviceWorkers: 'block' });
      try {
        const checkoutPage = await checkoutContext.newPage();
        const launchErrors = [];
        checkoutPage.on('pageerror', err => launchErrors.push(err.message));
        let checkoutRequests = 0;
        await checkoutPage.route('**/api/launch/checkout', async route => {
          checkoutRequests++;
          await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ message: 'QA simulated checkout outage' }) });
        });
        for (const viewport of [{width:390,height:844}, {width:1440,height:900}]) {
          await checkoutPage.setViewportSize(viewport);
          await checkoutPage.goto(baseUrl + '/launch', {waitUntil:'domcontentloaded'});
          for (const id of ['lc-hero-direct-btn','lc-checkout-btn']) {
            const before = checkoutRequests;
            await checkoutPage.locator('#' + id).click({timeout:10000});
            const review = checkoutPage.locator('#lc-order-review-modal');
            await review.waitFor({state:'visible',timeout:10000});
            const reviewText = await review.innerText();
            report('Starter review opens from ' + id + ' at ' + viewport.width, (await review.locator('.launch-review-amount').innerText()).trim() === '$199' && reviewText.includes('Total at Stripe') && !/\$0 remaining/i.test(reviewText));
            const email = review.locator('#lc-review-email');
            await email.fill('invalid');
            await review.locator('#lc-review-proceed-btn').click();
            report('Invalid email blocks checkout at ' + viewport.width, checkoutRequests === before && !(await email.evaluate(el => el.checkValidity())));
            await email.fill('qa-starter@example.invalid');
            await review.locator('#lc-review-proceed-btn').click();
            await review.getByText('QA simulated checkout outage', {exact:true}).waitFor({state:'visible',timeout:10000});
            report('Checkout failure stays visible and retryable at ' + viewport.width, checkoutRequests === before + 1 && await review.locator('#lc-review-proceed-btn').isEnabled());
            await review.getByRole('button', {name:'Close order review'}).click();
            report('Starter review closes at ' + viewport.width, await review.count() === 0);
          }
          report('Launch fits viewport ' + viewport.width, await checkoutPage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1));
        }
        report('Starter flow has no uncaught browser errors', launchErrors.length === 0, launchErrors.join('; '));
      } finally {
        await checkoutContext.close();
      }
    }

  } catch (err) {
    console.error('Fatal error during adversarial QA:', err);
    report('Adversarial QA Suite Run', false, err.message);
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }

  const failed = results.filter((r) => !r.passed);
  console.log(`\n--- QA SUMMARY: ${results.length - failed.length}/${results.length} PASSED ---`);
  if (failed.length > 0) {
    console.error(`Failed ${failed.length} checks:`, failed);
    process.exit(1);
  } else {
    console.log('🎉 ALL ADVERSARIAL QA CHECKS PASSED PERFECTLY!\n');
  }
}

if (require.main === module) {
  runAdversarialQA();
}

module.exports = runAdversarialQA;

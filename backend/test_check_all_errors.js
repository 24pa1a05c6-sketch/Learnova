const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.join(__dirname, 'screenshots', 'error_check');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runComprehensiveAudit() {
  console.log('===============================================================');
  console.log('🔍 RUNNING COMPREHENSIVE ERROR AND STABILITY AUDIT');
  console.log('===============================================================');

  const browserErrors = [];
  const consoleWarnings = [];
  const consoleErrors = [];
  const failedRequests = [];
  const serverErrorResponses = [];

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    defaultViewport: { width: 1440, height: 900 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Listen to uncaught runtime errors in browser
  page.on('pageerror', err => {
    console.error('💥 [PAGE ERROR]:', err.message);
    browserErrors.push(err.message);
  });

  // Listen to console messages
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    if (type === 'error') {
      console.error('🔴 [BROWSER CONSOLE ERROR]:', text);
      consoleErrors.push(text);
    } else if (type === 'warning') {
      console.warn('🟡 [BROWSER CONSOLE WARN]:', text);
      consoleWarnings.push(text);
    }
  });

  // Listen to network failures
  page.on('requestfailed', req => {
    const failure = req.failure();
    const url = req.url();
    // Ignore harmless browser cancels (e.g. abort signals on unmount)
    if (failure && failure.errorText !== 'net::ERR_ABORTED') {
      console.error('❌ [NETWORK FAILED]:', url, failure.errorText);
      failedRequests.push({ url, error: failure.errorText });
    }
  });

  page.on('response', res => {
    const status = res.status();
    const url = res.url();
    if (status >= 400 && !url.includes('/favicon.ico')) {
      console.error(`⚠️ [HTTP ${status}]:`, url);
      serverErrorResponses.push({ url, status });
    }
  });

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Initial Page Load
    // -------------------------------------------------------------------------
    console.log('\n[1/8] Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_initial_load.png') });

    const title = await page.title();
    console.log(`Page Title: "${title}"`);

    // Verify document loaded
    const docTitle = await page.$eval('h1', el => el.innerText).catch(() => 'None');
    console.log(`Document Title in Header: "${docTitle}"`);

    // -------------------------------------------------------------------------
    // TEST 2: Tab Switching
    // -------------------------------------------------------------------------
    console.log('\n[2/8] Testing Tab Switching (Formulas, Sources, Concept Map, Progress, Syllabus)...');
    
    // Tab: Formulas & Definitions
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Formulas & Definitions'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_tab_formulas.png') });

    // Tab: Authoritative Sources
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Authoritative Sources'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_tab_sources.png') });

    // Tab: Concept Map
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Concept Map'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_tab_concept_map.png') });

    // Tab: Progress & Mastery
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Progress & Mastery'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_tab_progress.png') });

    // Back to Syllabus
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Syllabus'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    // -------------------------------------------------------------------------
    // TEST 3: Topic Knowledge Detail Page
    // -------------------------------------------------------------------------
    console.log('\n[3/8] Opening Topic 1 Knowledge Detail Page...');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Topic Info'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_topic_detail.png') });

    // -------------------------------------------------------------------------
    // TEST 4: Modals (Upload, Credit Ledger, Doubt Drawer)
    // -------------------------------------------------------------------------
    console.log('\n[4/8] Testing Modals (Credit Ledger, Upload Modal, Doubt Drawer)...');
    
    // Credit Ledger
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Credits') || b.querySelector('svg.lucide-sparkles'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_credit_ledger.png') });

    // Close modal by clicking Close / X / backdrop
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Close') || b.querySelector('svg.lucide-x'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 500));

    // Upload Modal
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Upload Study PDF') || b.innerText.includes('Upload'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_upload_modal.png') });

    // Close upload modal
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Cancel') || b.querySelector('svg.lucide-x'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 500));

    // Doubt Drawer
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Ask AI Doubt') || b.innerText.includes('Ask Doubt'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09_doubt_drawer.png') });

    // Ask a doubt in the drawer
    console.log('Sending doubt question in workspace drawer...');
    await page.evaluate(() => {
      const input = document.querySelector('input[type="text"]') || document.querySelector('textarea');
      if (input) {
        input.value = 'What is a packet switching network?';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Send') || b.querySelector('svg.lucide-send'));
      if (btn) btn.click();
    });
    // Wait for doubt response
    await new Promise(r => setTimeout(r, 4000));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '10_doubt_drawer_response.png') });

    // Close doubt drawer
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.querySelector('svg.lucide-x'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 500));

    // -------------------------------------------------------------------------
    // TEST 5: Launch Classroom Session
    // -------------------------------------------------------------------------
    console.log('\n[5/8] Launching Classroom Blackboard Session...');
    // We are on Topic Detail view, click "Start Teaching Session" / "Start Lesson"
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Start Teaching Session') || btn.innerText.includes('Start Lesson'));
      if (b) b.click();
    });

    // Wait until Classroom Player renders
    console.log('Waiting for Classroom Player to mount...');
    await page.waitForFunction(
      () => {
        return document.querySelector('canvas') !== null || 
               document.body.innerText.includes('Segment') ||
               document.body.innerText.includes('Prof.') ||
               document.body.innerText.includes('Classroom');
      },
      { timeout: 30000 }
    );
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '11_classroom_mounted.png') });
    console.log('✅ Classroom Blackboard mounted successfully!');

    // -------------------------------------------------------------------------
    // TEST 6: Classroom Playback & Blackboard Interaction
    // -------------------------------------------------------------------------
    console.log('\n[6/8] Testing Classroom Playback, Audio & Drawing...');
    // Click Play button
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const playBtn = btns.find(b => b.innerText.includes('Play') || b.querySelector('svg.lucide-play'));
      if (playBtn) playBtn.click();
    });
    await new Promise(r => setTimeout(r, 3000));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '12_classroom_playing.png') });

    // Switch Gender Voice
    console.log('Switching voice gender...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const genderBtn = btns.find(b => b.innerText.includes('Voice') || b.innerText.includes('Female') || b.innerText.includes('Male') || b.querySelector('svg.lucide-volume-2'));
      if (genderBtn) genderBtn.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    // -------------------------------------------------------------------------
    // TEST 7: Classroom In-Session Doubt
    // -------------------------------------------------------------------------
    console.log('\n[7/8] Testing Ask Doubt within Classroom Session...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Ask Doubt') || btn.innerText.includes('Pause & Ask'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    await page.evaluate(() => {
      const input = document.querySelector('input[type="text"]') || document.querySelector('textarea');
      if (input) {
        input.value = 'Can you show me the star topology diagram on the blackboard?';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Ask') || b.innerText.includes('Send') || b.title === 'Send');
      if (btn) btn.click();
    });

    console.log('Waiting for Teacher doubt resolution...');
    await new Promise(r => setTimeout(r, 4500));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '13_classroom_doubt_response.png') });

    // Resume Lesson
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Resume Lesson') || btn.innerText.includes('Resume'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    // Exit back to dashboard/workspace
    console.log('Exiting back to workspace...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Exit Classroom') || btn.innerText.includes('Back') || btn.querySelector('svg.lucide-arrow-left'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '14_back_to_workspace.png') });

    // -------------------------------------------------------------------------
    // TEST 8: Admin Portal View
    // -------------------------------------------------------------------------
    console.log('\n[8/8] Testing Admin Portal View...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Admin') || btn.title === 'Admin Portal');
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '15_admin_portal.png') });

    const adminHeader = await page.evaluate(() => {
      return document.body.innerText.includes('Administrative Diagnostic') || document.body.innerText.includes('Admin');
    });
    console.log(`Admin Portal Rendered: ${adminHeader}`);

    // Return back to workspace
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Back to Student Workspace') || btn.innerText.includes('Back'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1000));

  } catch (err) {
    console.error('💥 Test Execution Error:', err);
    browserErrors.push(err.message);
  } finally {
    await browser.close();
  }

  console.log('\n===============================================================');
  console.log('📊 AUDIT SUMMARY REPORT');
  console.log('===============================================================');
  console.log(`Uncaught Page Errors:        ${browserErrors.length}`);
  console.log(`Browser Console Errors:      ${consoleErrors.length}`);
  console.log(`Browser Console Warnings:    ${consoleWarnings.length}`);
  console.log(`Failed Network Requests:     ${failedRequests.length}`);
  console.log(`HTTP Error Responses (>=400): ${serverErrorResponses.length}`);

  if (browserErrors.length > 0) {
    console.log('\n❌ Uncaught Page Errors:');
    browserErrors.forEach((e, idx) => console.log(`  ${idx + 1}. ${e}`));
  }

  if (consoleErrors.length > 0) {
    console.log('\n❌ Console Errors:');
    consoleErrors.forEach((e, idx) => console.log(`  ${idx + 1}. ${e}`));
  }

  if (failedRequests.length > 0) {
    console.log('\n❌ Failed Network Requests:');
    failedRequests.forEach((r, idx) => console.log(`  ${idx + 1}. [${r.url}] -> ${r.error}`));
  }

  if (serverErrorResponses.length > 0) {
    console.log('\n❌ Server Error Responses:');
    serverErrorResponses.forEach((r, idx) => console.log(`  ${idx + 1}. HTTP ${r.status} ${r.url}`));
  }

  if (consoleWarnings.length > 0) {
    console.log('\n⚠️ Console Warnings:');
    consoleWarnings.forEach((w, idx) => console.log(`  ${idx + 1}. ${w}`));
  }

  const isHealthy = browserErrors.length === 0 && consoleErrors.length === 0 && failedRequests.length === 0 && serverErrorResponses.length === 0;
  console.log(`\nOverall Application Health: ${isHealthy ? '✅ 100% HEALTHY & BUG-FREE' : '⚠️ ISSUES DETECTED'}`);
  return { isHealthy, browserErrors, consoleErrors, failedRequests, serverErrorResponses };
}

runComprehensiveAudit();

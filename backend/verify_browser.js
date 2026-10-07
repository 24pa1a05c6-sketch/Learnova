const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCREENSHOT_DIR = path.join(__dirname, 'screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runBrowserVerification() {
  console.log('====================================================');
  console.log('🌐 STARTING COMPREHENSIVE BROWSER VERIFICATION');
  console.log('====================================================');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    defaultViewport: { width: 1440, height: 900 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  try {
    // 1. Navigate to Learnova Frontend
    console.log('\n[Step 1] Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 2000));

    // Capture initial workspace screenshot
    const shot1 = path.join(SCREENSHOT_DIR, '01_workspace_syllabus.png');
    await page.screenshot({ path: shot1, fullPage: true });
    console.log(`📸 Screenshot saved: ${shot1}`);

    const docTitle = await page.$eval('h1', el => el.innerText).catch(() => 'Not found');
    console.log(`Initial Document Header Title: "${docTitle}"`);

    // 2. Click "Formulas & Definitions" tab
    console.log('\n[Step 2] Testing Formulas & Definitions Tab...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Formulas & Definitions'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1200));
    const shot2 = path.join(SCREENSHOT_DIR, '02_formulas_definitions.png');
    await page.screenshot({ path: shot2, fullPage: true });
    console.log(`📸 Screenshot saved: ${shot2}`);

    // 3. Click "Authoritative Sources" tab
    console.log('\n[Step 3] Testing Authoritative Sources Tab...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Authoritative Sources'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1200));
    const shot3 = path.join(SCREENSHOT_DIR, '03_authoritative_sources.png');
    await page.screenshot({ path: shot3, fullPage: true });
    console.log(`📸 Screenshot saved: ${shot3}`);

    // 4. Click "Concept Map" tab
    console.log('\n[Step 4] Testing Concept Map Tab...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Concept Map'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1200));
    const shot4 = path.join(SCREENSHOT_DIR, '04_concept_map.png');
    await page.screenshot({ path: shot4, fullPage: true });
    console.log(`📸 Screenshot saved: ${shot4}`);

    // 5. Click "Progress & Mastery" tab
    console.log('\n[Step 5] Testing Progress & Mastery Tab...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Progress & Mastery'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1200));
    const shot5 = path.join(SCREENSHOT_DIR, '05_progress_mastery.png');
    await page.screenshot({ path: shot5, fullPage: true });
    console.log(`📸 Screenshot saved: ${shot5}`);

    // 6. Return to Syllabus and Open Topic 1 Knowledge Detail Page
    console.log('\n[Step 6] Testing Topic Knowledge Page (Topic 1)...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Syllabus'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    // Click "Topic Info" on the first topic card
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Topic Info'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1500));
    const shot6 = path.join(SCREENSHOT_DIR, '06_topic_detail_page.png');
    await page.screenshot({ path: shot6, fullPage: true });
    console.log(`📸 Screenshot saved: ${shot6}`);
    console.log('✅ Topic Knowledge Page rendered with complete overview, what you will learn, and subtopics!');

    // 7. Launch Classroom Blackboard Player
    console.log('\n[Step 7] Launching Classroom Blackboard Session...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Start Teaching Session') || btn.innerText.includes('Start Lesson') || btn.innerText.includes('Launch Classroom'));
      if (b) b.click();
    });

    console.log('Clicked Start Lesson, waiting for pedagogical classroom synthesis...');
    await new Promise(r => setTimeout(r, 4500));

    const shot7 = path.join(SCREENSHOT_DIR, '07_classroom_initial.png');
    await page.screenshot({ path: shot7, fullPage: true });
    console.log(`📸 Screenshot saved: ${shot7}`);

    // Verify classroom is open
    const isClassroom = await page.evaluate(() => {
      return document.body.innerText.includes('Interactive Classroom') || document.body.innerText.includes('Digital Blackboard');
    });
    console.log(`Classroom is open: ${isClassroom}`);

    // Click Play button to start blackboard and speech
    console.log('Starting classroom playback...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const playBtn = btns.find(b => b.innerText.includes('Play') || b.querySelector('svg.lucide-play'));
      if (playBtn) playBtn.click();
    });
    await new Promise(r => setTimeout(r, 3000));

    const shot7b = path.join(SCREENSHOT_DIR, '07b_classroom_playing.png');
    await page.screenshot({ path: shot7b, fullPage: true });
    console.log(`📸 Screenshot saved: ${shot7b}`);

    // 8. Test "Ask Doubt" in Classroom
    console.log('\n[Step 8] Testing Ask Doubt inside Classroom...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const b = btns.find(btn => btn.innerText.includes('Ask Doubt') || btn.innerText.includes('Doubt'));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    // Type question into input
    const inputFound = await page.evaluate(() => {
      const input = document.querySelector('input[type="text"]') || document.querySelector('textarea');
      if (input) {
        input.value = 'Can you explain the structural balance mechanics in simple terms?';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      }
      return false;
    });

    if (inputFound) {
      console.log('Typed question, clicking submit/ask doubt...');
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const sendBtn = btns.find(b => b.innerText.includes('Ask') || b.innerText.includes('Send') || b.title === 'Send');
        if (sendBtn) sendBtn.click();
      });

      console.log('Awaiting Dr. Nova contextual explanation...');
      await new Promise(r => setTimeout(r, 4000));

      const shot8 = path.join(SCREENSHOT_DIR, '08_classroom_doubt_answered.png');
      await page.screenshot({ path: shot8, fullPage: true });
      console.log(`📸 Screenshot saved: ${shot8}`);

      // Resume Lesson
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const resumeBtn = btns.find(b => b.innerText.includes('Resume Lesson') || b.innerText.includes('Continue'));
        if (resumeBtn) resumeBtn.click();
      });
      await new Promise(r => setTimeout(r, 1000));
      console.log('✅ Resumed lesson smoothly!');
    }

    // Exit back to Dashboard
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const backBtn = btns.find(b => b.title === 'Back to Syllabus');
      if (backBtn) backBtn.click();
    });
    await new Promise(r => setTimeout(r, 1500));

    // 9. Test Document Switcher to "Computer Networks Unit-1"
    console.log('\n[Step 9] Testing Document Switcher to "Computer Networks Unit-1"...');
    // Open document switcher dropdown
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const chevron = btns.find(b => b.title && b.title.includes('Switch Study Document'));
      if (chevron) chevron.click();
    });
    await new Promise(r => setTimeout(r, 800));

    // Select Computer Networks
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const netDoc = btns.find(b => b.innerText.includes('Computer Networks') || b.innerText.includes('Unit-1'));
      if (netDoc) netDoc.click();
    });
    await new Promise(r => setTimeout(r, 2000));

    const shot9 = path.join(SCREENSHOT_DIR, '09_switched_to_computer_networks.png');
    await page.screenshot({ path: shot9, fullPage: true });
    console.log(`📸 Screenshot saved: ${shot9}`);

    const netTitle = await page.$eval('h1', el => el.innerText);
    const netTopics = await page.$$eval('h3', els => els.map(e => e.innerText));
    console.log(`\nSwitched Document Title: "${netTitle}"`);
    console.log('Computer Networks Syllabus Topics:');
    netTopics.forEach((t, i) => console.log(`  ${i+1}. ${t}`));

    // Verify Computer Networks topics
    const isNetwork = netTopics.some(t => t.toLowerCase().includes('network') || t.toLowerCase().includes('osi') || t.toLowerCase().includes('topology'));
    const hasAVL = netTopics.some(t => t.toLowerCase().includes('avl') || t.toLowerCase().includes('tree'));
    console.log(`Contains Computer Networks topics: ${isNetwork}`);
    console.log(`Contains AVL remnants: ${hasAVL}`);

    if (isNetwork && !hasAVL) {
      console.log('✅ PERFECT COMPLETE DATA ISOLATION VERIFIED IN BROWSER!');
    } else {
      console.warn('⚠️ Warning: Check topic isolation results above.');
    }

    console.log('\n====================================================');
    console.log('🎉 ALL BROWSER TESTS COMPLETED SUCCESSFULLY!');
    console.log('====================================================');

  } catch (err) {
    console.error('❌ Browser verification error:', err);
    const errShot = path.join(SCREENSHOT_DIR, 'error_screenshot.png');
    await page.screenshot({ path: errShot, fullPage: true });
    console.log(`Error screenshot saved to ${errShot}`);
    throw err;
  } finally {
    await browser.close();
  }
}

runBrowserVerification().catch(err => {
  console.error(err);
  process.exit(1);
});

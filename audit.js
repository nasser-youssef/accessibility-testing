// Run axe-core against the pages under test and fail on serious or critical violations.
const fs = require('fs');
const puppeteer = require('puppeteer-core');
const axe = require('axe-core');

const PAGES = [
  { name: 'login', url: 'https://www.saucedemo.com/' },
  { name: 'inventory', url: 'https://www.saucedemo.com/inventory.html' },
  { name: 'cart', url: 'https://www.saucedemo.com/cart.html' },
];

const FAIL_IMPACTS = ['serious', 'critical'];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  const report = { generated: new Date().toISOString(), pages: [] };
  let blocking = 0;

  for (const target of PAGES) {
    await page.goto(target.url, { waitUntil: 'networkidle2', timeout: 60000 });
    await page.addScriptTag({ content: axe.source });
    const result = await page.evaluate(async () => {
      return await axe.run(document, { resultTypes: ['violations'] });
    });
    const violations = result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.length,
      targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
    }));
    const pageBlocking = violations.filter((v) => FAIL_IMPACTS.includes(v.impact)).length;
    blocking += pageBlocking;
    report.pages.push({ name: target.name, url: target.url, violations, blocking: pageBlocking });
    console.log(`${target.name}: ${violations.length} violations, ${pageBlocking} serious/critical`);
    violations.forEach((v) => console.log(`  - ${v.impact} ${v.id}: ${v.help} (${v.nodes} nodes)`));
  }

  fs.writeFileSync('report.json', JSON.stringify(report, null, 2));
  await browser.close();
  console.log(`\ntotal serious/critical: ${blocking}`);
  process.exit(blocking > 0 ? 1 : 0);
})();

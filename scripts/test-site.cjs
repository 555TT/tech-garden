const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const vm = require('node:vm');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const posts = vm.runInNewContext(fs.readFileSync(path.join(root, 'posts.js'), 'utf8') + '\nwindow.POSTS', { window: {} });
const categories = ['开发技术', '工程实践', 'AI与工具', 'Java旧栈', '技术人文与软技能'];
function articlesIn(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? articlesIn(file) : entry.name.endsWith('.md') && entry.name.toLowerCase() !== 'readme.md' ? [path.relative(root, file).split(path.sep).join('/')] : [];
  });
}
const files = categories.flatMap(category => articlesIn(path.join(root, category))).sort();
assert.deepEqual(posts.map(post => post.path).sort().join('\n'), files.join('\n'), 'Article index must match Markdown files');
assert.equal(new Set(posts.map(post => post.path)).size, posts.length, 'Duplicate article paths');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (!pathname.startsWith('/tech-garden/')) throw Error('Outside site');
    const file = path.resolve(root, pathname.slice('/tech-garden/'.length) || 'index.html');
    if (!file.startsWith(root + path.sep)) throw Error('Outside root');
    const data = fs.readFileSync(file);
    res.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
async function main() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const localChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const executablePath = process.env.CHROME_PATH || (fs.existsSync(localChrome) ? localChrome : undefined);
  let browser;
  try {
    browser = await chromium.launch({ executablePath, headless: true });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const base = `http://127.0.0.1:${server.address().port}/tech-garden/`;
    await page.goto(base);
    assert.equal(await page.locator('.post-card').count(), posts.length);
    for (const post of posts) {
      const source = fs.readFileSync(path.join(root, post.path), 'utf8');
      await page.goto(base + '#post=' + encodeURIComponent(post.path));
      await page.locator('.article-body').waitFor();
      assert.equal(await page.locator('.article-head h1').textContent(), post.title);
      const result = await page.evaluate(async source => {
        const expected = document.createElement('template');
        expected.innerHTML = DOMPurify.sanitize(marked.parse(source, { gfm: true }));
        const actual = document.querySelector('.article-body');
        const normalize = text => text.replace(/\s+/g, ' ').trim();
        const expectedText = normalize(expected.content.textContent);
        const actualText = normalize(actual.textContent);
        const imageResults = await Promise.all([...actual.querySelectorAll('img')].map(async image => {
          image.loading = 'eager';
          try { await image.decode(); return null; } catch { return image.src.slice(0, 250); }
        }));
        return { sameText: expectedText === actualText, badImages: imageResults.filter(Boolean) };
      }, source);
      if (source.trim()) assert.ok(result.sameText, `Text differs: ${post.path}`);
      else assert.equal(await page.locator('.article-empty').count(), 1, 'Empty source should show the empty state');
      assert.deepEqual(result.badImages, [], `Images failed: ${post.path}`);
      const toc = page.locator('.toc-list a').first();
      if (await toc.count()) {
        await toc.click();
        await page.locator('.article-body').waitFor();
        assert.ok((await page.evaluate(() => location.hash)).includes('section='));
      }
    }
    assert.deepEqual(errors, []);
    console.log(`Verified ${posts.length} articles, text, images and table of contents under a Pages subdirectory.`);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });

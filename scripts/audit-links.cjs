const fs = require('node:fs');
const path = require('node:path');
const { marked } = require('marked');
const root = path.resolve(__dirname, '..');
const posts = require('node:vm').runInNewContext(
  fs.readFileSync(path.join(root, 'posts.js'), 'utf8') + '\nwindow.POSTS',
  { window: {} }
);
let missing = 0;
for (const post of posts) {
  const file = path.join(root, post.path);
  if (!fs.existsSync(file)) { console.log('POST MISSING', post.path); missing++; continue; }
  const source = fs.readFileSync(file, 'utf8');
  marked.walkTokens(marked.lexer(source), token => {
    if (!['image', 'link'].includes(token.type)) return;
    const href = token.href;
    if (!href || /^(?:[a-z][a-z\d+.-]*:|#|\/)/i.test(href)) return;
    let decoded;
    try { decoded = decodeURIComponent(href.split(/[?#]/)[0]); } catch { decoded = href; }
    const target = path.resolve(path.dirname(file), decoded);
    if (!fs.existsSync(target)) {
      console.log(token.type.toUpperCase(), post.path, '=>', href);
      missing++;
    }
  });
}
console.log('Missing references:', missing);
process.exitCode = missing ? 1 : 0;

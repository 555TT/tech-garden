const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const destination = path.join(root, 'third_party');
fs.mkdirSync(destination, { recursive: true });
for (const [source, name] of [
  ['marked/lib/marked.umd.js', 'marked.umd.js'],
  ['marked/LICENSE', 'marked.LICENSE'],
  ['dompurify/dist/purify.min.js', 'purify.min.js'],
  ['dompurify/LICENSE', 'dompurify.LICENSE'],
  ['dompurify/LICENSE-MPL', 'dompurify.LICENSE-MPL'],
]) {
  fs.copyFileSync(path.join(root, 'node_modules', source), path.join(destination, name));
}

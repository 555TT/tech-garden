// Render repository Markdown using the locally bundled GFM parser.
window.renderArticleMarkdown = function (markdown, sourcePath, posts, articleUrl) {
  const siteBase = new URL('./', location.href);
  const sourceUrl = new URL(sourcePath.split('/').map(encodeURIComponent).join('/'), siteBase);
  const template = document.createElement('template');
  template.innerHTML = DOMPurify.sanitize(marked.parse(markdown, { gfm: true }));
  const root = template.content;
  const headings = [];
  const slugify = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}_]+/gu, '-').replace(/^-|-$/g, '');

  root.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((heading) => {
    const title = heading.textContent.trim();
    const id = `${slugify(title) || 'heading'}-${headings.length}`;
    heading.id = id;
    headings.push({ level: Number(heading.tagName.slice(1)), text: title, id });
  });

  root.querySelectorAll('img[src]').forEach((image) => {
    const src = image.getAttribute('src');
    try { image.setAttribute('src', new URL(src, sourceUrl).href); } catch { /* Leave invalid URLs visible. */ }
    image.setAttribute('loading', 'lazy');
  });

  root.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (href.startsWith('#')) {
      link.setAttribute('href', articleUrl(sourcePath, decodeURIComponentSafe(href.slice(1))));
      return;
    }
    try {
      const url = new URL(href, sourceUrl);
      if (url.origin === siteBase.origin && url.pathname.startsWith(siteBase.pathname)) {
        const relative = decodeURIComponentSafe(url.pathname.slice(siteBase.pathname.length));
        if (posts.some((post) => post.path === relative)) {
          link.setAttribute('href', articleUrl(relative, decodeURIComponentSafe(url.hash.slice(1))));
        } else {
          link.setAttribute('href', url.href);
        }
      } else {
        link.setAttribute('href', url.href);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }
    } catch { /* Keep the sanitized URL. */ }
  });

  root.querySelectorAll('table').forEach((table) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrap';
    table.replaceWith(wrapper);
    wrapper.append(table);
  });

  return { html: template.innerHTML, headings };
};

function decodeURIComponentSafe(value) {
  try { return decodeURIComponent(value); } catch { return value; }
}

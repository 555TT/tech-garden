(function () {
  const app = document.querySelector('#app');
  const year = document.querySelector('#year');
  const posts = window.POSTS || [];
  const categoryOrder = ['开发技术', '工程实践', 'AI与工具', 'Java旧栈', '技术人文与软技能'];
  const categories = ['全部', ...categoryOrder.filter((category) => posts.some((post) => post.category === category))];
  const state = { category: '全部', query: '' };

  year.textContent = new Date().getFullYear();

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function slugify(value) {
    return String(value).toLowerCase().replace(/[^\w\u4e00-\u9fff]+/g, '-').replace(/^-|-$/g, '');
  }

  function pathUrl(path) {
    return path.split('/').map(encodeURIComponent).join('/');
  }

  function articleUrl(path, section = '') {
    return `${location.pathname}#post=${encodeURIComponent(path)}${section ? `&section=${encodeURIComponent(section)}` : ''}`;
  }

  function selectedPosts() {
    const query = state.query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory = state.category === '全部' || post.category === state.category;
      const matchesQuery = !query || `${post.title} ${post.category} ${post.excerpt}`.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }

  function renderCategories() {
    return categories.map((category) => {
      const count = category === '全部' ? posts.length : posts.filter((post) => post.category === category).length;
      return `<button class="category-button ${state.category === category ? 'is-active' : ''}" data-category="${escapeHtml(category)}">${escapeHtml(category)}<span class="category-count">${count}</span></button>`;
    }).join('');
  }

  function renderCard(post) {
    return `<a class="post-card ${post.featured ? 'featured' : ''}" href="${articleUrl(post.path)}">
      <div class="post-kicker"><span>${escapeHtml(post.category)}</span>${post.featured ? '<span class="featured-dot" aria-label="精选文章"></span>' : ''}</div>
      <h3>${escapeHtml(post.title)}</h3>
      <p>${escapeHtml(post.excerpt)}</p>
      <div class="post-card-footer"><span class="mono">Source / Markdown</span><span class="read-more">阅读文章 <span>→</span></span></div>
    </a>`;
  }

  function renderHome() {
    const visiblePosts = selectedPosts();
    app.innerHTML = `<section class="hero" id="home">
      <div class="hero-intro">
        <div class="hero-identity">
          <img class="author-avatar" src="assets/images/qi-shuihao.jpg" alt="" width="72" height="72" />
          <div class="hero-label"><span class="hero-index">01</span><span>柒水浩 / ENGINEERING LOG</span></div>
        </div>
        <h1>柒水浩的<br /><em>技术手记</em></h1>
        <p class="hero-copy">记录 Go、工程实践、AI 工具与职业成长。每篇文章都来自真实项目中的问题、判断和复盘。</p>
        <div class="hero-actions"><a class="hero-link" href="#notes">浏览文章 <span>→</span></a><span class="hero-note">Markdown source · Git tracked</span></div>
      </div>
      <aside class="hero-aside">
        <div class="aside-heading">Notes from the field</div>
        <p>不追逐热点，只留下能在下一次排查、设计和交付时派上用场的东西。</p>
        <div class="stats">
          <div class="stat"><span class="stat-value">${String(posts.length).padStart(2, '0')}</span><span class="stat-label">篇文章</span></div>
          <div class="stat"><span class="stat-value">${String(categories.length - 1).padStart(2, '0')}</span><span class="stat-label">个栏目</span></div>
          <div class="stat"><span class="stat-value">∞</span><span class="stat-label">持续更新</span></div>
        </div>
      </aside>
    </section>
    <section class="content-layout" id="notes">
      <aside class="sidebar"><p class="sidebar-title">栏目索引 / TOPICS</p><div class="category-list">${renderCategories()}</div></aside>
      <div class="feed">
        <div class="feed-top"><div><h2 class="feed-title">${state.category === '全部' ? '全部文章' : escapeHtml(state.category)}</h2><p class="feed-note">${visiblePosts.length} 篇记录，按主题整理。</p></div><label class="search-box"><span class="search-icon">⌕</span><input id="search" type="search" placeholder="搜索文章标题或主题" value="${escapeHtml(state.query)}" /></label></div>
        <div class="post-grid">${visiblePosts.length ? visiblePosts.map(renderCard).join('') : '<p class="empty-state">没有找到匹配的文章，换个关键词试试。</p>'}</div>
      </div>
    </section>`;
    bindHomeEvents();
  }

  function bindHomeEvents() {
    document.querySelectorAll('[data-category]').forEach((button) => {
      button.addEventListener('click', () => {
        state.category = button.dataset.category;
        renderHome();
        document.querySelector('#notes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    document.querySelector('#search')?.addEventListener('input', (event) => {
      state.query = event.target.value;
      const grid = document.querySelector('.post-grid');
      const visiblePosts = selectedPosts();
      grid.innerHTML = visiblePosts.length ? visiblePosts.map(renderCard).join('') : '<p class="empty-state">没有找到匹配的文章，换个关键词试试。</p>';
      document.querySelector('.feed-note').textContent = `${visiblePosts.length} 篇记录，按主题整理。`;
    });
  }

  let renderVersion = 0;

  async function renderArticle(path, section = '') {
    const version = ++renderVersion;
    const post = posts.find((item) => item.path === path);
    if (!post) { renderHome(); return; }
    app.innerHTML = '<div class="loading">正在打开文章……</div>';
    try {
      const response = await fetch(pathUrl(path));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const markdown = await response.text();
      if (version !== renderVersion) return;
      const rendered = markdown.trim()
        ? window.renderArticleMarkdown(markdown, path, posts, articleUrl)
        : { html: '<p class="article-empty">这篇文章还没有正文内容，后续会继续补充。</p>', headings: [] };
      const wordCount = markdown.replace(/\s/g, '').length;
      app.innerHTML = `<article class="article-page">
        <div class="article-toolbar"><a class="back-link" href="#home">← 返回文章列表</a><div class="article-meta"><span>${escapeHtml(post.category)}</span><span>·</span><span>${wordCount.toLocaleString()} 字符</span></div></div>
        <header class="article-head"><p class="eyebrow">${escapeHtml(post.category)}</p><h1>${escapeHtml(post.title)}</h1><p class="article-lede">${escapeHtml(post.excerpt)}</p></header>
        <div class="article-layout"><div class="article-body">${rendered.html}</div><aside class="article-toc"><p class="toc-title">文章目录 / INDEX</p><nav class="toc-list">${rendered.headings.filter((heading) => heading.level <= 3).map((heading) => `<a href="${escapeHtml(articleUrl(path, heading.id))}">${escapeHtml(heading.text)}</a>`).join('')}</nav></aside></div>
      </article>`;
      document.title = `${post.title} · 柒水浩的技术手记`;
      window.scrollTo(0, 0);
      if (section) {
        const heading = rendered.headings.find((item) => item.id === section || item.id.replace(/-\d+$/, '') === section);
        if (heading) document.getElementById(heading.id)?.scrollIntoView();
      }
    } catch (error) {
      if (version !== renderVersion) return;
      app.innerHTML = `<div class="error-box">这篇文章暂时无法加载。请确认 GitHub Pages 已经部署完整仓库，或稍后再试。</div>`;
      console.error(error);
    }
  }

  function route() {
    const params = new URLSearchParams(location.hash.slice(1));
    const path = params.get('post');
    if (path) renderArticle(path, params.get('section') || '');
    else { renderVersion += 1; document.title = '柒水浩 · 技术手记'; renderHome(); }
  }

  window.addEventListener('hashchange', route);
  route();
})();

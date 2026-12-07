import { esc, fetchText } from './utils.js';
import { buildArticleToc } from './toc.js';

const HOME_SECTION_ORDER = ['stargazing', 'antiquities', 'travel', 'resources', 'special'];
const CAROUSEL_SLIDES = [
  {
    href: '#/stargazing',
    title: '追星逐影',
    subtitle: '无尽星空里的随兴探索',
    image: 'assets/img/home/slide-stargazing.jpg',
    alt: '星空下的观测记录'
  },
  {
    href: '#/antiquities',
    title: '访古寻踪',
    subtitle: '浩瀚历史中的学习记录',
    image: 'assets/img/home/slide-antiquities.jpg',
    alt: '古建与文物'
  },
  {
    href: '#/travel',
    title: '巡游探秘',
    subtitle: '公共交通上的漫游观察',
    image: 'assets/img/home/slide-travel.jpg',
    alt: '铁路与旅途'
  },
  {
    href: '#/resources',
    title: '资料汇总',
    subtitle: '一些简单的工具索引',
    image: 'assets/img/home/slide-resources.jpg',
    alt: '资料与书目'
  },
  {
    href: '#/special',
    title: '特别企划',
    subtitle: '随处走走，到处瞧瞧',
    image: 'assets/img/home/slide-special.jpg',
    alt: '特别企划'
  }
];

const FRIEND_LINKS = [
  {
    category: '天文',
    links: [
      { name: '● 国家天文台', url: 'https://www.bao.ac.cn/' },
      { name: '● 国家航天局', url: 'https://www.cnsa.gov.cn/' },
      { name: '● 中央气象台', url: 'https://www.nmc.cn/' },
      { name: '● NASA', url: 'https://www.nasa.gov/' },
      { name: '● Windy', url: 'https://www.windy.com/' },
      { name: '● 牧夫天文论坛', url: 'https://bbs.imufu.cn/' }
    ]
  },
  {
    category: '文博',
    links: [
      { name: '● 中国国家博物馆', url: 'https://www.chnmuseum.cn/' },
      { name: '● 国家文物局', url: 'http://www.ncha.gov.cn/' },
      { name: '● 古今文字集成', url: 'https://www.ccamc.co/' },
    ]
  },
  {
    category: '铁路',
    links: [
      { name: '● 中国铁路 12306', url: 'https://www.12306.cn/' },
      { name: '● 天地图', url: 'https://www.tianditu.gov.cn/' },
      { name: '● 中国铁路地图', url: 'http://cnrail.geogv.org/zhcn/about' },
      { name: '● 百度地图', url: 'https://map.baidu.com/' }
    ]
  },
  {
    category: '综合',
    links: [
      { name: '● GitHub', url: 'https://github.com/' },
      { name: '● 一立方厘米微光 · Pages', url: '#/home' }
    ]
  }
];

function truncateTitle(title, max = 42) {
  const s = String(title);
  return s.length > max ? s.slice(0, max) + '...' : s;
}

function countWords(text) {
  const raw = String(text || '');
  const cn = (raw.match(/[\u4e00-\u9fa5\u3400-\u4dbf]/g) || []).length;
  const en = (raw.match(/[A-Za-z0-9]+/g) || []).length;
  return cn + en;
}

function renderCarousel() {
  const slidesHtml = CAROUSEL_SLIDES.map((s, i) => `
    <a class="carousel-slide slide-${i + 1}" href="${esc(s.href)}">
      ${s.image
        ? `<img class="carousel-img" src="${esc(s.image)}" alt="${esc(s.alt || '')}" onerror="this.remove()">`
        : ''}
      <div class="carousel-caption">
        <h2>${esc(s.title)}</h2>
        <p>${esc(s.subtitle)}</p>
      </div>
    </a>`).join('');

  return `
    <section class="carousel" id="homeCarousel" aria-label="图片轮播">
      <div class="carousel-track">${slidesHtml}</div>
      <button class="carousel-btn prev" type="button" aria-label="上一张">‹</button>
      <button class="carousel-btn next" type="button" aria-label="下一张">›</button>
      <div class="carousel-dots" role="tablist" aria-label="轮播图切换"></div>
    </section>`;
}

export function renderHome(data) {
  const sectionsHtml = HOME_SECTION_ORDER.map(key => {
    const sec = data.sections[key];
    if (!sec) return '';

    const listHtml = sec.articles.length
      ? `<ul class="home-article-list">${sec.articles.slice(0, 5).map(a => `
          <li>
            <a class="home-article" href="#/${key}/${a.id}">
              <span class="title">${esc(truncateTitle(a.title))}</span>
              <time datetime="${esc(a.date)}">${esc(a.date)}</time>
            </a>
          </li>`).join('')}</ul>`
      : `<p class="home-empty">板块建设中(。・∀・)ノ</p>`;

    return `
      <section class="home-section">
        <div class="home-section-head">
          <h2><a href="#/${key}">${esc(sec.title)}</a></h2>
          <a class="more" href="#/${key}">更多 &gt;&gt;</a>
        </div>
        ${listHtml}
      </section>`;
  }).join('');

  const linksHtml = FRIEND_LINKS.map(group => {
    const items = (group.links || [])
      .filter(l => l && l.url)
      .map(l => {
        const external = /^https?:\/\//i.test(l.url);
        return `<a href="${esc(l.url)}"${external ? ' target="_blank" rel="noopener"' : ''}>${esc(l.name)}</a>`;
      })
      .join('');
    return items ? `<li class="friend-link-row">${items}</li>` : '';
  }).join('');

  return `
    ${renderCarousel()}
    <section class="home-sections">${sectionsHtml}</section>
    <section class="friend-links">
      <h2>友情链接</h2>
      <ul class="friend-link-list">${linksHtml}</ul>
    </section>`;
}

export function renderSection(data, key) {
  const sec = data.sections[key];
  const rows = sec.articles.map(a => `
    <li class="article-row">
      <a href="#/${key}/${a.id}">
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.summary || '')}</p>
        <time datetime="${esc(a.date)}">${esc(a.date)}</time>
      </a>
    </li>`).join('');

  return `
    <nav class="crumbs"><a href="#/home">首页</a> / <span>${esc(sec.title)}</span></nav>
    <header class="page-head">
      <h1>${esc(sec.title)}</h1>
      <p>${esc(sec.intro)}</p>
    </header>
    <ul class="article-rows">${rows}</ul>`;
}

export async function renderArticle(app, data, key, id) {
  const sec = data.sections[key];
  const art = sec && sec.articles.find(a => a.id === id);
  if (!art) {
    app.innerHTML = renderNotFound();
    return;
  }

  app.innerHTML = `
    <div class="article-layout">
      <div class="article-main">
        <nav class="crumbs">
          <a href="#/home">首页</a> /
          <a href="#/${key}">${esc(sec.title)}</a> /
          <span>${esc(art.title)}</span>
        </nav>
        <article class="article">
          ${art.summary ? `<p class="summary">${esc(art.summary)}</p>` : ''}
          <div class="article-body" id="articleBody"></div>
        </article>
      </div>
      <aside class="article-aside">
        <section class="article-info" aria-label="文章信息">
          <h1 class="article-info-title">${esc(art.title)}</h1>
          ${art.subtitle ? `<p class="article-subtitle">${esc(art.subtitle)}</p>` : ''}
          <dl class="article-meta-list">
            <div><dt>作者</dt><dd>${esc(art.author || '一立方厘米微光')}</dd></div>
            <div><dt>发表时间</dt><dd>${esc(art.date)}</dd></div>
            <div><dt>字数</dt><dd><span id="wordCount">--</span></dd></div>
            <div><dt>阅读时长</dt><dd><span id="readMinutes">--</span></dd></div>
          </dl>
        </section>
        <nav class="article-toc" id="articleToc" aria-label="文章目录"></nav>
      </aside>
    </div>`;

  const body = document.getElementById('articleBody');
  let loadOk = false;

  if (art.file) {
    try {
      body.innerHTML = await fetchText(art.file);
      enhanceArticleBody(body);
      loadOk = true;
    } catch (err) {
      body.innerHTML = `
        <div class="placeholder">
          <p class="big">内容加载失败</p>
          <p>${esc(err.message)}</p>
        </div>`;
    }
  } else {
    body.innerHTML = `
      <div class="placeholder">
        <p class="big">文章整理中(ง •_•)ง</p>
        <p>这篇内容还没有发布，敬请期待。</p>
      </div>`;
  }

  const wordEl = document.getElementById('wordCount');
  const readEl = document.getElementById('readMinutes');
  if (loadOk && wordEl && readEl) {
    const wc = countWords(body.textContent);
    wordEl.textContent = `约 ${wc} 字`;
    readEl.textContent = `约 ${Math.max(1, Math.ceil(wc / 400))} 分钟`;
  }

  buildArticleToc(body, document.getElementById('articleToc'));
}

function enhanceArticleBody(root) {
  root.querySelectorAll('ul.res-list li').forEach(li => {
    li.querySelectorAll('b').forEach(b => {
      if (b.closest('a')) return;
      const a = b.nextElementSibling;
      if (!a || a.tagName !== 'A') return;

      const newA = document.createElement('a');
      newA.href = a.getAttribute('href');
      if (a.target) newA.target = a.target;
      if (a.rel) newA.rel = a.rel;
      newA.appendChild(b.cloneNode(true));

      b.replaceWith(newA);
      a.remove();
    });

    const walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const txt = node.nodeValue;
      const idx = txt.indexOf('——');
      if (idx === -1) continue;

      const before = txt.slice(0, idx).replace(/\s+$/, '');
      const after = txt.slice(idx + 2).replace(/^\s+/, '');

      const frag = document.createDocumentFragment();
      if (before.trim()) frag.appendChild(document.createTextNode(before + ' '));
      frag.appendChild(document.createElement('br'));
      if (after) frag.appendChild(document.createTextNode(after));

      node.parentNode.replaceChild(frag, node);
      break;
    }
  });
}

function renderContact(contact) {
  const site = contact.site || {};
  const ops = contact.operators || [];

  const siteRows = [
    site.email
      ? `<div><dt>邮箱</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd></div>`
      : '',
    site.github
      ? `<div><dt>GitHub</dt><dd><a href="${esc(site.github)}" target="_blank" rel="noopener">${esc(site.github.replace(/^https?:\/\//, ''))}</a></dd></div>`
      : '',
    site.location
      ? `<div><dt>所在地</dt><dd>${esc(site.location)}</dd></div>`
      : ''
  ].filter(Boolean).join('');

  const opsHtml = ops.map(op => `
    <article class="operator-card">
      <h3>${esc(op.name)}</h3>
      ${op.role ? `<p class="operator-role">${esc(op.role)}</p>` : ''}
      ${op.intro ? `<p class="operator-intro">${esc(op.intro)}</p>` : ''}
      <dl class="operator-meta">
        ${op.email ? `<div><dt>邮箱</dt><dd><a href="mailto:${esc(op.email)}">${esc(op.email)}</a></dd></div>` : ''}
        ${op.github ? `<div><dt>GitHub</dt><dd><a href="${esc(op.github)}" target="_blank" rel="noopener">${esc(op.github.replace(/^https?:\/\//, ''))}</a></dd></div>` : ''}
      </dl>
    </article>`).join('');

  return `
    <div class="about-card">
      <h2 class="contact-heading">站点联系方式</h2>
      <dl class="contact-list">
        ${siteRows || '<div><dt>提示</dt><dd>暂无公开联系方式</dd></div>'}
      </dl>
      ${site.note ? `<p class="contact-note">${esc(site.note)}</p>` : ''}
    </div>
    <h2 class="contact-heading">主要运营者</h2>
    <div class="operator-grid">
      ${opsHtml || '<p class="home-empty">运营者信息整理中。</p>'}
    </div>`;
}

export function renderAbout(data) {
  // 兼容旧的数组格式
  const about = data.about;
  const introParas = Array.isArray(about) ? about : (about && about.intro) || [];
  const contact = Array.isArray(about) ? null : about && about.contact;

  const introHtml = introParas.map(p => `<p>${esc(p)}</p>`).join('');
  const contactHtml = contact
    ? renderContact(contact)
    : '<div class="about-card"><p>联系方式整理中，欢迎稍后再来。</p></div>';

  return `
    <nav class="crumbs"><a href="#/home">首页</a> / <span>关于</span></nav>
    <section class="about">
      <h1>关于我们</h1>
      <div class="about-wrap">
        <input type="radio" name="about-tab" id="tab-intro" checked>
        <input type="radio" name="about-tab" id="tab-contact">
        <div class="about-tabs" role="tablist" aria-label="关于页子板块">
          <label for="tab-intro" role="tab">了解我们</label>
          <label for="tab-contact" role="tab">联系我们</label>
        </div>
        <div class="about-panel panel-intro" role="tabpanel">
          <div class="about-card">
            <div class="about-text">${introHtml}</div>
          </div>
        </div>
        <div class="about-panel panel-contact" role="tabpanel">
          ${contactHtml}
        </div>
      </div>
    </section>`;
}

export function renderNotFound() {
  return `
    <div class="placeholder">
      <p class="big">页面不存在</p>
      <p><a href="#/home">返回首页</a></p>
    </div>`;
}
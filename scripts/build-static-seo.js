const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT_DIR, 'data', 'site-data.json');
const ARTIGOS_DIR = path.join(ROOT_DIR, 'artigos');
const SITEMAP_PATH = path.join(ROOT_DIR, 'sitemap.xml');
const ROBOTS_PATH = path.join(ROOT_DIR, 'robots.txt');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildArticleHtml(article, site) {
  const baseUrl = (site.domain || 'https://veredasdasabedoria.com.br').replace(/\/+$/, '');
  const canonicalUrl = `${baseUrl}/artigos/${article.id}.html`;
  const ogImage = `${baseUrl}/${article.cover}`;
  const rawFallback = article.fallbackCover || article.cover;
  const resolvedFallback = /^https?:\/\//i.test(rawFallback)
    ? rawFallback
    : `../${rawFallback}`;
  const paragraphsHtml = (article.content || [])
    .map((block) => {
      const trimmed = String(block || '').trim();
      if (/^<(div|p|h2|h3|h4|table|ol|ul|blockquote|aside)\b/i.test(trimmed)) {
        return `        ${trimmed}`;
      }
      return `        <p>${trimmed}</p>`;
    })
    .join('\n');

  const sourcesHtml =
    Array.isArray(article.sources) && article.sources.length > 0
      ? `        <aside class="article-sources">
          <div class="article-sources-title">Fontes &amp; Referências de Verificação</div>
          <ul>
${article.sources
  .map(
    (s) =>
      `            <li><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label || s.title)}</a></li>`
  )
  .join('\n')}
          </ul>
          <p class="article-disclosure">
            Disclosure: Este conteúdo tem caráter devocional, educativo e histórico, fundamentado nas Escrituras Sagradas e em acervos acadêmicos públicos citados acima. Não substitui aconselhamento médico, psicológico ou financeiro profissional.
          </p>
        </aside>`
      : '';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(article.title)} — ${escapeHtml(site.name)}</title>
  <meta name="description" content="${escapeHtml(article.excerpt)}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />

  <!-- Open Graph / Redes Sociais -->
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="${escapeHtml(site.name)}" />
  <meta property="og:title" content="${escapeHtml(article.title)}" />
  <meta property="og:description" content="${escapeHtml(article.excerpt)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:image" content="${escapeHtml(ogImage)}" />
  <meta property="article:published_time" content="${escapeHtml(article.date)}" />
  <meta property="article:section" content="${escapeHtml(article.category)}" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(article.title)}" />
  <meta name="twitter:description" content="${escapeHtml(article.excerpt)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />

  <!-- Schema.org Article JSON-LD -->
  <script type="application/ld+json">
${JSON.stringify(
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    image: [ogImage],
    datePublished: article.date,
    dateModified: article.date,
    articleSection: article.category,
    inLanguage: 'pt-BR',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl
    },
    author: {
      '@type': 'Organization',
      name: site.name
    },
    publisher: {
      '@type': 'Organization',
      name: site.name,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/assets/img/logo-veredas.png`
      }
    }
  },
  null,
  2
)}
  </script>

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
  <link rel="stylesheet" href="../css/style.css" />
  <meta name="google-adsense-account" content="ca-pub-2832600235216910">
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2832600235216910" crossorigin="anonymous"></script>
</head>
<body>
  <header class="navbar">
    <div class="container navbar-inner">
      <a href="../index.html" class="brand-logo" aria-label="Veredas da Sabedoria - Início">
        <img src="../assets/img/logo-veredas.png" alt="Veredas da Sabedoria" class="brand-logo-img" />
      </a>
      <nav aria-label="Navegação principal">
        <ul class="nav-links">
          <li><a href="../index.html#artigos">Artigos</a></li>
          <li><a href="../index.html#curiosidades">Curiosidades</a></li>
          <li><a href="../index.html#novidades">Novidades</a></li>
          <li><a href="../sobre.html">Sobre Nós</a></li>
          <li><a href="../privacidade.html">Política de Privacidade</a></li>
          <li><a href="../contato.html">Contato</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <section class="article-page-hero">
    <div class="container">
      <a href="../index.html" class="article-back-btn">&larr; Voltar para a página inicial</a>
      <div class="article-page-badges">
        <span class="badge-pill badge-aqua">${escapeHtml(article.category)}</span>
        <span class="badge-pill badge-gold">${escapeHtml(article.reference)}</span>
      </div>
      <h1 class="article-page-title">${escapeHtml(article.title)}</h1>
      <div class="article-page-meta">${escapeHtml(article.date)} &bull; ${escapeHtml(article.readTime)}</div>
    </div>
  </section>

  <main class="container">
    <article class="article-reader-container">
      <img
        class="article-reader-cover"
        src="../${escapeHtml(article.cover)}"
        alt="${escapeHtml(article.title)}"
        onerror="this.onerror=null; this.src='${escapeHtml(resolvedFallback)}';"
      />
      <div class="article-reader-content">
        <p class="article-reader-excerpt">${escapeHtml(article.excerpt)}</p>
${paragraphsHtml}
${sourcesHtml}
        <div class="article-reader-footer">
          <a href="../index.html#artigos" class="btn btn-primary">&larr; Voltar aos artigos</a>
          <a href="../index.html" class="btn btn-outline-gold" style="color: var(--navy-deep);">
            Página Inicial
          </a>
        </div>
      </div>
    </article>
  </main>

  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="brand-logo" style="margin-bottom: 1rem;">
            <img src="../assets/img/logo-veredas-light.png" alt="Veredas da Sabedoria" class="brand-logo-img" />
          </div>
          <p class="footer-desc">
            Portal cristão (veredasdasabedoria.com.br) dedicado à edificação espiritual, ao estudo fiel das Escrituras e à sabedoria prática de Provérbios para uma vida de paz e propósito.
          </p>
          <p class="footer-verse">
            "O temor do Senhor é o princípio da sabedoria, e o conhecimento do Santo a prudência."
          </p>
          <p class="footer-verse-ref">Provérbios 9:10</p>
        </div>

        <div>
          <h3 class="footer-heading">Navegação &amp; Institucional</h3>
          <ul class="footer-nav">
            <li><a href="../index.html#artigos">Mensagens de Provérbios</a></li>
            <li><a href="../index.html#curiosidades">Curiosidades Bíblicas</a></li>
            <li><a href="../index.html#novidades">Novidades Cristãs</a></li>
            <li><a href="../index.html#e-letter">Assinar E-Letter</a></li>
            <li><a href="../sobre.html">Sobre Nós</a></li>
            <li><a href="../privacidade.html">Política de Privacidade</a></li>
            <li><a href="../contato.html">Contato</a></li>
          </ul>
        </div>

        <div>
          <h3 class="footer-heading">Contato &amp; Comunidade</h3>
          <div class="footer-contacts">
            <a href="mailto:menteconectada2024@gmail.com" class="footer-contact-link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              <span>menteconectada2024@gmail.com</span>
            </a>

            <a
              href="https://wa.me/5513991210619?text=Ol%C3%A1!%20Vim%20pelo%20site%20Veredas%20da%20Sabedoria%20e%20gostaria%20de%20conversar."
              target="_blank"
              rel="noopener noreferrer"
              class="footer-contact-link"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.59-.36.79-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
              </svg>
              <span>(13) 99121-0619</span>
            </a>
          </div>

          <div class="footer-socials" aria-label="Redes Sociais">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="Instagram">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="YouTube">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
              </svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="Facebook">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a
              href="https://wa.me/5513991210619?text=Ol%C3%A1!%20Vim%20pelo%20site%20Veredas%20da%20Sabedoria%20e%20gostaria%20de%20conversar."
              target="_blank"
              rel="noopener noreferrer"
              class="social-icon-link"
              aria-label="WhatsApp"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.59-.36.79-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        &copy; 2026 Veredas da Sabedoria (veredasdasabedoria.com.br). Todos os direitos reservados. &bull; <a href="../lgpd.html">LGPD</a>
      </div>
    </div>
  </footer>
</body>
</html>
`;
}

function buildSitemapXml(articles, site) {
  const baseUrl = (site.domain || 'https://veredasdasabedoria.com.br').replace(/\/+$/, '');
  const today = new Date().toISOString().split('T')[0];

  const urls = [
    {
      loc: `${baseUrl}/`,
      lastmod: today,
      changefreq: 'weekly',
      priority: '1.0'
    },
    {
      loc: `${baseUrl}/sobre.html`,
      lastmod: today,
      changefreq: 'monthly',
      priority: '0.6'
    },
    {
      loc: `${baseUrl}/privacidade.html`,
      lastmod: today,
      changefreq: 'monthly',
      priority: '0.5'
    },
    {
      loc: `${baseUrl}/lgpd.html`,
      lastmod: today,
      changefreq: 'monthly',
      priority: '0.5'
    },
    {
      loc: `${baseUrl}/contato.html`,
      lastmod: today,
      changefreq: 'monthly',
      priority: '0.6'
    },
    ...articles.map((article) => ({
      loc: `${baseUrl}/artigos/${article.id}.html`,
      lastmod: article.date || today,
      changefreq: 'monthly',
      priority: '0.8'
    }))
  ];

  const urlNodes = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${escapeXml(u.changefreq)}</changefreq>
    <priority>${escapeXml(u.priority)}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>
`;
}

function buildRobotsTxt(site) {
  const baseUrl = (site.domain || 'https://veredasdasabedoria.com.br').replace(/\/+$/, '');
  return `User-agent: Mediapartners-Google
Allow: /

User-agent: Googlebot
Allow: /

User-agent: *
Allow: /
Disallow: /admin.html

Sitemap: ${baseUrl}/sitemap.xml
`;
}

function validateSiteData(data) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.articles)) {
    throw new Error('Estrutura inválida em data/site-data.json: "articles" deve ser um array.');
  }

  const requiredFields = [
    'id',
    'title',
    'category',
    'reference',
    'date',
    'readTime',
    'cover',
    'fallbackCover',
    'excerpt',
    'content',
    'sources'
  ];

  const seenIds = new Set();

  for (const [index, article] of data.articles.entries()) {
    for (const field of requiredFields) {
      const value = article[field];
      const isMissing =
        value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === '') ||
        (Array.isArray(value) && value.length === 0);

      if (isMissing) {
        throw new Error(
          `Artigo #${index + 1} (${article.id || 'sem-id'}) está sem o campo obrigatório "${field}".`
        );
      }
    }

    if (seenIds.has(article.id)) {
      throw new Error(`ID duplicado encontrado em data/site-data.json: "${article.id}".`);
    }
    seenIds.add(article.id);

    if (!/^assets\/img\/[a-z0-9-]+\.jpg$/.test(article.cover)) {
      throw new Error(
        `Capa inválida no artigo "${article.id}": "${article.cover}". Use caminho em minúsculo "assets/img/<nome>.jpg".`
      );
    }

    const coverDiskPath = path.join(ROOT_DIR, article.cover);
    if (!fs.existsSync(coverDiskPath)) {
      throw new Error(`Imagem de capa ausente no disco: ${article.cover} (artigo: ${article.id}).`);
    }
    const stats = fs.statSync(coverDiskPath);
    if (stats.size <= 0) {
      throw new Error(`Imagem de capa vazia (0 bytes): ${article.cover} (artigo: ${article.id}).`);
    }
  }
}

function main() {
  if (!fs.existsSync(DATA_PATH)) {
    throw new Error(`Arquivo não encontrado: ${DATA_PATH}`);
  }

  const rawData = fs.readFileSync(DATA_PATH, 'utf8');
  let data;
  try {
    data = JSON.parse(rawData);
  } catch (err) {
    throw new Error(`Erro de sintaxe JSON em data/site-data.json: ${err.message}`);
  }

  validateSiteData(data);

  const site = data.site || { name: 'Veredas da Sabedoria', domain: 'https://veredasdasabedoria.com.br' };
  const articles = data.articles;

  if (!fs.existsSync(ARTIGOS_DIR)) {
    fs.mkdirSync(ARTIGOS_DIR, { recursive: true });
  }

  for (const article of articles) {
    const outputFile = path.join(ARTIGOS_DIR, `${article.id}.html`);
    const html = buildArticleHtml(article, site);
    fs.writeFileSync(outputFile, html, 'utf8');
    console.log(`Gerado: artigos/${article.id}.html`);
  }

  const sitemapXml = buildSitemapXml(articles, site);
  fs.writeFileSync(SITEMAP_PATH, sitemapXml, 'utf8');
  console.log(`Gerado: sitemap.xml (${articles.length + 5} URLs)`);

  const robotsTxt = buildRobotsTxt(site);
  fs.writeFileSync(ROBOTS_PATH, robotsTxt, 'utf8');
  console.log('Gerado: robots.txt');
}

main();

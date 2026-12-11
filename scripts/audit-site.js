const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function fileExistsNonEmpty(absPath) {
  return fs.existsSync(absPath) && fs.statSync(absPath).isFile() && fs.statSync(absPath).size > 0;
}

function collectHtmlFiles() {
  const rootPages = ['index.html', 'artigo.html', 'sobre.html', 'privacidade.html', 'lgpd.html', 'contato.html'];
  const artigosDir = path.join(ROOT_DIR, 'artigos');
  const artigoPages = fs.existsSync(artigosDir)
    ? fs
        .readdirSync(artigosDir)
        .filter((f) => f.endsWith('.html'))
        .map((f) => path.join('artigos', f))
    : [];
  return [...rootPages, ...artigoPages];
}

function runAudit() {
  const errors = [];
  let checkedLinks = 0;
  let checkedAssets = 0;

  // 1. Auditar data/site-data.json
  const dataPath = path.join(ROOT_DIR, 'data', 'site-data.json');
  let siteData = null;
  if (!fileExistsNonEmpty(dataPath)) {
    errors.push('Arquivo data/site-data.json ausente ou vazio.');
  } else {
    try {
      siteData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    } catch (err) {
      errors.push(`Erro de sintaxe JSON em data/site-data.json: ${err.message}`);
    }
  }

  if (siteData) {
    const articles = Array.isArray(siteData.articles) ? siteData.articles : [];
    const articleIds = new Set(articles.map((a) => a.id));
    const fallbackSet = new Set();

    for (const article of articles) {
      const coverPath = path.join(ROOT_DIR, article.cover || '');
      if (!fileExistsNonEmpty(coverPath)) {
        errors.push(`Capa ausente ou vazia (${article.id}): ${article.cover}`);
      }
      if (!article.fallbackCover || !/^https?:\/\//.test(article.fallbackCover)) {
        errors.push(`fallbackCover inválido ou ausente (${article.id})`);
      } else if (fallbackSet.has(article.fallbackCover)) {
        errors.push(`fallbackCover duplicado encontrado (${article.id}): ${article.fallbackCover}`);
      } else {
        fallbackSet.add(article.fallbackCover);
      }

      const staticPage = path.join(ROOT_DIR, 'artigos', `${article.id}.html`);
      if (!fileExistsNonEmpty(staticPage)) {
        errors.push(`Página estática não gerada para artigo "${article.id}": artigos/${article.id}.html`);
      }
    }

    for (const cur of siteData.curiosities || []) {
      if (!articleIds.has(cur.id)) {
        errors.push(`Curiosidade "${cur.title}" aponta para id inexistente: "${cur.id}"`);
      }
    }

    for (const news of siteData.worldNews || []) {
      if (!articleIds.has(news.id)) {
        errors.push(`Novidade "${news.title}" aponta para id inexistente: "${news.id}"`);
      }
    }
  }

  // 2. Auditar links internos e assets em todas as páginas HTML
  const htmlFiles = collectHtmlFiles();
  const htmlCache = new Map();

  for (const relFile of htmlFiles) {
    const absFile = path.join(ROOT_DIR, relFile);
    if (!fileExistsNonEmpty(absFile)) {
      errors.push(`Página HTML ausente ou vazia: ${relFile}`);
      continue;
    }
    htmlCache.set(relFile, fs.readFileSync(absFile, 'utf8'));
  }

  for (const [relFile, content] of htmlCache.entries()) {
    const fileDir = path.dirname(path.join(ROOT_DIR, relFile));

    // Verificar hrefs internos
    const hrefRegex = /href\s*=\s*"([^"]+)"/gi;
    let match;
    while ((match = hrefRegex.exec(content)) !== null) {
      const rawHref = match[1].trim();
      if (
        !rawHref ||
        rawHref.startsWith('http://') ||
        rawHref.startsWith('https://') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:')
      ) {
        continue;
      }

      checkedLinks += 1;
      const [pathPart, hashPart] = rawHref.split('#');
      const targetAbs = pathPart ? path.resolve(fileDir, pathPart) : path.join(ROOT_DIR, relFile);

      if (!fileExistsNonEmpty(targetAbs)) {
        errors.push(`Link quebrado em ${relFile}: href="${rawHref}" -> arquivo não encontrado`);
        continue;
      }

      if (hashPart && targetAbs.endsWith('.html')) {
        const targetRel = path.relative(ROOT_DIR, targetAbs);
        const targetHtml = htmlCache.get(targetRel) || fs.readFileSync(targetAbs, 'utf8');
        const idPattern = new RegExp(`id\\s*=\\s*"${hashPart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`);
        if (!idPattern.test(targetHtml)) {
          errors.push(`Âncora #${hashPart} não encontrada em ${targetRel} (referenciada em ${relFile})`);
        }
      }
    }

    // Verificar src locais (img, script, source)
    const srcRegex = /src\s*=\s*"([^"]+)"/gi;
    while ((match = srcRegex.exec(content)) !== null) {
      const rawSrc = match[1].trim();
      if (!rawSrc || rawSrc.startsWith('http://') || rawSrc.startsWith('https://') || rawSrc.startsWith('data:')) {
        continue;
      }
      checkedAssets += 1;
      const targetAbs = path.resolve(fileDir, rawSrc);
      if (!fileExistsNonEmpty(targetAbs)) {
        errors.push(`Asset local quebrado ou vazio em ${relFile}: src="${rawSrc}"`);
      }
    }

    // Verificar rodapé (E-mail e WhatsApp)
    if (!content.includes('mailto:menteconectada2024@gmail.com')) {
      errors.push(`Link mailto:menteconectada2024@gmail.com ausente no rodapé de ${relFile}`);
    }
    if (!content.includes('https://wa.me/5513991210619')) {
      errors.push(`Link WhatsApp wa.me/5513991210619 ausente no rodapé de ${relFile}`);
    }
  }

  // 3. Auditar E-Letter em index.html e js/app.js
  const indexHtml = htmlCache.get('index.html') || '';
  const appJs = readText('js/app.js');
  if (!indexHtml.includes('id="eletterForm"')) {
    errors.push('Formulário #eletterForm não encontrado em index.html');
  }
  if (!appJs.includes('https://formsubmit.co/ajax/menteconectada2024@gmail.com')) {
    errors.push('Integração FormSubmit (menteconectada2024@gmail.com) não encontrada em js/app.js');
  }

  // 4. Auditar sitemap.xml e robots.txt
  const sitemapPath = path.join(ROOT_DIR, 'sitemap.xml');
  const robotsPath = path.join(ROOT_DIR, 'robots.txt');
  if (!fileExistsNonEmpty(sitemapPath)) {
    errors.push('sitemap.xml ausente ou vazio.');
  } else if (siteData) {
    const sitemapText = fs.readFileSync(sitemapPath, 'utf8');
    for (const a of siteData.articles || []) {
      if (!sitemapText.includes(`/artigos/${a.id}.html`)) {
        errors.push(`sitemap.xml não contém /artigos/${a.id}.html`);
      }
    }
  }
  if (!fileExistsNonEmpty(robotsPath)) {
    errors.push('robots.txt ausente ou vazio.');
  } else {
    const robotsText = fs.readFileSync(robotsPath, 'utf8');
    if (!robotsText.includes('https://veredasdasabedoria.com.br/sitemap.xml')) {
      errors.push('robots.txt não aponta para https://veredasdasabedoria.com.br/sitemap.xml');
    }
    if (!robotsText.includes('Mediapartners-Google') || !robotsText.includes('Googlebot')) {
      errors.push('robots.txt não libera explicitamente Mediapartners-Google e Googlebot');
    }
  }

  // 5. Auditar ads.txt e tags do Google AdSense nas páginas
  const adsTxtPath = path.join(ROOT_DIR, 'ads.txt');
  if (!fileExistsNonEmpty(adsTxtPath)) {
    errors.push('ads.txt ausente ou vazio.');
  } else {
    const adsTxt = fs.readFileSync(adsTxtPath, 'utf8').trim();
    if (adsTxt !== 'google.com, pub-2832600235216910, DIRECT, f08c47fec0942fa0') {
      errors.push('ads.txt não contém exatamente a linha oficial do publisher.');
    }
  }
  for (const [relFile, content] of htmlCache.entries()) {
    if (!content.includes('ca-pub-2832600235216910')) {
      errors.push(`Tag Google AdSense (ca-pub-2832600235216910) ausente em ${relFile}`);
    }
  }

  console.log('=== AUDITORIA VEREDAS DA SABEDORIA ===');
  console.log(`Páginas HTML auditadas: ${htmlCache.size}`);
  console.log(`Links internos verificados: ${checkedLinks}`);
  console.log(`Assets locais verificados: ${checkedAssets}`);
  console.log(`Artigos em site-data.json: ${siteData ? siteData.articles.length : 0}`);

  if (errors.length > 0) {
    console.error(`\nERROS ENCONTRADOS (${errors.length}):`);
    for (const err of errors) {
      console.error(` - ${err}`);
    }
    process.exit(1);
  }

  console.log('\nRESULTADO: 0 erros! 100% dos links, imagens, SEO e formulários validados.');
}

runAudit();

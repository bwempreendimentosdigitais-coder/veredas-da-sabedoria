/* ==========================================================================
   VEREDAS DA SABEDORIA — Front-end Interativo & Animação Oceânica
   ========================================================================== */

(function initWavesAnimation() {
  const canvas = document.getElementById('wavesCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const heroVideo = document.querySelector('.hero-video');
  const videoSource = heroVideo ? heroVideo.querySelector('source') : null;
  let animationFrameId = null;
  let isFallbackActive = false;

  // Mantém o canvas oculto por padrão para nunca piscar a hero desenhada enquanto o vídeo carrega
  canvas.style.display = 'none';

  function activateCanvasFallback() {
    if (isFallbackActive) return;
    isFallbackActive = true;
    canvas.style.display = 'block';
    resizeCanvas();
    animate();
  }

  function hideCanvasFallback() {
    isFallbackActive = false;
    canvas.style.display = 'none';
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  if (heroVideo) {
    heroVideo.addEventListener('loadeddata', hideCanvasFallback, { once: true });
    heroVideo.addEventListener('playing', hideCanvasFallback, { once: true });
    heroVideo.addEventListener('error', activateCanvasFallback, { once: true });
    if (videoSource) {
      videoSource.addEventListener('error', activateCanvasFallback, { once: true });
    }
  } else {
    // Se não houver tag de vídeo, ativa o canvas imediatamente
    setTimeout(activateCanvasFallback, 0);
  }

  let width = 0;
  let height = 0;
  let tick = 0;

  function resizeCanvas() {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  }

  window.addEventListener('resize', resizeCanvas);

  // 4 camadas contínuas de ondas em tons de verde-água, oceano espumante e marinho
  const layers = [
    {
      amplitude: 22,
      wavelength: 0.0055,
      speed: 0.014,
      offsetY: 0.34,
      fill: 'rgba(13, 148, 136, 0.28)',
      foam: 'rgba(255, 255, 255, 0.38)',
      phase: 0.0
    },
    {
      amplitude: 28,
      wavelength: 0.0042,
      speed: 0.019,
      offsetY: 0.48,
      fill: 'rgba(56, 189, 248, 0.24)',
      foam: 'rgba(255, 255, 255, 0.52)',
      phase: 1.4
    },
    {
      amplitude: 18,
      wavelength: 0.0072,
      speed: 0.025,
      offsetY: 0.64,
      fill: 'rgba(45, 212, 191, 0.32)',
      foam: 'rgba(255, 255, 255, 0.68)',
      phase: 2.7
    },
    {
      amplitude: 15,
      wavelength: 0.0088,
      speed: 0.031,
      offsetY: 0.79,
      fill: 'rgba(7, 25, 44, 0.72)',
      foam: 'rgba(248, 250, 252, 0.82)',
      phase: 4.1
    }
  ];

  function drawWaveLayer(layer) {
    const baseY = height * layer.offsetY;

    ctx.beginPath();
    ctx.moveTo(0, height);

    const points = [];
    for (let x = 0; x <= width; x += 6) {
      const y =
        baseY +
        Math.sin(x * layer.wavelength + tick * layer.speed + layer.phase) *
          layer.amplitude +
        Math.cos(x * (layer.wavelength * 0.55) - tick * (layer.speed * 0.8)) *
          (layer.amplitude * 0.35);
      points.push({ x, y });
      ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = layer.fill;
    ctx.fill();

    // Crista de espuma branca sobre a onda
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (i === 0) {
        ctx.moveTo(p.x, p.y);
      } else {
        ctx.lineTo(p.x, p.y);
      }
    }
    ctx.strokeStyle = layer.foam;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  function animate() {
    if (!isFallbackActive) return;
    ctx.clearRect(0, 0, width, height);
    for (const layer of layers) {
      drawWaveLayer(layer);
    }
    tick += 1;
    animationFrameId = requestAnimationFrame(animate);
  }
})();

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text == null ? '' : String(text);
  return div.innerHTML;
}

async function loadSiteContent() {
  const articlesGrid = document.getElementById('articlesGrid');
  const curiositiesGrid = document.getElementById('curiositiesGrid');
  const newsGrid = document.getElementById('newsGrid');

  if (!articlesGrid && !curiositiesGrid && !newsGrid) return;

  try {
    const response = await fetch('data/site-data.json');
    if (!response.ok) {
      throw new Error(`Erro HTTP ${response.status} ao carregar site-data.json`);
    }

    const data = await response.json();

    if (articlesGrid && Array.isArray(data.articles)) {
      const mainArticles = data.articles.filter(
        (article) => !article.section || article.section === 'main'
      );
      articlesGrid.innerHTML = mainArticles
        .map((article) => {
          const fallbackUrl = article.fallbackCover || article.cover;
          const staticUrl = `artigos/${encodeURIComponent(article.id)}.html`;
          const dynamicFallbackUrl = `artigo.html?id=${encodeURIComponent(article.id)}`;
          return `
            <article class="article-card">
              <a
                href="${staticUrl}"
                data-fallback-url="${dynamicFallbackUrl}"
                class="card-full-link"
                aria-label="Ler ${escapeHtml(article.title)}"
              >
                <div class="article-cover-wrap">
                  <img
                    src="${escapeHtml(article.cover)}"
                    alt="${escapeHtml(article.title)}"
                    loading="lazy"
                    onerror="this.onerror=null; this.src='${escapeHtml(fallbackUrl)}';"
                  />
                  <span class="article-category-badge">${escapeHtml(article.category)}</span>
                </div>
                <div class="article-body">
                  <div class="article-meta">
                    <span class="article-ref">${escapeHtml(article.reference)}</span>
                    <span>${escapeHtml(article.readTime)}</span>
                  </div>
                  <h3 class="article-title">${escapeHtml(article.title)}</h3>
                  <p class="article-excerpt">${escapeHtml(article.excerpt)}</p>
                  <span class="article-read-more">
                    Ler mensagem completa &rarr;
                  </span>
                </div>
              </a>
            </article>
          `;
        })
        .join('');
    }

    if (curiositiesGrid && Array.isArray(data.curiosities)) {
      curiositiesGrid.innerHTML = data.curiosities
        .map((item) => {
          const staticUrl = `artigos/${encodeURIComponent(item.id)}.html`;
          const dynamicFallbackUrl = `artigo.html?id=${encodeURIComponent(item.id)}`;
          return `
          <article class="curiosity-card">
            <a
              href="${staticUrl}"
              data-fallback-url="${dynamicFallbackUrl}"
              class="card-full-link"
              aria-label="Ler ${escapeHtml(item.title)}"
            >
              <span class="curiosity-tag">${escapeHtml(item.tag)}</span>
              <h3 class="curiosity-title">${escapeHtml(item.title)}</h3>
              <p class="curiosity-text">${escapeHtml(item.text)}</p>
              <span class="card-read-indicator">Ler estudo completo &rarr;</span>
            </a>
          </article>
        `;
        })
        .join('');
    }

    if (newsGrid && Array.isArray(data.worldNews)) {
      newsGrid.innerHTML = data.worldNews
        .map((item) => {
          const staticUrl = `artigos/${encodeURIComponent(item.id)}.html`;
          const dynamicFallbackUrl = `artigo.html?id=${encodeURIComponent(item.id)}`;
          return `
          <article class="news-card">
            <a
              href="${staticUrl}"
              data-fallback-url="${dynamicFallbackUrl}"
              class="card-full-link"
              aria-label="Ler ${escapeHtml(item.title)}"
            >
              <span class="news-region">${escapeHtml(item.region)}</span>
              <h3 class="news-title">${escapeHtml(item.title)}</h3>
              <p class="news-summary">${escapeHtml(item.summary)}</p>
              <span class="card-read-indicator">Ler matéria completa &rarr;</span>
            </a>
          </article>
        `;
        })
        .join('');
    }

    // Fallback automático para artigo.html?id= caso algum HTML estático ainda não exista
    document.querySelectorAll('.card-full-link').forEach((link) => {
      link.addEventListener('click', async function (event) {
        if (window.location.protocol === 'file:') return;
        const fallback = link.getAttribute('data-fallback-url');
        if (!fallback) return;

        event.preventDefault();
        const targetHref = link.getAttribute('href');
        try {
          const check = await fetch(targetHref, { method: 'HEAD' });
          window.location.href = check.ok ? targetHref : fallback;
        } catch (_err) {
          window.location.href = fallback;
        }
      });
    });
  } catch (error) {
    console.error('Falha ao carregar conteúdo do portal:', error);
    if (articlesGrid) {
      articlesGrid.innerHTML =
        '<p>Não foi possível carregar os artigos no momento. Verifique se está servindo o site via servidor HTTP.</p>';
    }
  }
}

function initELetterForm() {
  const form = document.getElementById('eletterForm');
  const feedback = document.getElementById('eletterFeedback');
  const submitBtn = document.getElementById('eletterSubmitBtn');
  if (!form || !feedback) return;

  form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const nameInput = document.getElementById('eletterName');
    const emailInput = document.getElementById('eletterEmail');
    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';

    if (!name || !email) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Inscrevendo...';
    }

    // Fallback local em localStorage
    try {
      const storageKey = 'veredas_eletter_subscribers';
      const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
      existing.push({
        name,
        email,
        subscribedAt: new Date().toISOString()
      });
      localStorage.setItem(storageKey, JSON.stringify(existing));
    } catch (_storageErr) {
      // Ignora falhas de localStorage em navegação restrita
    }

    // Envio assíncrono via FormSubmit
    try {
      await fetch('https://formsubmit.co/ajax/menteconectada2024@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          _subject: 'Novo Inscrito - E-Letter Veredas da Sabedoria',
          _captcha: 'false',
          _template: 'table'
        })
      });
    } catch (_fetchErr) {
      // Mantém boas-vindas amigável com registro local garantido
    }

    feedback.textContent =
      'Bem-vindo(a) às Veredas da Sabedoria! Sua jornada de leitura transformadora começa agora.';
    feedback.classList.add('is-visible');
    form.reset();

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Quero Receber a E-Letter';
    }
  });
}

document.addEventListener('DOMContentLoaded', function () {
  loadSiteContent();
  initELetterForm();
});

# Guia de Publicação no GitHub & Deploy Automático na Hostinger

Este projeto está configurado com **GitHub Actions** para gerar automaticamente as páginas estáticas de SEO (`/artigos/*.html` e `sitemap.xml`) e publicar o site no domínio **veredasdasabedoria.com.br** (pasta `public_html/` da Hostinger) a cada `push` na branch `main`.

---

## 1. Comandos Git Iniciais (Enviar para o GitHub)

No terminal, dentro da pasta raiz do projeto, execute:

```bash
git init
git add .
git commit -m "Versão inicial - Veredas da Sabedoria"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/veredas-da-sabedoria.git
git push -u origin main
```

> Substitua `https://github.com/SEU-USUARIO/veredas-da-sabedoria.git` pela URL real do seu repositório no GitHub.

---

## 2. Configurar os 3 Secrets no GitHub

No seu repositório do GitHub, acesse:
**Settings → Secrets and variables → Actions → New repository secret**

Cadastre exatamente os 3 segredos abaixo com os dados de FTP do painel **hPanel da Hostinger** (em *Arquivos → Contas FTP*):

| Nome do Secret | Valor |
| --- | --- |
| `FTP_SERVER` | Endereço do servidor FTP (ex.: `ftp.veredasdasabedoria.com.br` ou IP do servidor) |
| `FTP_USERNAME` | Usuário FTP da Hostinger (ex.: `u123456789`) |
| `FTP_PASSWORD` | Senha da conta FTP |

---

## 3. Como Funciona o Deploy Automático

1. Sempre que você publicar um novo artigo via `admin.html`, atualizar `data/site-data.json` e fizer `git push origin main`:
2. O workflow `.github/workflows/deploy-hostinger.yml` será disparado automaticamente.
3. Ele executará `node scripts/build-static-seo.js` no servidor do GitHub Actions e enviará os arquivos públicos para `public_html/` na Hostinger (ignorando `.git*`, `.github*`, `node_modules*` e `scripts*`).
4. Você também pode rodar o deploy manualmente a qualquer momento na aba **Actions** do GitHub clicando em **Run workflow**.

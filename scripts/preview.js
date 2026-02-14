#!/usr/bin/env node

/**
 * 预览脚本 — 生成一个 HTML 页面展示所有字体效果
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const FONTS_DIR = path.join(ROOT, 'fonts');
const META_FILE = path.join(FONTS_DIR, 'font-meta.json');

if (!fs.existsSync(META_FILE)) {
  console.error('❌ 找不到 fonts/font-meta.json，请先运行 npm run build');
  process.exit(1);
}

const fonts = JSON.parse(fs.readFileSync(META_FILE, 'utf-8'));

function getFontFormat(filename) {
  const ext = path.extname(filename).toLowerCase();
  const map = { '.ttf': 'truetype', '.otf': 'opentype', '.woff': 'woff', '.woff2': 'woff2' };
  return map[ext] || 'truetype';
}

const fontFaces = fonts
  .map(
    (f) => `
@font-face {
  font-family: '${f.family}';
  src: url('./fonts/${f.file}') format('${getFontFormat(f.file)}');
  font-weight: ${f.weight};
  font-style: ${f.style};
  font-display: swap;
}`
  )
  .join('\n');

const fontCards = fonts
  .map(
    (f) => `
    <div class="card">
      <div class="card-header">
        <h3>${f.displayName}</h3>
        <span class="badge">font-family: '${f.family}'</span>
        <span class="badge">weight: ${f.weight}</span>
      </div>
      <p class="desc">${f.description}</p>
      <div class="preview" style="font-family: '${f.family}', sans-serif; font-weight: ${f.weight};">
        <p class="large">风雨送春归，飞雪迎春到</p>
        <p class="medium">已是悬崖百丈冰，犹有花枝俏。俏也不争春，只把春来报。</p>
        <p class="small">待到山花烂漫时，她在丛中笑。The quick brown fox jumps over the lazy dog. 0123456789</p>
      </div>
      <div class="usage">
        <code>import '@aspect/chinese-fonts/css/${f.family}.css';</code>
      </div>
    </div>`
  )
  .join('\n');

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>中文字体预览 — chinese-fonts</title>
  <style>
    ${fontFaces}

    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #f5f5f7;
      color: #1d1d1f;
      padding: 40px 20px;
    }
    h1 { text-align: center; font-size: 2rem; margin-bottom: 8px; }
    .subtitle { text-align: center; color: #86868b; margin-bottom: 40px; }
    .container { max-width: 900px; margin: 0 auto; }
    .card {
      background: #fff;
      border-radius: 16px;
      padding: 32px;
      margin-bottom: 24px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    }
    .card-header { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
    .card-header h3 { font-size: 1.2rem; }
    .badge {
      font-size: 0.75rem;
      background: #f0f0f0;
      padding: 2px 10px;
      border-radius: 12px;
      color: #666;
      font-family: monospace;
    }
    .desc { color: #86868b; font-size: 0.9rem; margin-bottom: 16px; }
    .preview .large { font-size: 2.5rem; margin-bottom: 12px; }
    .preview .medium { font-size: 1.5rem; margin-bottom: 8px; }
    .preview .small { font-size: 1rem; color: #555; }
    .usage {
      margin-top: 16px;
      padding: 10px 16px;
      background: #f8f8f8;
      border-radius: 8px;
    }
    .usage code { font-size: 0.85rem; color: #e45649; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🀄 中文字体预览</h1>
    <p class="subtitle">共 ${fonts.length} 个字体 — chinese-fonts</p>
    ${fontCards}
  </div>
</body>
</html>`;

const outFile = path.join(ROOT, 'preview.html');
fs.writeFileSync(outFile, html, 'utf-8');
console.log(`\n🌐 预览页面已生成: preview.html`);
console.log(`   用浏览器打开 preview.html 即可查看所有字体效果\n`);

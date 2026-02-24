#!/usr/bin/env node

/**
 * 预览脚本 — 生成一个 HTML 页面展示所有字体效果
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CSS_DIR = path.join(ROOT, 'css');
const META_FILE = path.join(ROOT, 'fonts', 'font-meta.json');

if (!fs.existsSync(META_FILE)) {
  console.error('❌ 找不到 fonts/font-meta.json，请先运行 npm run build');
  process.exit(1);
}

const metas = JSON.parse(fs.readFileSync(META_FILE, 'utf-8'));

// 读取构建好的 index.css（包含 woff2 引用）
let allCSS = '';
const cssFile = path.join(CSS_DIR, 'index.css');
if (fs.existsSync(cssFile)) {
  // 把 ../fonts/ 替换为 ./fonts/（preview.html 在项目根目录）
  allCSS = fs.readFileSync(cssFile, 'utf-8').replace(/\.\.\/fonts\//g, './fonts/');
}

const previewText = '中文字体预览 Chinese Font Preview 1234567890';
const pangram = '天地玄黄，宇宙洪荒。日月盈昃，辰宿列张。寒来暑往，秋收冬藏。';

const fontCards = metas
  .map(
    (meta) => `
    <div class="card">
      <div class="card-header">
        <h2>${meta.displayName}</h2>
        <span class="meta">font-family: '${meta.family}' | weight: ${meta.weight} | style: ${meta.style}</span>
      </div>
      <div class="preview" style="font-family: '${meta.family}'; font-weight: ${meta.weight}; font-style: ${meta.style};">
        <p class="large">${previewText}</p>
        <p class="medium">${pangram}</p>
        <p class="small">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz !@#$%^&*()</p>
      </div>
      <div class="usage">
        <code>font-family: '${meta.family}'; /* ${meta.description || ''} */</code>
      </div>
    </div>`
  )
  .join('\n');

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>中文字体预览 — chinese-fonts</title>
  <style>
    ${allCSS}

    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #f5f5f5;
      padding: 40px 20px;
      color: #333;
    }
    h1 {
      text-align: center;
      margin-bottom: 10px;
      font-size: 28px;
    }
    .subtitle {
      text-align: center;
      color: #888;
      margin-bottom: 40px;
      font-size: 14px;
    }
    .container {
      max-width: 900px;
      margin: 0 auto;
    }
    .card {
      background: #fff;
      border-radius: 12px;
      padding: 30px;
      margin-bottom: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      transition: box-shadow 0.2s;
    }
    .card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
    .card-header { margin-bottom: 20px; }
    .card-header h2 { font-size: 18px; margin-bottom: 6px; }
    .card-header .meta { font-size: 12px; color: #999; font-family: monospace; }
    .preview .large { font-size: 36px; margin-bottom: 12px; line-height: 1.4; }
    .preview .medium { font-size: 22px; margin-bottom: 10px; line-height: 1.6; color: #555; }
    .preview .small { font-size: 16px; color: #888; line-height: 1.6; }
    .usage {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #eee;
    }
    .usage code {
      background: #f0f0f0;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 13px;
      color: #e06c75;
    }
    .footer {
      text-align: center;
      color: #bbb;
      font-size: 12px;
      margin-top: 40px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🀄 中文字体预览</h1>
    <p class="subtitle">共 ${metas.length} 个字体 · 由构建脚本自动生成</p>
    ${fontCards}
    <p class="footer">Generated at ${new Date().toLocaleString('zh-CN')}</p>
  </div>
</body>
</html>`;

const outFile = path.join(ROOT, 'preview.html');
fs.writeFileSync(outFile, html, 'utf-8');
console.log('✅ 预览页面已生成: preview.html');
console.log('   在浏览器中打开: open preview.html');

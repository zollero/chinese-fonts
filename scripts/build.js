#!/usr/bin/env node

/**
 * 构建脚本 — 根据 fonts/font-meta.json 自动生成：
 *   1. css/index.css          — 汇总所有字体的 @font-face
 *   2. css/<family>.css       — 每个字体单独的 CSS 文件
 *   3. index.js / index.d.ts  — JS/TS 入口
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const FONTS_DIR = path.join(ROOT, 'fonts');
const CSS_DIR = path.join(ROOT, 'css');
const META_FILE = path.join(FONTS_DIR, 'font-meta.json');

// ── 读取字体元数据 ──────────────────────────────────────
if (!fs.existsSync(META_FILE)) {
  console.error('❌ 找不到 fonts/font-meta.json，请先添加字体元数据');
  process.exit(1);
}

const fonts = JSON.parse(fs.readFileSync(META_FILE, 'utf-8'));

// ── 确保 css 目录存在 ──────────────────────────────────
if (!fs.existsSync(CSS_DIR)) {
  fs.mkdirSync(CSS_DIR, { recursive: true });
}

// ── 辅助：获取字体格式 ─────────────────────────────────
function getFontFormat(filename) {
  const ext = path.extname(filename).toLowerCase();
  const map = {
    '.ttf': 'truetype',
    '.otf': 'opentype',
    '.woff': 'woff',
    '.woff2': 'woff2',
    '.eot': 'embedded-opentype',
  };
  return map[ext] || 'truetype';
}

// ── 生成单个字体的 @font-face ──────────────────────────
function generateFontFace(font) {
  const format = getFontFormat(font.file);
  return `/* ${font.displayName} */
@font-face {
  font-family: '${font.family}';
  src: url('../fonts/${font.file}') format('${format}');
  font-weight: ${font.weight};
  font-style: ${font.style};
  font-display: swap;
}

.font-${font.family.toLowerCase()} {
  font-family: '${font.family}', sans-serif;
}
`;
}

// ── 生成各文件 ─────────────────────────────────────────
const allCss = [];

fonts.forEach((font) => {
  const css = generateFontFace(font);
  allCss.push(css);

  // 单独的 CSS 文件
  const singleFile = path.join(CSS_DIR, `${font.family}.css`);
  fs.writeFileSync(singleFile, css, 'utf-8');
  console.log(`  ✅ css/${font.family}.css`);
});

// 汇总 CSS
const indexCss = `/**
 * chinese-fonts — 精选中文字体集合
 * 自动生成，请勿手动修改
 * 生成时间: ${new Date().toISOString()}
 */

${allCss.join('\n')}`;

fs.writeFileSync(path.join(CSS_DIR, 'index.css'), indexCss, 'utf-8');
console.log('  ✅ css/index.css');

// ── index.js ───────────────────────────────────────────
const indexJs = `/**
 * chinese-fonts — 精选中文字体集合
 *
 * 使用方式:
 *   import '@aspect/chinese-fonts';            // 引入全部字体 CSS
 *   import '@aspect/chinese-fonts/css/index.css';
 *   import '@aspect/chinese-fonts/css/<Family>.css'; // 按需引入
 */

const fontMeta = ${JSON.stringify(fonts, null, 2)};

module.exports = fontMeta;
module.exports.fonts = fontMeta;
module.exports.default = fontMeta;
`;

fs.writeFileSync(path.join(ROOT, 'index.js'), indexJs, 'utf-8');
console.log('  ✅ index.js');

// ── index.d.ts ─────────────────────────────────────────
const indexDts = `interface ChineseFontMeta {
  file: string;
  family: string;
  displayName: string;
  weight: string;
  style: string;
  description: string;
}

declare const fonts: ChineseFontMeta[];
export default fonts;
export { fonts };
`;

fs.writeFileSync(path.join(ROOT, 'index.d.ts'), indexDts, 'utf-8');
console.log('  ✅ index.d.ts');

console.log(`\n🎉 构建完成！共处理 ${fonts.length} 个字体`);

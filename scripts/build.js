#!/usr/bin/env node

/**
 * 构建脚本 — 根据 fonts/font-meta.json 自动生成：
 *   1. fonts/*.woff2              — ttf 转 woff2 压缩
 *   2. css/index.css              — 汇总所有字体的 @font-face（相对路径，npm 包使用）
 *   3. css/<family>.css           — 每个字体单独的 CSS 文件
 *   4. dist/css/unpkg.css         — CDN 绝对路径版（unpkg）
 *   5. dist/css/jsdelivr.css      — CDN 绝对路径版（jsdelivr）
 *   6. wxss/index.wxss            — 微信小程序版（CDN 绝对路径，兼容 wxss 语法）
 *   7. wxss/<family>.wxss         — 微信小程序单字体文件
 *   8. index.js / index.d.ts      — JS/TS 入口
 */

const fs = require('fs');
const path = require('path');
const Fontmin = require('fontmin');

const ROOT = path.resolve(__dirname, '..');
const FONTS_DIR = path.join(ROOT, 'fonts');
const CSS_DIR = path.join(ROOT, 'css');
const DIST_DIR = path.join(ROOT, 'dist');
const WXSS_DIR = path.join(ROOT, 'wxss');
const META_FILE = path.join(FONTS_DIR, 'font-meta.json');

// 读取 package.json
const pkg = require('../package.json');
const PKG_NAME = pkg.name;

// ── 工具函数 ───────────────────────────────────────────
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getBaseName(file) {
  return path.basename(file, path.extname(file));
}

// ── 使用 fontmin 将 ttf 转换为 woff2 ────────────────────
function convertToWoff2(srcFile, destDir) {
  return new Promise((resolve, reject) => {
    const baseName = getBaseName(srcFile);
    const fontmin = new Fontmin()
      .src(srcFile)
      .use(Fontmin.ttf2woff2())
      .dest(destDir);

    fontmin.run((err) => {
      if (err) {
        reject(err);
        return;
      }
      const woff2File = path.join(destDir, baseName + '.woff2');
      resolve(fs.existsSync(woff2File) ? woff2File : null);
    });
  });
}

// ── 生成 @font-face CSS ────────────────────────────────
function generateFontFace(meta, hasWoff2, fontPathPrefix) {
  const baseName = getBaseName(meta.file);
  const srcParts = [];

  if (hasWoff2) {
    srcParts.push(`url('${fontPathPrefix}${baseName}.woff2') format('woff2')`);
  }
  srcParts.push(`url('${fontPathPrefix}${meta.file}') format('truetype')`);

  return `/* ${meta.displayName} */
@font-face {
  font-family: '${meta.family}';
  font-weight: ${meta.weight};
  font-style: ${meta.style};
  font-display: swap;
  src: ${srcParts.join(',\n       ')};
}
`;
}

// ── 生成微信小程序 wxss @font-face ─────────────────────
function generateWxssFontFace(meta, hasWoff2, fontPathPrefix) {
  const baseName = getBaseName(meta.file);
  // 微信小程序优先使用 woff2（体积小），回退 ttf
  const srcParts = [];
  if (hasWoff2) {
    srcParts.push(`url('${fontPathPrefix}${baseName}.woff2') format('woff2')`);
  }
  srcParts.push(`url('${fontPathPrefix}${meta.file}') format('truetype')`);

  // 注意：wxss 不支持 font-display 属性
  return `/* ${meta.displayName} */\n@font-face {\n  font-family: '${meta.family}';\n  font-weight: ${meta.weight};\n  font-style: ${meta.style};\n  src: ${srcParts.join(',\n       ')};\n}\n`;
}

// ── 生成 JS 入口 ───────────────────────────────────────
function generateJSEntry(metas, woff2Results) {
  const fontsData = metas.map((meta) => {
    const baseName = getBaseName(meta.file);
    return {
      family: meta.family,
      displayName: meta.displayName,
      weight: meta.weight,
      style: meta.style,
      files: {
        ttf: `fonts/${meta.file}`,
        ...(woff2Results[meta.family] ? { woff2: `fonts/${baseName}.woff2` } : {}),
      },
      css: `css/${meta.family}.css`,
    };
  });

  const jsContent = `/**
 * ${pkg.description}
 * @module ${PKG_NAME}
 */

'use strict';

var fonts = ${JSON.stringify(fontsData, null, 2)};

/**
 * 获取所有字体信息
 * @returns {Array} 字体信息数组
 */
function getAllFonts() {
  return fonts;
}

/**
 * 根据 family 名获取字体信息
 * @param {string} family - 字体 family 名
 * @returns {Object|undefined} 字体信息
 */
function getFont(family) {
  return fonts.find(function(f) { return f.family === family; });
}

/**
 * 获取所有字体的 font-family 名称列表
 * @returns {string[]} font-family 名称数组
 */
function getFamilyNames() {
  return fonts.map(function(f) { return f.family; });
}

module.exports = fonts;
module.exports.fonts = fonts;
module.exports.getAllFonts = getAllFonts;
module.exports.getFont = getFont;
module.exports.getFamilyNames = getFamilyNames;
module.exports.default = fonts;
`;

  fs.writeFileSync(path.join(ROOT, 'index.js'), jsContent, 'utf-8');

  // TypeScript 类型定义
  const dtsContent = `/**
 * ${pkg.description}
 */

export interface FontInfo {
  /** 字体 family 名（英文） */
  family: string;
  /** 字体显示名称（中文） */
  displayName: string;
  /** 字重 */
  weight: string;
  /** 字体风格 */
  style: string;
  /** 字体文件路径 */
  files: {
    ttf: string;
    woff2?: string;
  };
  /** CSS 文件路径 */
  css: string;
}

/** 全部字体信息 */
declare const fonts: FontInfo[];
export default fonts;
export { fonts };

/** 获取所有字体信息 */
export declare function getAllFonts(): FontInfo[];

/** 根据 family 名获取字体信息 */
export declare function getFont(family: string): FontInfo | undefined;

/** 获取所有字体的 font-family 名称列表 */
export declare function getFamilyNames(): string[];
`;

  fs.writeFileSync(path.join(ROOT, 'index.d.ts'), dtsContent, 'utf-8');
}

// ── 主构建流程 ─────────────────────────────────────────
async function build() {
  console.log('🔨 开始构建...\n');

  // 读取字体元数据
  if (!fs.existsSync(META_FILE)) {
    console.error('❌ 找不到 fonts/font-meta.json，请先添加字体元数据');
    process.exit(1);
  }
  const metas = JSON.parse(fs.readFileSync(META_FILE, 'utf-8'));

  // 确保输出目录存在
  ensureDir(CSS_DIR);
  ensureDir(path.join(DIST_DIR, 'css'));
  ensureDir(WXSS_DIR);

  // CDN 基础路径
  const unpkgBase = `https://unpkg.com/${PKG_NAME}@latest`;
  const jsdelivrBase = `https://cdn.jsdelivr.net/npm/${PKG_NAME}@latest`;

  const woff2Results = {};

  // ── 1. 转换字体为 woff2 ────────────────────────────────
  console.log('📦 转换字体为 woff2 格式...');
  for (const meta of metas) {
    const srcFile = path.join(FONTS_DIR, meta.file);
    if (!fs.existsSync(srcFile)) {
      console.warn(`  ⚠️  字体文件不存在: ${meta.file}，跳过`);
      woff2Results[meta.family] = false;
      continue;
    }

    try {
      const result = await convertToWoff2(srcFile, FONTS_DIR);
      woff2Results[meta.family] = result !== null;
      if (result) {
        const originalSize = fs.statSync(srcFile).size;
        const woff2Size = fs.statSync(result).size;
        const ratio = ((1 - woff2Size / originalSize) * 100).toFixed(1);
        console.log(`  ✅ ${meta.file} → woff2 (压缩 ${ratio}%)`);
      } else {
        console.log(`  ⚠️  ${meta.file} woff2 转换失败，将使用 ttf`);
      }
    } catch (err) {
      console.warn(`  ⚠️  ${meta.file} 转换出错: ${err.message}`);
      woff2Results[meta.family] = false;
    }
  }

  // ── 2. 生成 CSS 文件 ───────────────────────────────────
  console.log('\n📝 生成 CSS 文件...');
  const allLocalCSS = [];
  const allUnpkgCSS = [];
  const allJsdelivrCSS = [];

  for (const meta of metas) {
    const hasWoff2 = woff2Results[meta.family] || false;

    // npm 包用的相对路径版 CSS
    const localCSS = generateFontFace(meta, hasWoff2, '../fonts/');
    allLocalCSS.push(localCSS);
    fs.writeFileSync(path.join(CSS_DIR, `${meta.family}.css`), localCSS, 'utf-8');
    console.log(`  ✅ css/${meta.family}.css`);

    // CDN 版
    allUnpkgCSS.push(generateFontFace(meta, hasWoff2, `${unpkgBase}/fonts/`));
    allJsdelivrCSS.push(generateFontFace(meta, hasWoff2, `${jsdelivrBase}/fonts/`));
  }

  // 汇总 CSS（本地版）
  const localHeader = `/**\n * ${PKG_NAME} — ${pkg.description}\n * 自动生成，请勿手动修改\n */\n\n`;
  fs.writeFileSync(path.join(CSS_DIR, 'index.css'), localHeader + allLocalCSS.join('\n'), 'utf-8');
  console.log('  ✅ css/index.css');

  // unpkg CDN 版
  const unpkgHeader = `/**\n * ${PKG_NAME} — unpkg CDN 版本\n * 使用: <link rel="stylesheet" href="${unpkgBase}/dist/css/unpkg.css">\n */\n\n`;
  fs.writeFileSync(path.join(DIST_DIR, 'css', 'unpkg.css'), unpkgHeader + allUnpkgCSS.join('\n'), 'utf-8');
  console.log('  ✅ dist/css/unpkg.css');

  // jsdelivr CDN 版
  const jsdelivrHeader = `/**\n * ${PKG_NAME} — jsdelivr CDN 版本\n * 使用: <link rel="stylesheet" href="${jsdelivrBase}/dist/css/jsdelivr.css">\n */\n\n`;
  fs.writeFileSync(path.join(DIST_DIR, 'css', 'jsdelivr.css'), jsdelivrHeader + allJsdelivrCSS.join('\n'), 'utf-8');
  console.log('  ✅ dist/css/jsdelivr.css');

  // ── 3. 生成微信小程序 wxss 文件 ─────────────────────────
  console.log('\n📝 生成微信小程序 wxss 文件...');
  const allWxss = [];

  for (const meta of metas) {
    const hasWoff2 = woff2Results[meta.family] || false;
    // wxss 使用 jsdelivr CDN 路径（国内访问更快）
    const wxss = generateWxssFontFace(meta, hasWoff2, `${jsdelivrBase}/fonts/`);
    allWxss.push(wxss);

    // 单独的 wxss 文件
    fs.writeFileSync(path.join(WXSS_DIR, `${meta.family}.wxss`), wxss, 'utf-8');
    console.log(`  ✅ wxss/${meta.family}.wxss`);
  }

  // 汇总 wxss
  const wxssHeader = `/**\n * ${PKG_NAME} — 微信小程序版\n * 使用: @import '/wxss/index.wxss'; 或复制内容到 app.wxss\n * 字体通过 jsdelivr CDN 加载\n */\n\n`;
  fs.writeFileSync(path.join(WXSS_DIR, 'index.wxss'), wxssHeader + allWxss.join('\n'), 'utf-8');
  console.log('  ✅ wxss/index.wxss');

  // ── 4. 生成 JS/TS 入口 ─────────────────────────────────
  console.log('\n📝 生成 JS 入口...');
  generateJSEntry(metas, woff2Results);
  console.log('  ✅ index.js');
  console.log('  ✅ index.d.ts');

  // ── 5. 完成 ────────────────────────────────────────────
  console.log(`\n✨ 构建完成！共处理 ${metas.length} 个字体\n`);
  console.log('📖 使用方式:');
  console.log(`  NPM:      import '${PKG_NAME}/css/index.css'`);
  console.log(`  unpkg:    <link rel="stylesheet" href="${unpkgBase}/css/index.css">`);
  console.log(`  jsdelivr: <link rel="stylesheet" href="${jsdelivrBase}/css/index.css">`);
  console.log(`  小程序:   将 wxss/index.wxss 内容复制到 app.wxss`);
  console.log('');
}

build().catch((err) => {
  console.error('❌ 构建失败:', err);
  process.exit(1);
});

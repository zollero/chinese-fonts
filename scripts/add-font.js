#!/usr/bin/env node

/**
 * 添加新字体的交互式脚本
 *
 * 用法:
 *   node scripts/add-font.js <字体文件路径> [--family <名称>] [--display <中文名>] [--weight <权重>]
 *
 * 示例:
 *   node scripts/add-font.js ~/Downloads/MyFont.ttf --family MyFont --display "我的字体" --weight 400
 *   npm run add-font -- ~/Downloads/MyFont.ttf --family MyFont --display "我的字体"
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const ROOT = path.resolve(__dirname, '..');
const FONTS_DIR = path.join(ROOT, 'fonts');
const META_FILE = path.join(FONTS_DIR, 'font-meta.json');

// ── 解析命令行参数 ──────────────────────────────────────
const args = process.argv.slice(2);

if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
  console.log(`
📦 添加中文字体到项目

用法:
  npm run add-font -- <字体文件路径> [选项]

选项:
  --family  <名称>     字体族名 (英文, 用于 CSS font-family)
  --display <中文名>    字体中文显示名
  --weight  <权重>     字体权重 (100-900, 默认 400)
  --style   <样式>     字体样式 (normal/italic, 默认 normal)
  --desc    <描述>     字体描述

示例:
  npm run add-font -- ~/Downloads/HanYi.ttf --family HanYi --display "汉仪字体"
`);
  process.exit(0);
}

function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : null;
}

const srcFile = args[0];

if (!fs.existsSync(srcFile)) {
  console.error(`❌ 文件不存在: ${srcFile}`);
  process.exit(1);
}

const ext = path.extname(srcFile).toLowerCase();
if (!['.ttf', '.otf', '.woff', '.woff2'].includes(ext)) {
  console.error(`❌ 不支持的字体格式: ${ext}（支持 .ttf / .otf / .woff / .woff2）`);
  process.exit(1);
}

// ── 读取现有元数据 ──────────────────────────────────────
let fonts = [];
if (fs.existsSync(META_FILE)) {
  fonts = JSON.parse(fs.readFileSync(META_FILE, 'utf-8'));
}

const fileName = path.basename(srcFile);
const baseName = path.basename(srcFile, ext);

// 检查是否已存在
if (fonts.some((f) => f.file === fileName)) {
  console.error(`⚠️ 字体 ${fileName} 已存在，跳过添加`);
  process.exit(1);
}

// ── 收集信息 ─────────────────────────────────────────────
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(question, defaultVal) {
  return new Promise((resolve) => {
    const prompt = defaultVal ? `${question} (${defaultVal}): ` : `${question}: `;
    rl.question(prompt, (answer) => resolve(answer.trim() || defaultVal || ''));
  });
}

async function main() {
  const family = getArg('family') || (await ask('字体族名 (英文)', baseName));
  const displayName = getArg('display') || (await ask('中文显示名', family));
  const weight = getArg('weight') || (await ask('字体权重 (100-900)', '400'));
  const style = getArg('style') || (await ask('字体样式 (normal/italic)', 'normal'));
  const description = getArg('desc') || (await ask('字体描述', `${displayName}中文字体`));

  rl.close();

  // 复制字体文件
  const destFile = path.join(FONTS_DIR, fileName);
  if (!fs.existsSync(destFile)) {
    fs.copyFileSync(srcFile, destFile);
    console.log(`📁 已复制字体文件到 fonts/${fileName}`);
  }

  // 更新元数据
  const newFont = {
    file: fileName,
    family,
    displayName,
    weight,
    style,
    description,
  };

  fonts.push(newFont);
  fs.writeFileSync(META_FILE, JSON.stringify(fonts, null, 2), 'utf-8');
  console.log(`📝 已更新 fonts/font-meta.json`);

  console.log(`\n✅ 字体 "${displayName}" 添加成功！`);
  console.log(`   运行 npm run build 生成 CSS 文件`);
  console.log(`   运行 npm run preview 预览所有字体`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

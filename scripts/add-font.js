#!/usr/bin/env node

/**
 * 添加新字体的交互式脚本
 *
 * 用法:
 *   npm run add-font -- <字体文件路径> [选项]
 *
 * 选项:
 *   --family  <名称>    字体族名 (英文, 用于 CSS font-family)
 *   --display <中文名>   字体中文显示名
 *   --weight  <权重>    字体权重 (100-900, 默认 400)
 *   --style   <样式>    字体样式 (normal/italic, 默认 normal)
 *   --desc    <描述>    字体描述
 *
 * 示例:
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
  --family  <名称>    字体族名 (英文, 用于 CSS font-family)
  --display <中文名>   字体中文显示名
  --weight  <权重>    字体权重 (100-900, 默认 400)
  --style   <样式>    字体样式 (normal/italic, 默认 normal)
  --desc    <描述>    字体描述

示例:
  npm run add-font -- ~/Downloads/HanYi.ttf --family HanYi --display "汉仪字体"
`);
  process.exit(0);
}

function getArg(name) {
  const idx = args.indexOf('--' + name);
  return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : null;
}

const srcFile = path.resolve(args[0]);

if (!fs.existsSync(srcFile)) {
  console.error('❌ 文件不存在: ' + srcFile);
  process.exit(1);
}

const ext = path.extname(srcFile).toLowerCase();
if (['.ttf', '.otf', '.woff', '.woff2'].indexOf(ext) === -1) {
  console.error('❌ 不支持的字体格式: ' + ext + '（支持 .ttf / .otf / .woff / .woff2）');
  process.exit(1);
}

// ── 读取现有元数据 ──────────────────────────────────────
var fonts = [];
if (fs.existsSync(META_FILE)) {
  fonts = JSON.parse(fs.readFileSync(META_FILE, 'utf-8'));
}

var fileName = path.basename(srcFile);
var baseName = path.basename(srcFile, ext);

// ── 收集信息 ─────────────────────────────────────────────
var rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(question, defaultVal) {
  return new Promise(function (resolve) {
    var prompt = defaultVal ? question + ' (' + defaultVal + '): ' : question + ': ';
    rl.question(prompt, function (answer) {
      resolve(answer.trim() || defaultVal || '');
    });
  });
}

async function main() {
  var family = getArg('family') || (await ask('字体族名 (英文)', baseName));
  var displayName = getArg('display') || (await ask('中文显示名', family));
  var weight = getArg('weight') || (await ask('字体权重 (100-900)', '400'));
  var style = getArg('style') || (await ask('字体样式 (normal/italic)', 'normal'));
  var description = getArg('desc') || (await ask('字体描述', displayName + '中文字体'));

  rl.close();

  // 检查是否已存在
  var existingIndex = fonts.findIndex(function (f) { return f.family === family; });

  // 复制字体文件
  var destFile = path.join(FONTS_DIR, fileName);
  if (fs.existsSync(destFile) && existingIndex === -1) {
    console.log('⚠️  文件 ' + fileName + ' 已存在，将覆盖');
  }
  fs.copyFileSync(srcFile, destFile);
  console.log('📁 已复制字体文件到 fonts/' + fileName);

  // 更新元数据
  var newFont = {
    file: fileName,
    family: family,
    displayName: displayName,
    weight: weight,
    style: style,
    description: description,
  };

  if (existingIndex >= 0) {
    fonts[existingIndex] = newFont;
    console.log('📝 更新已有字体: ' + family);
  } else {
    fonts.push(newFont);
    console.log('📝 添加新字体: ' + family);
  }

  fs.writeFileSync(META_FILE, JSON.stringify(fonts, null, 2) + '\n', 'utf-8');

  console.log('\n✅ 字体 "' + displayName + '" 添加成功！');
  console.log('   运行 npm run build 生成 CSS 和 woff2');
  console.log('   运行 npm run preview 预览所有字体');
}

main().catch(function (err) {
  console.error(err);
  process.exit(1);
});

/**
 * 精选中文字体集合，提供 CSS @font-face 声明，支持 Web 端快速引用
 * @module custom-chinese-fonts
 */

'use strict';

var fonts = [
  {
    "family": "AiDianFengYa",
    "displayName": "爱点风雅黑",
    "weight": "900",
    "style": "normal",
    "files": {
      "ttf": "fonts/AiDianFengYa-Black.ttf",
      "woff2": "fonts/AiDianFengYa-Black.woff2"
    },
    "css": "css/AiDianFengYa.css"
  },
  {
    "family": "ChenYuluoyan",
    "displayName": "沉鱼落雁细体",
    "weight": "100",
    "style": "normal",
    "files": {
      "ttf": "fonts/ChenYuluoyan-Thin.ttf",
      "woff2": "fonts/ChenYuluoyan-Thin.woff2"
    },
    "css": "css/ChenYuluoyan.css"
  },
  {
    "family": "JingNanBoBoHei",
    "displayName": "京南波波黑粗体",
    "weight": "700",
    "style": "normal",
    "files": {
      "ttf": "fonts/JingNanBoBoHei-Bold-2.ttf",
      "woff2": "fonts/JingNanBoBoHei-Bold-2.woff2"
    },
    "css": "css/JingNanBoBoHei.css"
  }
];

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

/**
 * chinese-fonts — 精选中文字体集合
 *
 * 使用方式:
 *   import '@aspect/chinese-fonts';            // 引入全部字体 CSS
 *   import '@aspect/chinese-fonts/css/index.css';
 *   import '@aspect/chinese-fonts/css/<Family>.css'; // 按需引入
 */

const fontMeta = [
  {
    "file": "AiDianFengYa-Black.ttf",
    "family": "AiDianFengYa",
    "displayName": "爱点风雅黑",
    "weight": "900",
    "style": "normal",
    "description": "爱点风雅黑体，适用于标题、海报等场景"
  },
  {
    "file": "ChenYuluoyan-Thin.ttf",
    "family": "ChenYuluoyan",
    "displayName": "沉鱼落雁细体",
    "weight": "100",
    "style": "normal",
    "description": "沉鱼落雁细体，纤细优雅的中文字体"
  },
  {
    "file": "JingNanBoBoHei-Bold-2.ttf",
    "family": "JingNanBoBoHei",
    "displayName": "京南波波黑粗体",
    "weight": "700",
    "style": "normal",
    "description": "京南波波黑粗体，活泼可爱的标题字体"
  }
];

module.exports = fontMeta;
module.exports.fonts = fontMeta;
module.exports.default = fontMeta;

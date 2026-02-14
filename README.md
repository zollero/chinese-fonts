# chinese-fonts

> 🀄 精选中文字体集合，提供 CSS `@font-face` 声明，支持 Web 端快速引用。

## 📦 安装

```bash
npm install @aspect/chinese-fonts
```

## 🚀 使用方式

### 方式一：引入全部字体

```css
/* 在 CSS 中 */
@import '@aspect/chinese-fonts/css/index.css';
```

```js
// 在 JS/TS 中 (需要构建工具支持)
import '@aspect/chinese-fonts/css/index.css';
```

### 方式二：按需引入单个字体

```css
@import '@aspect/chinese-fonts/css/AiDianFengYa.css';
```

```js
import '@aspect/chinese-fonts/css/ChenYuluoyan.css';
```

### 方式三：在 HTML 中使用

```html
<style>
  h1 { font-family: 'AiDianFengYa', sans-serif; }
</style>
```

也可以直接使用内置的 CSS 工具类：

```html
<h1 class="font-aidianfengya">风雨送春归</h1>
```

## 🗂 字体列表

| 字体名 | CSS family | 权重 | 描述 |
| --- | --- | --- | --- |
| 爱点风雅黑 | `AiDianFengYa` | 900 | 适用于标题、海报等场景 |
| 沉鱼落雁细体 | `ChenYuluoyan` | 100 | 纤细优雅的中文字体 |
| 京南波波黑粗体 | `JingNanBoBoHei` | 700 | 活泼可爱的标题字体 |

## 🛠 获取字体元数据

```js
const fonts = require('@aspect/chinese-fonts');

console.log(fonts);
// [{ family: 'AiDianFengYa', displayName: '爱点风雅黑', weight: '900', ... }, ...]
```

## 🔧 开发指南

### 添加新字体

```bash
# 交互式添加
npm run add-font -- /path/to/font.ttf

# 指定参数添加
npm run add-font -- /path/to/font.ttf --family MyFont --display "我的字体" --weight 400
```

### 构建

```bash
npm run build
```

### 预览

```bash
npm run preview
# 然后用浏览器打开生成的 preview.html
```

### 发布

```bash
# 发布 patch 版本 (1.0.0 -> 1.0.1)
npm run release:patch

# 发布 minor 版本 (1.0.0 -> 1.1.0)
npm run release:minor

# 发布 major 版本 (1.0.0 -> 2.0.0)
npm run release:major
```

## 📄 许可证

MIT License

> ⚠️ 本项目收录的字体文件可能有各自的授权协议，请在使用前确认字体的版权信息。

/**
 * 精选中文字体集合，提供 CSS @font-face 声明，支持 Web 端快速引用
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

interface ChineseFontMeta {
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

type RecordPropertyNames<T> = {
  [K in keyof T]: T[K] extends Function ? never : T[K] extends Record<string, any> ? K : never;
}[keyof T];

export type ExtractTypographyTokens<T> = { [K in RecordPropertyNames<T>]: string };

export default function prepareTypographyVars<T extends Record<string, any>>(typography: T) {
  const vars: Record<string, string | number> = {};
  const entries = Object.entries(typography);
  entries.forEach((entry) => {
    const [key, value] = entry;
    if (typeof value === 'object') {
      const fontSize = value.fontSize || '';
      const lineHeight = value.lineHeight ? `/${value.lineHeight}` : '';
      const fontFamily = value.fontFamily || '';
      vars[key] =
        `${value.fontStyle ? `${value.fontStyle} ` : ''}${value.fontVariant ? `${value.fontVariant} ` : ''}${value.fontWeight ? `${value.fontWeight} ` : ''}${value.fontStretch ? `${value.fontStretch} ` : ''}${fontSize}${lineHeight}${(fontSize || lineHeight) && fontFamily ? ' ' : ''}${fontFamily}`;
    }
  });
  return vars as ExtractTypographyTokens<T>;
}

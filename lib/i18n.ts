export type Lang = 'en' | 'ms' | 'zh';

export const LANG_KEY = 'selacode.lang';

export const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'ms', label: 'Bahasa Melayu' },
  { code: 'zh', label: '中文' }
];

type Dict = Record<string, string>;

const en: Dict = {
  appName: 'SelaCode',
  tagline: 'Offline-first QR code generator',
  placeholder: 'Paste a URL or any text…',
  clear: 'Clear',
  install: 'Install app',
  installed: 'Installed',
  downloadPng: 'Download PNG',
  downloadSvg: 'Download SVG',
  copy: 'Copy',
  share: 'Share',
  print: 'Print',
  history: 'Recent',
  historyEmpty: 'Nothing here yet.',
  clearHistory: 'Clear history',
  reuse: 'Re-use',
  fg: 'Foreground',
  bg: 'Background',
  swap: 'Swap',
  ecc: 'Error correction',
  eccL: 'L · 7%',
  eccM: 'M · 15%',
  eccQ: 'Q · 25%',
  eccH: 'H · 30%',
  margin: 'Quiet zone',
  render: 'Render',
  renderCanvas: 'Canvas',
  renderSvg: 'SVG',
  logo: 'Center logo',
  logoHint: 'PNG/SVG, max 20% of QR area. ECC auto-raises to H.',
  removeLogo: 'Remove logo',
  contrastWarn: 'Low contrast — scanners may struggle.',
  empty: 'Type something to generate a QR code.',
  copied: 'Copied to clipboard',
  copiedPng: 'PNG copied to clipboard',
  copiedSvg: 'SVG copied to clipboard',
  shared: 'Shared',
  shareUnavailable: 'Sharing not supported on this device',
  downloaded: 'Downloaded',
  printHint: 'Use your browser print dialog',
  theme: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  lang: 'Language',
  urlWarn: 'Looks like text, not a URL — generating anyway.',
  advSettings: 'Advanced settings'
};

const ms: Dict = {
  appName: 'SelaCode',
  tagline: 'Penjana kod QR luar talian',
  placeholder: 'Tampal URL atau teks…',
  clear: 'Padam',
  install: 'Pasang aplikasi',
  installed: 'Dipasang',
  downloadPng: 'Muat turun PNG',
  downloadSvg: 'Muat turun SVG',
  copy: 'Salin',
  share: 'Kongsi',
  print: 'Cetak',
  history: 'Terbaru',
  historyEmpty: 'Belum ada.',
  clearHistory: 'Padam sejarah',
  reuse: 'Guna semula',
  fg: 'Hadapan',
  bg: 'Latar',
  swap: 'Tukar',
  ecc: 'Pembetulan ralat',
  eccL: 'L · 7%',
  eccM: 'M · 15%',
  eccQ: 'Q · 25%',
  eccH: 'H · 30%',
  margin: 'Zon sunyi',
  render: 'Paparan',
  renderCanvas: 'Kanvas',
  renderSvg: 'SVG',
  logo: 'Logo tengah',
  logoHint: 'PNG/SVG, maks 20% kawasan QR. ECC auto-naik ke H.',
  removeLogo: 'Buang logo',
  contrastWarn: 'Kontras rendah — pengimbas mungkin sukar.',
  empty: 'Taip sesuatu untuk jana kod QR.',
  copied: 'Disalin ke papan keratan',
  copiedPng: 'PNG disalin ke papan keratan',
  copiedSvg: 'SVG disalin ke papan keratan',
  shared: 'Dikongsi',
  shareUnavailable: 'Perkongsian tidak disokong',
  downloaded: 'Dimuat turun',
  printHint: 'Guna dialog cetak pelayar',
  theme: 'Tema',
  themeLight: 'Cerah',
  themeDark: 'Gelap',
  lang: 'Bahasa',
  urlWarn: 'Nampaknya teks, bukan URL — tetap dijana.',
  advSettings: 'Tetapan lanjutan'
};

const zh: Dict = {
  appName: 'SelaCode',
  tagline: '离线优先二维码生成器',
  placeholder: '粘贴网址或任意文本…',
  clear: '清除',
  install: '安装应用',
  installed: '已安装',
  downloadPng: '下载 PNG',
  downloadSvg: '下载 SVG',
  copy: '复制',
  share: '分享',
  print: '打印',
  history: '最近',
  historyEmpty: '暂无记录。',
  clearHistory: '清除历史',
  reuse: '重新使用',
  fg: '前景',
  bg: '背景',
  swap: '交换',
  ecc: '纠错级别',
  eccL: 'L · 7%',
  eccM: 'M · 15%',
  eccQ: 'Q · 25%',
  eccH: 'H · 30%',
  margin: '静默区',
  render: '渲染',
  renderCanvas: '画布',
  renderSvg: 'SVG',
  logo: '中心 Logo',
  logoHint: 'PNG/SVG，最大占 QR 区域 20%。纠错级别自动升为 H。',
  removeLogo: '移除 Logo',
  contrastWarn: '对比度过低，扫描器可能难以识别。',
  empty: '输入内容以生成二维码。',
  copied: '已复制到剪贴板',
  copiedPng: 'PNG 已复制到剪贴板',
  copiedSvg: 'SVG 已复制到剪贴板',
  shared: '已分享',
  shareUnavailable: '当前设备不支持分享',
  downloaded: '已下载',
  printHint: '请使用浏览器打印对话框',
  theme: '主题',
  themeLight: '浅色',
  themeDark: '深色',
  lang: '语言',
  urlWarn: '看起来是文本而非网址 — 仍将生成。',
  advSettings: '高级设置'
};

const dicts: Record<Lang, Dict> = { en, ms, zh };

export function translate(lang: Lang, key: string): string {
  return dicts[lang]?.[key] ?? dicts.en[key] ?? key;
}

export function loadLang(): Lang {
  if (typeof localStorage === 'undefined') return 'en';
  const v = localStorage.getItem(LANG_KEY) as Lang | null;
  return v && v in dicts ? v : 'en';
}

export function saveLang(l: Lang) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(LANG_KEY, l);
}

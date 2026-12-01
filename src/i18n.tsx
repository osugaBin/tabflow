import { createContext, useContext, useState, type ReactNode } from 'react';

export type Lang = 'zh' | 'en';

// UI chrome strings only. Song titles, artists, style/genre names
// (Pop / Rock / Reggae / Classic), pattern names and abbreviations
// (BPM, SPD, PDF) are data or proper nouns and are never translated.
const STRINGS = {
  en: {
    syncActive: 'Dev-Sync Active',
    offline: 'Offline Mode',
    searchPlaceholder: 'Search songs, artists...',
    toLight: 'Switch to Light Mode',
    toDark: 'Switch to Dark Mode',
    uploadPdf: 'Upload PDF',
    addNewTab: 'Add New Tab',
    songTitle: 'Song Title',
    artist: 'Artist',
    pdfUrlPlaceholder: 'PDF URL (Github Raw link recommended)',
    or: 'OR',
    selectFile: 'Select PDF or Image',
    filesLocal: 'Files stay local for this session',
    language: 'Language',
    langChinese: 'Chinese',
    langEnglish: 'English',
    style: 'Style',
    type: 'Type',
    guitarTab: 'Guitar Tab',
    drumTab: 'Drum Tab',
    saveTab: 'Save Tab',
    yourArchive: 'Your Archive',
    tracksIndexed: '{n} Tracks indexed',
    scopeGlobal: 'Global',
    scopeChinese: 'Chinese',
    scopeEnglish: 'English',
    quietStudio: 'Quiet in the Studio',
    loadingViewer: 'Loading viewer...',
    collections: 'Collections',
    globalArchive: 'Global Archive',
    myFavorites: 'My Favorites',
    languages: 'Languages',
    englishTabs: 'English Tabs',
    chineseTabs: 'Chinese Tabs',
    genres: 'Genres',
    openGithub: 'Open GitHub',
    typeGuitar: 'Guitar',
    typeDrum: 'Drum',
    imageScore: 'Image Score',
    pageOf: 'Page {page} of {total}',
    scrollSpeed: 'Scroll Speed',
    bpmAuto: 'BPM Auto',
    manual: 'Manual',
    autoTip: 'Auto: whole score scrolls in one song length (~5 min at 100 BPM, scaled by BPM and score length) - click for manual',
    manualTip: 'Manual scroll speed - click to return to auto (song length x BPM)',
    rhythmEngine: 'Rhythm Engine',
    controls: 'Controls',
    initializing: 'Initializing Stream...',
    tempo: 'Tempo',
    skank: 'Skank',
    vol: 'Vol',
  },
  zh: {
    syncActive: '已同步',
    offline: '离线模式',
    searchPlaceholder: '搜索歌曲、歌手…',
    toLight: '切换到浅色模式',
    toDark: '切换到深色模式',
    uploadPdf: '上传 PDF',
    addNewTab: '添加乐谱',
    songTitle: '歌名',
    artist: '歌手',
    pdfUrlPlaceholder: 'PDF 链接（推荐 GitHub Raw 链接）',
    or: '或',
    selectFile: '选择 PDF 或图片',
    filesLocal: '文件仅保留在本地，不会上传',
    language: '语言',
    langChinese: '中文',
    langEnglish: '英文',
    style: '风格',
    type: '类型',
    guitarTab: '吉他谱',
    drumTab: '鼓谱',
    saveTab: '保存',
    yourArchive: '我的谱库',
    tracksIndexed: '已收录 {n} 首',
    scopeGlobal: '全部',
    scopeChinese: '中文',
    scopeEnglish: '英文',
    quietStudio: '暂无乐谱',
    loadingViewer: '正在加载看谱器…',
    collections: '曲库',
    globalArchive: '全部谱库',
    myFavorites: '我的收藏',
    languages: '语言',
    englishTabs: '英文谱库',
    chineseTabs: '中文谱库',
    genres: '风格',
    openGithub: '打开 GitHub',
    typeGuitar: '吉他',
    typeDrum: '鼓',
    imageScore: '图片谱',
    pageOf: '第 {page} 页 / 共 {total} 页',
    scrollSpeed: '滚动速度',
    bpmAuto: 'BPM 自动',
    manual: '手动',
    autoTip: '自动：整份谱子在一个歌长内滚完（100 BPM 时约 5 分钟，随 BPM 与谱长缩放）——点击切手动',
    manualTip: '手动滚动速度——点击切回自动（歌长 × BPM）',
    rhythmEngine: '节拍器',
    controls: '控制',
    initializing: '正在加载…',
    tempo: '拍速',
    skank: 'Skank 反拍',
    vol: '音量',
  },
} as const;

export type StringKey = keyof typeof STRINGS.en;

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
}

const Ctx = createContext<LangCtx>({
  lang: 'zh',
  setLang: () => {},
  t: (k) => STRINGS.zh[k],
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('tabflow-lang');
    return saved === 'en' ? 'en' : 'zh';
  });
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem('tabflow-lang', l);
  };
  const t = (key: StringKey, vars?: Record<string, string | number>) => {
    let s: string = STRINGS[lang][key];
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        s = s.replace(`{${k}}`, String(v));
      }
    }
    return s;
  };
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}

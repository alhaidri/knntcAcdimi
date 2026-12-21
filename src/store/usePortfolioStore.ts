import { create } from 'zustand';

export type ColorPalette = 'CRITICAL_RED' | 'TACTICAL_CYAN' | 'PHANTOM_PURPLE' | 'SECURE_EMERALD';
export type FontFamily = 'MODERN' | 'DECORATIVE';
export type ReadabilitySize = 'SMALL' | 'MEDIUM' | 'LARGE';
export type ThemeMode = 'dark' | 'light';
export type Language = 'en' | 'ar';
export type ActiveSection = 'home' | 'writeups' | 'courses' | 'certifications' | 'projects' | 'library' | 'contact' | 'course-detail' | 'admin' | 'about' | 'search';

const PALETTE_COLORS: Record<ColorPalette, { primary: string; glow: string; rgb: string }> = {
  CRITICAL_RED: { primary: '#EF233C', glow: 'rgba(239,35,60,0.4)', rgb: '239,35,60' },
  TACTICAL_CYAN: { primary: '#00F5FF', glow: 'rgba(0,245,255,0.4)', rgb: '0,245,255' },
  PHANTOM_PURPLE: { primary: '#A855F7', glow: 'rgba(168,85,247,0.4)', rgb: '168,85,247' },
  SECURE_EMERALD: { primary: '#10B981', glow: 'rgba(16,185,129,0.4)', rgb: '16,185,129' },
};

interface PortfolioState {
  language: Language;
  colorPalette: ColorPalette;
  fontFamily: FontFamily;
  readability: ReadabilitySize;
  themeMode: ThemeMode;
  activeSection: ActiveSection;
  settingsOpen: boolean;
  topTab: 'file-manager' | 'browser' | 'terminal';
  selectedCourseId: string | null;
  selectedLessonId: string | null;
  adminAuthenticated: boolean;
  
  setLanguage: (lang: Language) => void;
  setColorPalette: (palette: ColorPalette) => void;
  setFontFamily: (font: FontFamily) => void;
  setReadability: (size: ReadabilitySize) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setActiveSection: (section: ActiveSection) => void;
  setSettingsOpen: (open: boolean) => void;
  setTopTab: (tab: 'file-manager' | 'browser' | 'terminal') => void;
  setSelectedCourseId: (id: string | null) => void;
  setSelectedLessonId: (id: string | null) => void;
  setAdminAuthenticated: (auth: boolean) => void;
  openCourseDetail: (courseId: string, lessonId?: string) => void;
  
  getColors: () => { primary: string; glow: string; rgb: string };
  t: (en: string, ar: string) => string;
  getFontSizeClass: () => string;
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  language: 'en',
  colorPalette: 'CRITICAL_RED',
  fontFamily: 'MODERN',
  readability: 'MEDIUM',
  themeMode: 'dark',
  activeSection: 'home',
  settingsOpen: false,
  topTab: 'browser',
  selectedCourseId: null,
  selectedLessonId: null,
  adminAuthenticated: false,

  setLanguage: (language) => set({ language }),
  setColorPalette: (colorPalette) => set({ colorPalette }),
  setFontFamily: (fontFamily) => set({ fontFamily }),
  setReadability: (readability) => set({ readability }),
  setThemeMode: (themeMode) => {
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
    set({ themeMode });
  },
  setActiveSection: (activeSection) => set({ activeSection, settingsOpen: false }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setTopTab: (topTab) => set({ topTab }),
  setSelectedCourseId: (selectedCourseId) => set({ selectedCourseId }),
  setSelectedLessonId: (selectedLessonId) => set({ selectedLessonId }),
  setAdminAuthenticated: (adminAuthenticated) => set({ adminAuthenticated }),
  openCourseDetail: (courseId, lessonId) => set({
    activeSection: 'course-detail',
    selectedCourseId: courseId,
    selectedLessonId: lessonId || null,
  }),

  getColors: () => PALETTE_COLORS[get().colorPalette],
  t: (en: string, ar: string) => get().language === 'ar' ? ar : en,
  getFontSizeClass: () => {
    const r = get().readability;
    if (r === 'SMALL') return 'text-sm';
    if (r === 'LARGE') return 'text-lg';
    return 'text-base';
  },
}));

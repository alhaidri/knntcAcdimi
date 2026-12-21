'use client';

import { usePortfolioStore, type ColorPalette, type FontFamily, type ReadabilitySize } from '@/store/usePortfolioStore';
import { X, Languages, Palette, Type, Sun, Moon } from 'lucide-react';

const COLOR_OPTIONS: { id: ColorPalette; label: string; labelAr: string; color: string }[] = [
  { id: 'CRITICAL_RED', label: 'Critical Red', labelAr: 'أحمر حرج', color: '#EF233C' },
  { id: 'TACTICAL_CYAN', label: 'Tactical Cyan', labelAr: 'سماوي تكتيكي', color: '#00F5FF' },
  { id: 'PHANTOM_PURPLE', label: 'Phantom Purple', labelAr: 'بنفسجي شبحي', color: '#A855F7' },
  { id: 'SECURE_EMERALD', label: 'Secure Emerald', labelAr: 'زمردي آمن', color: '#10B981' },
];

const READABILITY: { id: ReadabilitySize; label: string; labelAr: string; icon: string }[] = [
  { id: 'SMALL', label: 'Small', labelAr: 'صغير', icon: 'A' },
  { id: 'MEDIUM', label: 'Medium', labelAr: 'متوسط', icon: 'Aa' },
  { id: 'LARGE', label: 'Large', labelAr: 'كبير', icon: 'Aaa' },
];

const FONTS: { id: FontFamily; label: string; labelAr: string; sublabel: string; sublabelAr: string }[] = [
  { id: 'MODERN', label: 'Modern', labelAr: 'عصري', sublabel: 'Geist Sans', sublabelAr: 'جيست' },
  { id: 'DECORATIVE', label: 'Decorative', labelAr: 'زخرفي', sublabel: 'Geist Mono', sublabelAr: 'جيست مونو' },
];

export default function SettingsPanel() {
  const {
    settingsOpen, setSettingsOpen,
    language, setLanguage,
    colorPalette, setColorPalette,
    fontFamily, setFontFamily,
    readability, setReadability,
    themeMode, setThemeMode,
    t, getColors
  } = usePortfolioStore();

  if (!settingsOpen) return null;

  const colors = getColors();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSettingsOpen(false)} />
      <div className="relative w-full max-w-md mx-4 max-h-[85vh] overflow-y-auto rounded-xl border border-[#333] bg-[#111] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-semibold tracking-wider uppercase text-white">Settings</h2>
          <button onClick={() => setSettingsOpen(false)} className="p-1.5 rounded-lg hover:bg-[#222] text-[#666] hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Language */}
        <section className="mb-6">
          <label className="flex items-center gap-2 text-[10px] font-mono font-bold text-[#555] uppercase tracking-wider mb-3">
            <Languages className="w-3.5 h-3.5" />
            {t('LANGUAGE', 'اللغة')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-2.5 rounded-lg text-sm border transition-all ${
                language === 'en'
                  ? 'text-white'
                  : 'text-[#666] hover:text-[#aaa] hover:border-[#444]'
              }`}
              style={language === 'en' ? { borderColor: colors.primary, backgroundColor: colors.primary + '10', color: colors.primary } : { borderColor: '#333' }}
            >
              English
            </button>
            <button
              onClick={() => setLanguage('ar')}
              className={`px-3 py-2.5 rounded-lg text-sm border transition-all ${
                language === 'ar'
                  ? 'text-white'
                  : 'text-[#666] hover:text-[#aaa] hover:border-[#444]'
              }`}
              style={language === 'ar' ? { borderColor: colors.primary, backgroundColor: colors.primary + '10', color: colors.primary } : { borderColor: '#333' }}
            >
              العربية
            </button>
          </div>
        </section>

        {/* Color Palette */}
        <section className="mb-6">
          <label className="flex items-center gap-2 text-[10px] font-mono font-bold text-[#555] uppercase tracking-wider mb-3">
            <Palette className="w-3.5 h-3.5" />
            {t('COLOR PALETTE', 'لوحة الألوان')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c.id}
                onClick={() => setColorPalette(c.id)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm border transition-all ${
                  colorPalette === c.id
                    ? ''
                    : 'text-[#666] hover:text-[#aaa] hover:border-[#444]'
                }`}
                style={colorPalette === c.id
                  ? { borderColor: c.color, backgroundColor: c.color + '10', color: c.color }
                  : { borderColor: '#333' }
                }
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                <span>{language === 'ar' ? c.labelAr : c.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Readability */}
        <section className="mb-6">
          <label className="flex items-center gap-2 text-[10px] font-mono font-bold text-[#555] uppercase tracking-wider mb-3">
            <Type className="w-3.5 h-3.5" />
            {t('READABILITY', 'القراءة')}
          </label>
          <div className="flex gap-2">
            {READABILITY.map((r) => (
              <button
                key={r.id}
                onClick={() => setReadability(r.id)}
                className={`flex-1 px-3 py-2.5 rounded-lg text-sm border font-mono transition-all ${
                  readability === r.id
                    ? ''
                    : 'text-[#666] hover:text-[#aaa] hover:border-[#444]'
                }`}
                style={readability === r.id
                  ? { borderColor: colors.primary, backgroundColor: colors.primary + '10', color: colors.primary }
                  : { borderColor: '#333' }
                }
              >
                {r.icon}
              </button>
            ))}
          </div>
        </section>

        {/* Font Style */}
        <section className="mb-6">
          <label className="text-[10px] font-mono font-bold text-[#555] uppercase tracking-wider mb-3 block">
            {t('FONT STYLE', 'نوع الخط')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {FONTS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFontFamily(f.id)}
                className={`px-3 py-2.5 rounded-lg text-sm border text-left transition-all ${
                  fontFamily === f.id
                    ? ''
                    : 'text-[#666] hover:text-[#aaa] hover:border-[#444]'
                } ${f.id === 'DECORATIVE' ? 'font-mono' : ''}`}
                style={fontFamily === f.id
                  ? { borderColor: colors.primary, backgroundColor: colors.primary + '10', color: colors.primary }
                  : { borderColor: '#333' }
                }
              >
                <div className="font-medium">{language === 'ar' ? f.labelAr : f.label}</div>
                <div className="text-[10px] opacity-60">{language === 'ar' ? f.sublabelAr : f.sublabel}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Interface Mode */}
        <section>
          <label className="text-[10px] font-mono font-bold text-[#555] uppercase tracking-wider mb-3 block">
            {t('INTERFACE MODE', 'وضع الواجهة')}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setThemeMode('dark')}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm border transition-all ${
                themeMode === 'dark'
                  ? ''
                  : 'text-[#666] hover:text-[#aaa] hover:border-[#444]'
              }`}
              style={themeMode === 'dark'
                ? { borderColor: colors.primary, backgroundColor: colors.primary + '10', color: colors.primary }
                : { borderColor: '#333' }
              }
            >
              <Moon className="w-4 h-4" />
              {t('Dark', 'مظلم')}
            </button>
            <button
              onClick={() => setThemeMode('light')}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm border transition-all ${
                themeMode === 'light'
                  ? ''
                  : 'text-[#666] hover:text-[#aaa] hover:border-[#444]'
              }`}
              style={themeMode === 'light'
                ? { borderColor: colors.primary, backgroundColor: colors.primary + '10', color: colors.primary }
                : { borderColor: '#333' }
              }
            >
              <Sun className="w-4 h-4" />
              {t('Light', 'فاتح')}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

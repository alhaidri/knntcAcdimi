'use client';

import { usePortfolioStore, type ActiveSection } from '@/store/usePortfolioStore';
import { FileText, GraduationCap, Award, FolderKanban, BookOpen, MessageSquare, ChevronRight, Home } from 'lucide-react';

interface NavItem {
  id: ActiveSection;
  en: string;
  ar: string;
  icon: React.ReactNode;
  subtext?: string;
  subtextAr?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'writeups', en: 'Write-ups', ar: 'المقالات', icon: <FileText className="w-4 h-4" />,
    subtext: 'Explain and summarize', subtextAr: 'شرح وتلخيص' },
  { id: 'courses', en: 'Courses', ar: 'الدورات', icon: <GraduationCap className="w-4 h-4" />,
    subtext: 'Free certificates & courses', subtextAr: 'شهادات ودورات مجانية' },
  { id: 'certifications', en: 'Certifications', ar: 'الشهادات', icon: <Award className="w-4 h-4" />,
    subtext: 'Professional certificates', subtextAr: 'شهادات مهنية' },
  { id: 'projects', en: 'Projects', ar: 'المشاريع', icon: <FolderKanban className="w-4 h-4" />,
    subtext: 'Cybersecurity projects', subtextAr: 'مشاريع أمن سيبراني' },
  { id: 'library', en: 'Library', ar: 'المكتبة', icon: <BookOpen className="w-4 h-4" />,
    subtext: 'Latest write-ups', subtextAr: 'أحدث المقالات' },
  { id: 'contact', en: 'Contact', ar: 'تواصل', icon: <MessageSquare className="w-4 h-4" />,
    subtext: 'Get in touch', subtextAr: 'تواصل معي' },
];

export default function SidebarNav() {
  const { activeSection, setActiveSection, t, language, getColors, fontFamily } = usePortfolioStore();
  const colors = getColors();

  return (
    <nav className="flex flex-col gap-1 p-3" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Home button */}
      <button
        onClick={() => setActiveSection('home')}
        className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
          activeSection === 'home'
            ? 'text-foreground bg-secondary'
            : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
        }`}
      >
        <Home className="w-4 h-4" />
        <span className={fontFamily === 'DECORATIVE' ? 'font-mono' : ''}>{t('Home', 'الرئيسية')}</span>
      </button>

      <div className="h-px bg-border/50 my-1" />
      {NAV_ITEMS.map((item) => {
        const isActive = activeSection === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group text-left ${
              isActive
                ? 'text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            style={isActive ? {
              backgroundColor: `${colors.primary}10`,
              borderLeft: language !== 'ar' ? `2px solid ${colors.primary}` : undefined,
              borderRight: language === 'ar' ? `2px solid ${colors.primary}` : undefined,
            } : { borderLeft: language !== 'ar' ? '2px solid transparent' : undefined, borderRight: language === 'ar' ? '2px solid transparent' : undefined }}
          >
            <span style={isActive ? { color: colors.primary } : {}}>
              {item.icon}
            </span>
            <div className="flex-1 min-w-0">
              <div className={`font-medium ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>{language === 'ar' ? item.ar : item.en}</div>
              {item.subtext && (
                <div className="text-[11px] text-muted-foreground truncate">
                  {language === 'ar' ? item.subtextAr : item.subtext}
                </div>
              )}
            </div>
            <ChevronRight className={`w-3.5 h-3.5 transition-transform ${
              language === 'ar' ? 'rotate-180' : ''
            } ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
          </button>
        );
      })}
    </nav>
  );
}

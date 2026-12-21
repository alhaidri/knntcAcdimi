'use client';

import { usePortfolioStore, type ActiveSection } from '@/store/usePortfolioStore';
import { FileText, GraduationCap, Award, Briefcase } from 'lucide-react';

interface HomeCard {
  id: ActiveSection;
  icon: React.ReactNode;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
}

const CARDS: HomeCard[] = [
  {
    id: 'writeups',
    icon: <FileText className="w-10 h-10" strokeWidth={1.3} />,
    title: 'Write-ups',
    titleAr: 'المقالات',
    subtitle: 'Explain and summarize',
    subtitleAr: 'شرح وتلخيص',
  },
  {
    id: 'courses',
    icon: <GraduationCap className="w-10 h-10" strokeWidth={1.3} />,
    title: 'Courses',
    titleAr: 'الدورات',
    subtitle: 'Free certificates & courses',
    subtitleAr: 'شهادات ودورات مجانية',
  },
  {
    id: 'certifications',
    icon: <Award className="w-10 h-10" strokeWidth={1.3} />,
    title: 'Certifications',
    titleAr: 'الشهادات',
    subtitle: 'Professional certificates',
    subtitleAr: 'شهادات مهنية',
  },
  {
    id: 'projects',
    icon: <Briefcase className="w-10 h-10" strokeWidth={1.3} />,
    title: 'Projects',
    titleAr: 'المشاريع',
    subtitle: 'Cybersecurity projects',
    subtitleAr: 'مشاريع أمن سيبراني',
  },
];

export default function HomeCards() {
  const { setActiveSection, language, fontFamily, getColors } = usePortfolioStore();
  const colors = getColors();

  return (
    <section className="px-6 sm:px-10 pb-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {CARDS.map((card) => (
          <button
            key={card.id}
            onClick={() => setActiveSection(card.id)}
            className={
              'group relative flex flex-col items-center justify-center p-6 sm:p-8 rounded-[20px] transition-all duration-300 card-lift cursor-pointer'
            }
            style={{
              background: '#161616',
              border: '1px solid #2a2a2a',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = colors.primary + '60';
              e.currentTarget.style.boxShadow = `0 8px 32px rgba(0,0,0,0.3), 0 0 20px ${colors.glow}`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#2a2a2a';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div className="mb-4 transition-colors duration-300 group-hover:text-[var(--primary)]" style={{ color: '#555' }}>
              {card.icon}
            </div>
            <h3
              className={`text-white text-base sm:text-lg font-semibold mb-1 text-center ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}
            >
              {language === 'ar' ? card.titleAr : card.title}
            </h3>
            <p className="text-xs text-[#666] text-center">
              {language === 'ar' ? card.subtitleAr : card.subtitle}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}

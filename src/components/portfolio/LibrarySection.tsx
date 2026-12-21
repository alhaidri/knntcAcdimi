'use client';

import { useEffect, useState } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { BookOpen, Clock, ArrowRight } from 'lucide-react';

interface WriteUp {
  id: string;
  title: string;
  titleAr: string | null;
  description: string;
  descriptionAr: string | null;
  type: string;
  date: string | null;
  tags: string | null;
  category: string | null;
  featured: boolean;
}

export default function LibrarySection() {
  const { t, language, getColors, fontFamily, setActiveSection } = usePortfolioStore();
  const colors = getColors();
  const [writeups, setWriteups] = useState<WriteUp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/writeups')
      .then(r => r.json())
      .then(data => { setWriteups(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="px-6 sm:px-10 py-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Back button */}
      <button
        onClick={() => setActiveSection('home')}
        className="text-xs text-[#666] hover:text-[#aaa] font-mono mb-4 flex items-center gap-1 transition-colors"
      >
        <span>{'<'}</span> {t('BACK', 'رجوع')}
      </button>

      {/* Section header */}
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>READ PROTOCOLS</span>
      </div>
      <h2 className={`text-2xl sm:text-3xl font-bold text-white mb-1 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
        {t('Library', 'المكتبة')}
      </h2>
      <p className="text-sm text-[#666] mb-6">
        {t(
          'Discover and view my articles, programs, tips, educational lessons, technical things, and things related to cybersecurity and penetration testing.',
          'اكتشف وشاهد مقالاتي وبرامجي ونصائحي ودروسي التعليمية والأمور التقنية والأمور المتعلقة بالأمن السيبراني واختبار الاختراق.'
        )}
      </p>

      <p className="text-sm mb-6 font-mono" style={{ color: colors.primary }}>
        {t('Welcome.', 'مرحباً.')}
      </p>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="h-20 rounded-xl bg-[#161616] border border-[#2a2a2a] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {writeups.map((w) => (
            <div
              key={w.id}
              className="group rounded-xl p-4 transition-all duration-300 cursor-pointer flex items-center gap-4"
              style={{
                background: '#161616',
                border: '1px solid #2a2a2a',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = colors.primary + '40';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.3)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#2a2a2a';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div
                className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${colors.primary}10` }}
              >
                <BookOpen className="w-5 h-5" style={{ color: colors.primary }} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className={`font-semibold text-sm text-white mb-0.5 group-hover:underline underline-offset-2 decoration-[#333] ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
                  {language === 'ar' && w.titleAr ? w.titleAr : w.title}
                </h3>
                <p className="text-xs text-[#888] line-clamp-1">
                  {language === 'ar' && w.descriptionAr ? w.descriptionAr : w.description}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                {w.date && (
                  <span className="flex items-center gap-1 text-[10px] text-[#555] font-mono">
                    <Clock className="w-2.5 h-2.5" />
                    {w.date}
                  </span>
                )}
                <ArrowRight className={`w-3.5 h-3.5 text-[#555] group-hover:text-white transition-colors ${language === 'ar' ? 'rotate-180' : ''}`} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

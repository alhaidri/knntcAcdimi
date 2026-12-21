'use client';

import { useEffect, useState } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { FileText, Clock } from 'lucide-react';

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

export default function WriteupsSection() {
  const { t, language, getColors, fontFamily, setActiveSection } = usePortfolioStore();
  const colors = getColors();
  const [writeups, setWriteups] = useState<WriteUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetch('/api/writeups')
      .then(r => r.json())
      .then(data => { setWriteups(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const categories = ['ALL', 'OFFENSIVE', 'DEFENSIVE', 'WEB', 'NETWORK', 'MISC'];
  const filtered = filter === 'ALL' ? writeups : writeups.filter(w => w.category === filter);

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
        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>SYSTEM</span>
      </div>
      <h2 className={`text-2xl sm:text-3xl font-bold text-white mb-1 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
        {t('Write-ups', 'المقالات')}
      </h2>
      <p className="text-sm text-[#666] mb-6">
        {t('Explain and summarize everything that is useful', 'شرح وتلخيص كل ما هو مفيد')}
      </p>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-all duration-200 ${
              filter === cat
                ? ''
                : 'border-[#333] text-[#666] hover:text-[#aaa] hover:border-[#444]'
            }`}
            style={filter === cat ? {
              borderColor: colors.primary,
              backgroundColor: `${colors.primary}10`,
              color: colors.primary,
            } : {}}
          >
            {t(cat, cat === 'ALL' ? 'الكل' : cat === 'OFFENSIVE' ? 'هجومي' : cat === 'DEFENSIVE' ? 'دفاعي' : cat === 'WEB' ? 'ويب' : cat === 'NETWORK' ? 'شبكات' : 'متفرقات')}
          </button>
        ))}
      </div>

      {/* Writeup cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-40 rounded-xl bg-[#161616] border border-[#2a2a2a] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-[#666]">
          <FileText className="w-12 h-12 mb-3 opacity-20" />
          <p className="text-sm font-mono">{t('No write-ups found', 'لم يتم العثور على مقالات')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((w) => (
            <article
              key={w.id}
              className="group rounded-xl p-5 transition-all duration-300 cursor-pointer card-lift"
              style={{
                background: '#161616',
                border: '1px solid #2a2a2a',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = colors.primary + '40';
                e.currentTarget.style.boxShadow = `0 8px 32px rgba(0,0,0,0.3)`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#2a2a2a';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" style={{ color: colors.primary }} />
                  {w.featured && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>
                      {t('FEATURED', 'مميز')}
                    </span>
                  )}
                </div>
                {w.date && (
                  <span className="flex items-center gap-1 text-[10px] text-[#555] font-mono">
                    <Clock className="w-2.5 h-2.5" />
                    {w.date}
                  </span>
                )}
              </div>

              <h3 className={`font-semibold text-sm text-white mb-2 group-hover:underline underline-offset-2 decoration-[#333] ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
                {language === 'ar' && w.titleAr ? w.titleAr : w.title}
              </h3>
              <p className="text-xs text-[#888] line-clamp-2 mb-3 leading-relaxed">
                {language === 'ar' && w.descriptionAr ? w.descriptionAr : w.description}
              </p>

              {w.tags && (
                <div className="flex flex-wrap gap-1.5">
                  {w.tags.split(',').slice(0, 3).map(tag => (
                    <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-[#1a1a1a] text-[#666] border border-[#2a2a2a] font-mono">
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

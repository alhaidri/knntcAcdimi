'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { Search, ArrowLeft } from 'lucide-react';

interface SearchResult {
  id: string;
  title: string;
  titleAr?: string | null;
  description: string;
  descriptionAr?: string | null;
}

interface SearchResults {
  writeups: SearchResult[];
  courses: SearchResult[];
  certifications: SearchResult[];
  projects: SearchResult[];
}

const GROUP_CONFIG: { key: keyof SearchResults; label: string; labelAr: string }[] = [
  { key: 'writeups', label: 'Write-ups', labelAr: 'المقالات' },
  { key: 'courses', label: 'Courses', labelAr: 'الدورات' },
  { key: 'certifications', label: 'Certifications', labelAr: 'الشهادات' },
  { key: 'projects', label: 'Projects', labelAr: 'المشاريع' },
];

export default function SearchSection() {
  const { t, language, getColors, fontFamily, setActiveSection, openCourseDetail } = usePortfolioStore();
  const colors = getColors();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults | null>(null);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const doSearch = useCallback((q: string) => {
    if (!q.trim()) {
      setResults(null);
      return;
    }
    setSearching(true);
    fetch(`/api/search?q=${encodeURIComponent(q)}`)
      .then(r => r.json())
      .then(data => {
        setResults(data);
        setSearching(false);
      })
      .catch(() => setSearching(false));
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(query), 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, doSearch]);

  const hasResults = results && (
    results.writeups.length + results.courses.length +
    results.certifications.length + results.projects.length
  ) > 0;

  const totalResults = results
    ? results.writeups.length + results.courses.length + results.certifications.length + results.projects.length
    : 0;

  const handleResultClick = (groupKey: keyof SearchResults, item: SearchResult) => {
    if (groupKey === 'courses') {
      openCourseDetail(item.id);
    }
  };

  const renderResultCard = (groupKey: keyof SearchResults, item: SearchResult) => {
    const title = language === 'ar' && item.titleAr ? item.titleAr : item.title;
    const desc = language === 'ar' && item.descriptionAr ? item.descriptionAr : item.description;

    return (
      <div
        key={`${groupKey}-${item.id}`}
        className={`rounded-xl p-4 transition-all duration-300 ${groupKey === 'courses' ? 'cursor-pointer' : ''}`}
        style={{
          background: '#161616',
          border: '1px solid #2a2a2a',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = colors.primary + '40';
          e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = '#2a2a2a';
          e.currentTarget.style.boxShadow = 'none';
        }}
        onClick={() => handleResultClick(groupKey, item)}
      >
        <h4 className={`text-sm font-semibold text-white mb-1 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
          {title}
        </h4>
        <p className="text-xs text-[#888] line-clamp-2 leading-relaxed">{desc}</p>
      </div>
    );
  };

  return (
    <div className="px-6 sm:px-10 py-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Back button */}
      <button
        onClick={() => setActiveSection('home')}
        className="text-xs text-[#666] hover:text-[#aaa] font-mono mb-4 flex items-center gap-1 transition-colors"
      >
        <ArrowLeft className="w-3 h-3" />
        {t('BACK', 'رجوع')}
      </button>

      {/* Section header */}
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>SEARCH PROTOCOL</span>
      </div>
      <h2 className={`text-2xl sm:text-3xl font-bold text-white mb-6 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
        {t('Search', 'بحث')}
      </h2>

      {/* Search input */}
      <div className="relative mb-6">
        <Search className="absolute top-1/2 -translate-y-1/2 w-4 h-4 text-[#555] left-4" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t('Type to search...', 'اكتب للبحث...')}
          className="w-full bg-[#111] border border-[#333] rounded-lg px-11 py-3 text-sm text-white placeholder-[#555] font-mono focus:outline-none transition-all duration-300"
          style={{
            focusBorderColor: colors.primary,
          }}
          onFocus={e => {
            e.currentTarget.style.borderColor = colors.primary + '80';
            e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}15`;
          }}
          onBlur={e => {
            e.currentTarget.style.borderColor = '#333';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
        {searching && (
          <div className="absolute top-1/2 -translate-y-1/2 right-4 w-4 h-4 border-2 border-[#555] border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {/* Results */}
      {query.trim() && !searching && !hasResults && results && (
        <div className="text-center py-16">
          <Search className="w-10 h-10 mx-auto mb-3 text-[#333]" />
          <p className="text-sm text-[#666]">
            {t('No results found', 'لم يتم العثور على نتائج')}
          </p>
        </div>
      )}

      {hasResults && results && (
        <div className="space-y-6">
          <p className="text-xs text-[#555] font-mono">
            {t(`${totalResults} results found`, `تم العثور على ${totalResults} نتيجة`)}
          </p>

          {GROUP_CONFIG.map(({ key, label, labelAr }) => {
            const items = results[key];
            if (!items || items.length === 0) return null;
            return (
              <div key={key}>
                <h3 className="text-xs font-mono font-bold mb-3 flex items-center gap-2" style={{ color: colors.primary }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors.primary }} />
                  {t(label, labelAr)}
                  <span className="text-[#555] font-normal">({items.length})</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {items.map(item => renderResultCard(key, item))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

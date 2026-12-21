'use client';

import { useEffect, useState } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { FolderKanban, Calendar, ExternalLink } from 'lucide-react';

interface Project {
  id: string;
  title: string;
  titleAr: string | null;
  description: string;
  descriptionAr: string | null;
  link: string | null;
  date: string | null;
  tags: string | null;
}

export default function ProjectsSection() {
  const { t, language, getColors, fontFamily, setActiveSection } = usePortfolioStore();
  const colors = getColors();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/projects')
      .then(r => r.json())
      .then(data => { setProjects(data); setLoading(false); })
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
        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>LOGS</span>
      </div>
      <h2 className={`text-2xl sm:text-3xl font-bold text-white mb-1 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
        {t('Projects', 'المشاريع')}
      </h2>
      <p className="text-sm text-[#666] mb-6">
        {t(
          "Projects I've worked on in the field of cybersecurity and non-cybersecurity",
          'مشاريع عملت عليها في مجال الأمن السيبراني وغيره'
        )}
      </p>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-40 rounded-xl bg-[#161616] border border-[#2a2a2a] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {projects.map((project) => (
            <div
              key={project.id}
              className="rounded-xl p-5 transition-all duration-300 card-lift cursor-pointer"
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
            >
              <div className="flex items-start justify-between mb-3">
                <FolderKanban className="w-4 h-4" style={{ color: colors.primary }} />
                <div className="flex items-center gap-2">
                  {project.date && (
                    <span className="flex items-center gap-1 text-[10px] text-[#555] font-mono">
                      <Calendar className="w-2.5 h-2.5" />
                      {project.date}
                    </span>
                  )}
                  {project.link && (
                    <ExternalLink className="w-3 h-3 text-[#555]" />
                  )}
                </div>
              </div>

              <h3 className={`font-semibold text-sm text-white mb-1.5 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
                {language === 'ar' && project.titleAr ? project.titleAr : project.title}
              </h3>
              <p className="text-xs text-[#888] line-clamp-2 mb-3 leading-relaxed">
                {language === 'ar' && project.descriptionAr ? project.descriptionAr : project.description}
              </p>

              {project.tags && (
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.split(',').slice(0, 4).map(tag => (
                    <span
                      key={tag}
                      className="text-[10px] px-2 py-0.5 rounded-full font-mono"
                      style={{ backgroundColor: `${colors.primary}08`, color: colors.primary, border: `1px solid ${colors.primary}20` }}
                    >
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

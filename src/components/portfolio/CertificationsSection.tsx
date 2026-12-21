'use client';

import { useEffect, useState } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { Award, Calendar, ExternalLink } from 'lucide-react';

interface Certification {
  id: string;
  title: string;
  titleAr: string | null;
  issuer: string | null;
  date: string | null;
  verifyUrl: string | null;
}

export default function CertificationsSection() {
  const { t, language, getColors, fontFamily, setActiveSection } = usePortfolioStore();
  const colors = getColors();
  const [certs, setCerts] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/certifications')
      .then(r => r.json())
      .then(data => { setCerts(data); setLoading(false); })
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
        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>CREDENTIALS</span>
      </div>
      <h2 className={`text-2xl sm:text-3xl font-bold text-white mb-1 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
        {t('Certifications', 'الشهادات')}
      </h2>
      <p className="text-sm text-[#666] mb-6">
        {t('Professional certificates', 'شهادات مهنية')}
      </p>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-36 rounded-xl bg-[#161616] border border-[#2a2a2a] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {certs.map((cert, index) => (
            <div
              key={cert.id}
              className="rounded-xl p-5 transition-all duration-300 card-lift relative overflow-hidden"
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
              {/* Large background number */}
              <span className="absolute -top-2 -right-2 text-7xl font-black opacity-[0.03] text-white font-mono">
                {String(index + 1).padStart(2, '0')}
              </span>

              <div className="relative flex items-start gap-4">
                <div
                  className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${colors.primary}10` }}
                >
                  <Award className="w-5 h-5" style={{ color: colors.primary }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono text-[#555] font-bold">#{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className={`font-semibold text-sm text-white mb-1 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
                    {language === 'ar' && cert.titleAr ? cert.titleAr : cert.title}
                  </h3>
                  {cert.issuer && (
                    <p className="text-xs text-[#888] mb-1.5">{cert.issuer}</p>
                  )}
                  <div className="flex items-center gap-3">
                    {cert.date && (
                      <span className="flex items-center gap-1 text-[11px] text-[#555] font-mono">
                        <Calendar className="w-3 h-3" />
                        {cert.date}
                      </span>
                    )}
                    {cert.verifyUrl && (
                      <a
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[11px] font-mono transition-colors"
                        style={{ color: colors.primary }}
                      >
                        <ExternalLink className="w-3 h-3" />
                        {t('Verify', 'تحقق')}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

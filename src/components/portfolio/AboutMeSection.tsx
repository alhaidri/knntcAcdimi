'use client';

import { useEffect, useState } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { Terminal, ArrowLeft } from 'lucide-react';

const timeline = [
  { year: '2024', title: 'eJPTv2 Certified', titleAr: 'حاصل على شهادة eJPTv2', desc: 'Earned eLearnSecurity Junior Penetration Tester certification', descAr: 'الحصول على شهادة مختبر الاختراق المبتدئ', icon: '🏆' },
  { year: '2024', title: 'CPTS Certified', titleAr: 'حاصل على شهادة CPTS', desc: 'Earned Certified Penetration Testing Specialist from HackTheBox', descAr: 'الحصول على شهادة أخصائي اختبار الاختراق من HackTheBox', icon: '🎯' },
  { year: '2024', title: 'CompTIA Security+', titleAr: 'CompTIA Security+', desc: 'Foundational security certification covering threats and risk management', descAr: 'شهادة أمن أساسية تغطي التهديدات وإدارة المخاطر', icon: '🛡️' },
  { year: '2024', title: 'CEH Certified', titleAr: 'حاصل على شهادة CEH', desc: 'Certified Ethical Hacker from EC-Council', descAr: 'هاكر أخلاقي معتمد من EC-Council', icon: '🔐' },
  { year: '2023', title: 'Started Cybersecurity Journey', titleAr: 'بدء رحلة الأمن السيبراني', desc: 'Began learning penetration testing and network security', descAr: 'بدء تعلم اختبار الاختراق وأمن الشبكات', icon: '🚀' },
];

export default function AboutMeSection() {
  const { t, language, getColors, fontFamily, setActiveSection } = usePortfolioStore();
  const colors = getColors();
  const [skills, setSkills] = useState<string[]>([]);
  const [tools, setTools] = useState<string[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [loadingTools, setLoadingTools] = useState(true);

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(data => {
        if (data.aboutSkills) {
          setSkills(data.aboutSkills.split(',').map((s: string) => s.trim()).filter(Boolean));
        }
        setLoadingSkills(false);
      })
      .catch(() => setLoadingSkills(false));
  }, []);

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(data => {
        if (data.aboutTools) {
          setTools(data.aboutTools.split(',').map((s: string) => s.trim()).filter(Boolean));
        }
        setLoadingTools(false);
      })
      .catch(() => setLoadingTools(false));
  }, []);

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
        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>PROFILE</span>
      </div>
      <h2 className={`text-2xl sm:text-3xl font-bold text-white mb-6 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
        {t('About Me', 'نبذة عني')}
      </h2>

      {/* Skills Grid */}
      <section className="mb-10">
        <h3 className={`text-lg font-semibold text-white mb-4 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
          {t('Skills & Expertise', 'المهارات والخبرات')}
        </h3>
        {loadingSkills ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-10 rounded-lg bg-[#161616] border border-[#2a2a2a] animate-pulse" />
            ))}
          </div>
        ) : skills.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {skills.map((skill, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg px-4 py-3 transition-all duration-300"
                style={{
                  background: '#161616',
                  border: '1px solid #2a2a2a',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = colors.primary + '60';
                  e.currentTarget.style.boxShadow = `0 0 20px ${colors.glow}`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = '#2a2a2a';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <Terminal className="w-4 h-4 flex-shrink-0" style={{ color: colors.primary }} />
                <span className="text-sm text-[#ccc] font-mono">{skill}</span>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      {/* Experience Timeline */}
      <section className="mb-10">
        <h3 className={`text-lg font-semibold text-white mb-6 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
          {t('Experience', 'الخبرات')}
        </h3>
        <div className="relative">
          {/* Vertical line */}
          <div
            className="absolute top-2 bottom-2 w-px"
            style={{ backgroundColor: '#2a2a2a' }}
          />
          <div className="flex flex-col gap-6">
            {timeline.map((item, i) => (
              <div key={i} className="relative flex items-start gap-4">
                {/* Dot */}
                <div
                  className="relative z-10 mt-1.5 w-3 h-3 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor: colors.primary,
                    boxShadow: `0 0 10px ${colors.glow}`,
                  }}
                />
                {/* Content */}
                <div
                  className="rounded-xl p-4 flex-1 transition-all duration-300"
                  style={{
                    background: '#161616',
                    border: '1px solid #2a2a2a',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = colors.primary + '30';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = '#2a2a2a';
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{item.icon}</span>
                    <span className="text-xs font-mono font-bold" style={{ color: colors.primary }}>{item.year}</span>
                  </div>
                  <h4 className={`text-sm font-semibold text-white mb-1 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
                    {t(item.title, item.titleAr)}
                  </h4>
                  <p className="text-xs text-[#888] leading-relaxed">
                    {t(item.desc, item.descAr)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools & Technologies */}
      <section>
        <h3 className={`text-lg font-semibold text-white mb-4 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
          {t('Tools & Technologies', 'الأدوات والتقنيات')}
        </h3>
        {loadingTools ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-20 rounded-xl bg-[#161616] border border-[#2a2a2a] animate-pulse" />
            ))}
          </div>
        ) : tools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tools.map((tool, i) => (
              <div
                key={i}
                className="rounded-xl p-4 flex items-center gap-3 transition-all duration-300"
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
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    background: `${colors.primary}10`,
                    border: `1px solid ${colors.primary}25`,
                  }}
                >
                  <Terminal className="w-4 h-4" style={{ color: colors.primary }} />
                </div>
                <span className={`text-sm text-[#ccc] ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>{tool}</span>
              </div>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}

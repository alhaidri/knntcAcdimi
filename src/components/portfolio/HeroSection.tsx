'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { TerminalSquare, Grid3X3 } from 'lucide-react';
import Image from 'next/image';

export default function HeroSection() {
  const { t, language, fontFamily, getColors } = usePortfolioStore();
  const colors = getColors();
  const [visibleLines, setVisibleLines] = useState(0);
  const [profileImg, setProfileImg] = useState('/profile.png');

  // Use useSyncExternalStore to get hydrated/mounted state without synchronous setState in effect
  const mounted = useSyncExternalStore(
    (cb) => { cb(); return () => {}; },
    () => true,
    () => false,
  );

  useEffect(() => {
    const lines = [0, 600, 1200, 1800];
    const timeouts = lines.map((delay, i) =>
      setTimeout(() => setVisibleLines(i + 1), delay)
    );
    return () => timeouts.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data: Record<string, string | null>) => {
        if (data.profile_image) {
          setProfileImg(data.profile_image);
        }
      })
      .catch(() => { /* keep default */ });
  }, []);

  const showContent = mounted;

  const badges = [
    { label: 'Offensive', style: 'border-red-500/50 text-red-400' },
    { label: '#eJPTv2', style: 'border-[#333] text-[#888]' },
    { label: '#CPTS', style: 'border-[#333] text-[#888]' },
    { label: '#AI', style: 'border-[#333] text-[#888]' },
    { label: '#Self Dev', style: 'border-[#333] text-[#888]' },
  ];

  const nameFont = fontFamily === 'DECORATIVE' ? 'font-mono' : 'font-sans';

  const isRtl = language === 'ar';

  return (
    <section className="relative overflow-hidden px-6 sm:px-10 pt-8 pb-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className={`transition-all duration-700 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        {/* Flex layout: image on right (or left in RTL), content on left (or right in RTL) */}
        <div className={`flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8`}
        >
          {/* Content - on left in LTR, right in RTL */}
          <div className="flex-1 min-w-0 order-2 md:order-1">
            {/* Name with gradient */}
            <h1
              className={`${nameFont} text-[36px] sm:text-[42px] md:text-[48px] font-bold leading-tight mb-3`}
              style={{
                background: 'linear-gradient(135deg, #ff4500, #ff6b35)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {t('Jalal Al-Haidri', 'جلال الحيدري')}
            </h1>

            {/* Subtitle with typing cursor */}
            <div className="font-mono text-sm sm:text-base text-[#aaa] mb-4 flex items-center gap-1">
              <span className="text-[#666]">&gt;</span>
              <span>{t('Penetration Tester', 'مختبر اختراق')} | {t('Cybersecurity', 'الأمن السيبراني')}</span>
              <span className="cursor-blink text-[#EF233C]">_</span>
            </div>

            {/* Badge pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              {badges.map((badge) => (
                <span
                  key={badge.label}
                  className={`px-3 py-1 rounded-full text-xs font-mono border ${badge.style}`}
                >
                  {badge.label}
                </span>
              ))}
            </div>

            {/* Bio text */}
            <p className={`text-[15px] text-[#bbbbbb] leading-[1.6] max-w-[100%] mb-8 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
              {t(
                'Hello and welcome. I am a person who loves the field of cybersecurity and penetration testing, and I am interested in technical things and self-development. I am passionate about learning and I like to help people learn as well.',
                'أهلاً وسهلاً. أنا شخص يحب مجال الأمن السيبراني واختبار الاختراق، وأهتم بالأمور التقنية والتطوير الذاتي. أنا شغوف بالتعلم وأحب مساعدة الناس على التعلم أيضاً.'
              )}
            </p>

            {/* Terminal Box */}
            <div
              className="rounded-xl p-4 max-w-xl"
              style={{
                background: 'rgba(20, 20, 20, 0.6)',
                border: '1px solid #333',
              }}
            >
              {/* macOS traffic lights */}
              <div className="flex items-center gap-1.5 mb-3">
                <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
                <span className="w-3 h-3 rounded-full bg-[#28c840]" />
                <span className="text-[10px] text-[#555] ml-2 font-mono">root@kunntc:~#</span>
              </div>
              {/* Multi-color terminal output */}
              <div className="font-mono text-xs sm:text-sm space-y-1.5">
                {visibleLines >= 1 && (
                  <div className="flex items-center gap-1">
                    <span style={{ color: '#EF233C' }}>root@kunntc:~#</span>
                    <span className="text-[#555]"> </span>
                  </div>
                )}
                {visibleLines >= 2 && (
                  <div style={{ color: '#22c55e' }}>  ./init_protocol.sh</div>
                )}
                {visibleLines >= 3 && (
                  <div style={{ color: '#888' }}>  &gt; Initializing...</div>
                )}
                {visibleLines >= 4 && (
                  <div>
                    <span style={{ color: '#888' }}>  &gt; </span>
                    <span style={{ color: '#00d4ff' }}>[192.168.1.X]</span>
                    <span className="cursor-blink ml-0.5" style={{ color: '#EF233C' }}>█</span>
                  </div>
                )}
              </div>
            </div>

            {/* F2 / F4 Action Buttons */}
            <div className="flex items-center gap-3 mt-4">
              {/* SYSTEM / F2 */}
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-lg border font-mono text-xs transition-all duration-300 hover:scale-105"
                style={{
                  borderColor: '#EF233C',
                  color: '#EF233C',
                  backgroundColor: 'rgba(239,35,60,0.05)',
                  boxShadow: '0 0 15px rgba(239,35,60,0.15)',
                }}
              >
                <TerminalSquare className="w-4 h-4" strokeWidth={1.5} />
                <span>{t('SYSTEM', 'النظام')}</span>
                <span className="text-[10px] text-[#555] ml-1">PRESS F2</span>
              </button>

              {/* START MENU / F4 */}
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-lg border font-mono text-xs transition-all duration-300 hover:scale-105"
                style={{
                  borderColor: '#00d4ff',
                  color: '#00d4ff',
                  backgroundColor: 'rgba(0,212,255,0.05)',
                  boxShadow: '0 0 15px rgba(0,212,255,0.15)',
                }}
              >
                <Grid3X3 className="w-4 h-4" strokeWidth={1.5} />
                <span>{t('START MENU', 'القائمة الرئيسية')}</span>
                <span className="text-[10px] text-[#555] ml-1">PRESS F4</span>
              </button>
            </div>
          </div>

          {/* Profile Image - on right in LTR, left in RTL */}
          <div className={`order-1 md:order-2 flex-shrink-0 relative`}>
            {/* Radial glow behind profile image */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                borderRadius: '50%',
                background: `radial-gradient(circle, rgba(239,35,60,0.15) 0%, transparent 70%)`,
                transform: 'scale(2)',
              }}
            />
            <div className="relative">
              <div
                className="w-[150px] h-[150px] md:w-[200px] md:h-[200px] rounded-full overflow-hidden"
                style={{
                  border: '2px solid #EF233C',
                  boxShadow: '0 0 20px rgba(239,35,60,0.4), 0 0 60px rgba(239,35,60,0.1)',
                }}
              >
                <Image
                  src={profileImg}
                  alt="Jalal Al-Haidri"
                  width={200}
                  height={200}
                  className="w-full h-full object-cover"
                  priority
                />
              </div>
              {/* ONLINE pill */}
              <div className="absolute bottom-2 right-2 md:bottom-4 md:right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#161616] border border-[#2a2a2a]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                </span>
                <span className="text-[10px] font-mono text-green-400 tracking-wider">ONLINE</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

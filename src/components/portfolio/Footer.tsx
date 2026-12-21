'use client';

import { useEffect, useState } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { Mail, Linkedin, MapPin, Send } from 'lucide-react';
import VisitorCounter from '@/components/portfolio/VisitorCounter';

export default function Footer() {
  const { t, language, getColors } = usePortfolioStore();
  const colors = getColors();
  const [telegramUrl, setTelegramUrl] = useState('https://t.me/Quiz_Yourself_Alhaidri33');

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data: Record<string, string | null>) => {
        if (data.telegram_url) {
          setTelegramUrl(data.telegram_url);
        }
      })
      .catch(() => { /* keep default */ });
  }, []);

  return (
    <footer className="border-t border-[#222] px-6 sm:px-10 py-4 mt-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Left side - contact info */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs text-[#555]">
          <span className="flex items-center gap-1.5">
            <Mail className="w-3 h-3" style={{ color: colors.primary }} />
            alhaidri33@gmail.com
          </span>
          <span className="flex items-center gap-1.5">
            <Send className="w-3 h-3" style={{ color: colors.primary }} />
            <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#aaa] transition-colors">Telegram</a>
          </span>
          <span className="flex items-center gap-1.5">
            <Linkedin className="w-3 h-3" style={{ color: colors.primary }} />
            Jalal Al-Haidri
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3 h-3" style={{ color: colors.primary }} />
            {t('In the middle of Earth', 'في منتصف الأرض')}
          </span>
        </div>

        {/* Right side - copyright */}
        <div className="flex items-center gap-3 text-xs text-[#555]">
          <VisitorCounter />
          <span style={{ color: colors.primary }} className="font-mono">©Kunntc@</span>
          <span className="font-mono">{new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}

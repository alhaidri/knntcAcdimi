'use client';

import { useEffect, useState } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { FolderOpen, Globe, Terminal, Settings, Clock } from 'lucide-react';

type Tab = 'file-manager' | 'browser' | 'terminal';

export default function TopBar() {
  const { topTab, setTopTab, setSettingsOpen, t, language } = usePortfolioStore();
  const [time, setTime] = useState('');
  const [dayName, setDayName] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const opts: Intl.DateTimeFormatOptions = {
        weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      };
      const formatted = now.toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US', opts);
      const parts = formatted.split(' ');
      setDayName(parts[0]);
      setTime(parts.slice(1).join(' '));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [language]);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'file-manager', label: t('File Manager', 'مدير الملفات'), icon: <FolderOpen className="w-3.5 h-3.5" /> },
    { id: 'browser', label: t('Browser', 'المتصفح'), icon: <Globe className="w-3.5 h-3.5" /> },
    { id: 'terminal', label: t('Terminal', 'الطرفية'), icon: <Terminal className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="flex items-center justify-between px-3 py-1.5 border-b border-border/50 bg-secondary/30">
      <div className="flex items-center gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setTopTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-t transition-all duration-200 ${
              topTab === tab.id
                ? 'bg-background border border-border/50 border-b-background text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>{dayName} {time}</span>
        </div>
        <button
          onClick={() => setSettingsOpen(true)}
          className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
          aria-label="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

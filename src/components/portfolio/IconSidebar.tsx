'use client';

import { useEffect, useState } from 'react';
import { usePortfolioStore, type ActiveSection } from '@/store/usePortfolioStore';
import {
  LayoutGrid,
  FolderOpen,
  Globe,
  TerminalSquare,
  Home,
  FileText,
  Award,
  BookOpen,
  Briefcase,
  Settings,
  User,
  MessageSquare,
  Library,
} from 'lucide-react';

interface SidebarItem {
  id?: ActiveSection;
  icon: React.ReactNode;
  color: string;
  action?: () => void;
}

export default function IconSidebar() {
  const { activeSection, setActiveSection, setSettingsOpen, getColors } = usePortfolioStore();
  const colors = getColors();
  const [time, setTime] = useState('');
  const [day, setDay] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(
        String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')
      );
      const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      setDay(days[now.getDay()]);
    };
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, []);

  const navItems: SidebarItem[] = [
    { id: 'home', icon: <Home className="w-[22px] h-[22px]" strokeWidth={1.8} />, color: '' },
    { id: 'writeups', icon: <FileText className="w-[22px] h-[22px]" strokeWidth={1.8} />, color: '' },
    { id: 'certifications', icon: <Award className="w-[22px] h-[22px]" strokeWidth={1.8} />, color: '' },
    { id: 'courses', icon: <BookOpen className="w-[22px] h-[22px]" strokeWidth={1.8} />, color: '' },
    { id: 'projects', icon: <Briefcase className="w-[22px] h-[22px]" strokeWidth={1.8} />, color: '' },
    { id: 'library', icon: <Library className="w-[22px] h-[22px]" strokeWidth={1.8} />, color: '' },
    { id: 'about', icon: <User className="w-[22px] h-[22px]" strokeWidth={1.8} />, color: '' },
    { id: 'contact', icon: <MessageSquare className="w-[22px] h-[22px]" strokeWidth={1.8} />, color: '' },
  ];

  const handleNavClick = (item: SidebarItem) => {
    if (item.id) {
      setActiveSection(item.id);
    } else if (item.action) {
      item.action();
    }
  };

  return (
    <aside className="hidden md:flex flex-col items-center w-[64px] h-screen fixed left-0 top-0 z-40 bg-[#000000] border-r border-[#222] py-3 select-none">
      {/* Windows/Start Logo */}
      <button className="w-10 h-10 flex items-center justify-center mb-2 rounded-md hover:bg-white/5 transition-colors">
        <LayoutGrid className="w-5 h-5" strokeWidth={1.8} style={{ color: '#3b82f6' }} />
      </button>

      {/* Utility icons */}
      <button className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-white/5 transition-colors">
        <FolderOpen className="w-[22px] h-[22px]" strokeWidth={1.8} style={{ color: '#3b82f6' }} />
      </button>
      <button className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-white/5 transition-colors">
        <Globe className="w-[22px] h-[22px]" strokeWidth={1.8} style={{ color: '#f59e0b' }} />
      </button>
      <button className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-white/5 transition-colors">
        <TerminalSquare className="w-[22px] h-[22px]" strokeWidth={1.8} style={{ color: '#22c55e' }} />
      </button>

      {/* Separator */}
      <div className="w-6 h-px bg-[#333] my-2" />

      {/* Navigation items */}
      <div className="flex flex-col items-center gap-1 flex-1">
        {navItems.map((item) => {
          const isActive = item.id ? activeSection === item.id : false;
          return (
            <button
              key={item.id || 'settings'}
              onClick={() => handleNavClick(item)}
              className="relative w-10 h-10 flex items-center justify-center rounded-md transition-all duration-200 group"
              style={isActive ? {
                backgroundColor: 'rgba(239, 35, 60, 0.15)',
                color: colors.primary,
              } : {
                color: '#666',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.color = '#aaa';
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.color = '#666';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              {/* Active state corner brackets */}
              {isActive && (
                <>
                  {/* Top-left bracket */}
                  <span className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 rounded-tl-sm bracket-animate" style={{ borderColor: colors.primary }} />
                  {/* Bottom-right bracket */}
                  <span className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 rounded-br-sm bracket-animate" style={{ borderColor: colors.primary }} />
                </>
              )}
              {item.icon}
            </button>
          );
        })}
      </div>

      {/* Separator */}
      <div className="w-6 h-px bg-[#333] my-2" />

      {/* Bottom icons - double click Settings for hidden admin */}
      <button
        onClick={() => {
          setSettingsOpen(true);
        }}
        onDoubleClick={(e) => {
          e.preventDefault();
          setActiveSection('admin');
        }}
        className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-white/5 transition-colors"
        style={{ color: '#666' }}
        onMouseEnter={e => { e.currentTarget.style.color = '#aaa'; e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; }}
        onMouseLeave={e => { e.currentTarget.style.color = '#666'; e.currentTarget.style.backgroundColor = 'transparent'; }}
      >
        <Settings className="w-[22px] h-[22px]" strokeWidth={1.8} />
      </button>

      {/* Clock widget */}
      <div className="mt-auto pt-3 flex flex-col items-center">
        <span className="text-[10px] font-mono font-bold tracking-wider" style={{ color: colors.primary }}>{day}</span>
        <span className="text-xs font-mono text-[#888]">{time}</span>
      </div>
    </aside>
  );
}

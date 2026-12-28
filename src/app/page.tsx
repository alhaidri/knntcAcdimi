'use client';

import { useEffect, useRef, useState } from 'react';
import { usePortfolioStore, type ActiveSection } from '@/store/usePortfolioStore';
import IconSidebar from '@/components/portfolio/IconSidebar';
import SettingsPanel from '@/components/portfolio/SettingsPanel';
import HeroSection from '@/components/portfolio/HeroSection';
import HomeCards from '@/components/portfolio/HomeCards';
import WriteupsSection from '@/components/portfolio/WriteupsSection';
import CoursesSection from '@/components/portfolio/CoursesSection';
import CourseDetailSection from '@/components/portfolio/CourseDetailSection';
import AdminPanel from '@/components/portfolio/AdminPanel';
import CertificationsSection from '@/components/portfolio/CertificationsSection';
import ProjectsSection from '@/components/portfolio/ProjectsSection';
import LibrarySection from '@/components/portfolio/LibrarySection';
import ContactSection from '@/components/portfolio/ContactSection';
import AboutMeSection from '@/components/portfolio/AboutMeSection';
import SearchSection from '@/components/portfolio/SearchSection';
import VisitorCounter from '@/components/portfolio/VisitorCounter';
import Footer from '@/components/portfolio/Footer';
import {
  LayoutGrid, FolderOpen, Globe, TerminalSquare,
  Home, FileText, Award, BookOpen, Briefcase,
  Settings, Menu, X, User, Search as SearchIcon,
} from 'lucide-react';

const VALID_SECTIONS: ActiveSection[] = [
  'home', 'writeups', 'courses', 'certifications', 'projects',
  'library', 'contact', 'course-detail', 'admin', 'about', 'search',
];

function buildUrlFromState(section: ActiveSection, courseId: string | null, lessonId: string | null): string {
  const params = new URLSearchParams();
  if (section !== 'home') {
    params.set('section', section);
  }
  if (section === 'course-detail' && courseId) {
    params.set('course', courseId);
    if (lessonId) params.set('lesson', lessonId);
  }
  const qs = params.toString();
  return qs ? `/?${qs}` : '/';
}

export default function HomePage() {
  const {
    activeSection,
    selectedCourseId,
    selectedLessonId,
    themeMode,
    language,
    fontFamily,
    readability,
    getColors,
    setSettingsOpen,
    setActiveSection,
    openCourseDetail,
  } = usePortfolioStore();
  const colors = getColors();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const urlHydratedRef = useRef(false);
  const skipFirstSyncRef = useRef(true);
  const isPoppingRef = useRef(false);
  const prevUrlStateRef = useRef<{ section: ActiveSection; courseId: string | null; lessonId: string | null } | null>(null);

  // Sync URL -> Store on initial load and browser Back/Forward
  useEffect(() => {
    const applyUrlToStore = () => {
      const params = new URLSearchParams(window.location.search);
      const rawSection = params.get('section') as ActiveSection | null;
      const courseId = params.get('course');
      const lessonId = params.get('lesson');

      if (rawSection === 'course-detail' && courseId) {
        openCourseDetail(courseId, lessonId || undefined);
      } else if (rawSection && VALID_SECTIONS.includes(rawSection) && rawSection !== 'course-detail') {
        setActiveSection(rawSection);
      } else if (!rawSection && courseId) {
        openCourseDetail(courseId, lessonId || undefined);
      } else {
        setActiveSection('home');
      }
    };

    applyUrlToStore();
    urlHydratedRef.current = true;

    const onPopState = () => {
      isPoppingRef.current = true;
      applyUrlToStore();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [openCourseDetail, setActiveSection]);

  // Sync Store -> URL on navigation
  useEffect(() => {
    if (!urlHydratedRef.current) return;
    if (skipFirstSyncRef.current) {
      skipFirstSyncRef.current = false;
      return;
    }

    const targetUrl = buildUrlFromState(activeSection, selectedCourseId, selectedLessonId);
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    const prev = prevUrlStateRef.current;

    prevUrlStateRef.current = {
      section: activeSection,
      courseId: selectedCourseId,
      lessonId: selectedLessonId,
    };

    if (isPoppingRef.current) {
      isPoppingRef.current = false;
      return;
    }

    if (targetUrl === currentUrl) return;

    // Replace (instead of push) when a course auto-selects its first lesson, so Back returns cleanly to Courses
    const isAutoFirstLesson =
      prev !== null &&
      prev.section === 'course-detail' &&
      activeSection === 'course-detail' &&
      prev.courseId === selectedCourseId &&
      prev.lessonId === null &&
      selectedLessonId !== null;

    if (isAutoFirstLesson) {
      window.history.replaceState(null, '', targetUrl);
    } else {
      window.history.pushState(null, '', targetUrl);
    }
  }, [activeSection, selectedCourseId, selectedLessonId]);

  useEffect(() => {
    document.documentElement.classList.add(themeMode);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--primary', colors.primary);
    document.documentElement.style.setProperty('--ring', colors.primary);
    document.documentElement.style.setProperty('--destructive', colors.primary);
  }, [colors.primary]);

  // Keyboard shortcuts: Ctrl+Shift+A for admin, Ctrl+K for search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        setActiveSection('admin');
      }
      if (e.ctrlKey && !e.shiftKey && e.key === 'k') {
        e.preventDefault();
        setActiveSection('search');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setActiveSection]);

  const fontClass = fontFamily === 'DECORATIVE' ? 'font-mono' : 'font-sans';
  const sizeClass = readability === 'SMALL' ? 'text-sm' : readability === 'LARGE' ? 'text-lg' : 'text-base';

  const renderSection = () => {
    switch (activeSection) {
      case 'writeups': return <WriteupsSection />;
      case 'courses': return <CoursesSection />;
      case 'course-detail': return <CourseDetailSection />;
      case 'certifications': return <CertificationsSection />;
      case 'projects': return <ProjectsSection />;
      case 'library': return <LibrarySection />;
      case 'contact': return <ContactSection />;
      case 'about': return <AboutMeSection />;
      case 'search': return <SearchSection />;
      case 'admin': return <AdminPanel />;
      default: return (
        <>
          <HeroSection />
          <HomeCards />
        </>
      );
    }
  };

  const mobileNavItems = [
    { id: 'home' as const, icon: <Home className="w-5 h-5" strokeWidth={1.8} />, label: 'Home' },
    { id: 'writeups' as const, icon: <FileText className="w-5 h-5" strokeWidth={1.8} />, label: 'Write-ups' },
    { id: 'certifications' as const, icon: <Award className="w-5 h-5" strokeWidth={1.8} />, label: 'Certs' },
    { id: 'courses' as const, icon: <BookOpen className="w-5 h-5" strokeWidth={1.8} />, label: 'Courses' },
    { id: 'projects' as const, icon: <Briefcase className="w-5 h-5" strokeWidth={1.8} />, label: 'Projects' },
    { id: 'about' as const, icon: <User className="w-5 h-5" strokeWidth={1.8} />, label: 'About' },
  ];

  return (
    <div className={`min-h-screen flex flex-col ${themeMode} ${fontClass} ${sizeClass} text-foreground overflow-x-hidden`} style={{ backgroundColor: '#0a0a0a' }} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <IconSidebar />

      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 bg-black/90 backdrop-blur-sm border-b border-[#222]">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[#222] text-[#888] transition-colors"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        <span className="font-mono text-xs text-[#555]">KnnTc</span>
        <button
          onClick={() => setSettingsOpen(true)}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[#222] text-[#888] transition-colors"
        >
          <Settings className="w-5 h-5" strokeWidth={1.8} />
        </button>
      </div>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around bg-black/95 backdrop-blur-sm border-t border-[#222] py-2 px-1">
        {mobileNavItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { setActiveSection(item.id); }}
              className="flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg transition-colors"
              style={{ color: isActive ? colors.primary : '#666' }}
            >
              {item.icon}
              <span className="text-[9px] font-mono">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {mobileMenuOpen && (
        <>
          <div className="md:hidden fixed inset-0 bg-black/60 z-30" onClick={() => setMobileMenuOpen(false)} />
          <div className="md:hidden fixed top-0 left-0 w-64 h-full z-30 bg-black border-r border-[#222] p-4 pt-16">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[#222]">
              <LayoutGrid className="w-5 h-5" strokeWidth={1.8} style={{ color: '#3b82f6' }} />
              <FolderOpen className="w-5 h-5" strokeWidth={1.8} style={{ color: '#3b82f6' }} />
              <Globe className="w-5 h-5" strokeWidth={1.8} style={{ color: '#f59e0b' }} />
              <TerminalSquare className="w-5 h-5" strokeWidth={1.8} style={{ color: '#22c55e' }} />
            </div>
            <div className="space-y-1">
              {mobileNavItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActiveSection(item.id); setMobileMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all"
                    style={isActive ? { backgroundColor: colors.primary + '15', color: colors.primary } : { color: '#888' }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      <main className={`flex-1 min-w-0 relative pt-14 md:pt-0 ${activeSection === 'admin' ? 'pb-0' : 'pb-20 md:pb-0'}`}>
        <div className={activeSection === 'admin' ? '' : 'md:ml-[64px]'}>
          <div className={`${activeSection === 'admin' ? 'max-w-full' : 'max-w-[1200px]'} mx-auto`}>
            {renderSection()}
          </div>
          {activeSection !== 'admin' && <Footer />}
        </div>
      </main>

      {/* Floating search button */}
      <button
        onClick={() => setActiveSection('search')}
        className="hidden md:flex fixed bottom-6 right-6 z-30 w-11 h-11 items-center justify-center rounded-full bg-[#161616] border border-[#2a2a2a] hover:border-[#444] transition-all hover:scale-105"
        style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.4)' }}
        title="Search (Ctrl+K)"
      >
        <SearchIcon className="w-4 h-4 text-[#888]" />
      </button>

      <SettingsPanel />
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import {
  Lock, User, LogOut, LayoutDashboard, BookOpen, FolderTree, FileEdit,
  Plus, Trash2, Edit3, ChevronDown, ChevronUp, ChevronRight,
  Save, X, BarChart3, ArrowLeft, GripVertical, Type, Heading,
  Code, Image, Link2, Quote, Info as InfoIcon, Check, AlertCircle,
  BookMarked, Layers, FileText, Video, Terminal, Settings as SettingsIcon, Users, Eye,
  EyeOff, Shield, Upload, Award, KeyRound, UserPlus,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Course {
  id: string;
  title: string;
  titleAr: string | null;
  description: string;
  descriptionAr: string | null;
  price: string;
  presenter: string | null;
  company: string | null;
  rating: number | null;
  students: number | null;
  certName: string | null;
  imageUrl: string | null;
  tags: string | null;
  order: number;
  published: boolean;
}

interface CourseModule {
  id: string;
  courseId: string;
  title: string;
  titleAr: string | null;
  description: string | null;
  descriptionAr: string | null;
  order: number;
  published: boolean;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  titleAr: string | null;
  description: string | null;
  descriptionAr: string | null;
  duration: string | null;
  order: number;
  published: boolean;
  content: ContentBlock[];
}

interface ContentBlock {
  id?: string;
  type: 'text' | 'heading' | 'code' | 'image' | 'link' | 'quote' | 'info';
  content?: string | null;
  heading?: string | null;
  code?: string | null;
  language?: string | null;
  imageUrl?: string | null;
  linkUrl?: string | null;
  linkText?: string | null;
  order: number;
}

interface AdminStats {
  courses: number;
  modules: number;
  lessons: number;
  content: number;
  writeups: number;
  certifications: number;
  projects: number;
}

interface WriteUpItem {
  id: string; title: string; titleAr: string | null; description: string; descriptionAr: string | null;
  type: string; date: string | null; tags: string | null; imageUrl: string | null;
  category: string | null; featured: boolean; order: number;
}

interface CertItem {
  id: string; title: string; titleAr: string | null; issuer: string | null;
  date: string | null; imageUrl: string | null; verifyUrl: string | null; order: number;
}

interface ProjectItem {
  id: string; title: string; titleAr: string | null; description: string; descriptionAr: string | null;
  link: string | null; imageUrl: string | null; date: string | null; tags: string | null; order: number;
}

interface SubAdminItem {
  id: string; username: string; fullName: string | null; role: string;
  courseId: string | null; course?: { title: string }; createdAt: string;
  permissions?: string[]; resolvedPermissions?: string[];
}

type AdminTab = 'dashboard' | 'courses' | 'structure' | 'content' | 'writeups' | 'certifications' | 'projects' | 'team' | 'security' | 'settings';

// ─── Block type config ───────────────────────────────────────────────────────

const BLOCK_TYPES = [
  { type: 'text' as const, label: 'Text', icon: Type },
  { type: 'heading' as const, label: 'Heading', icon: Heading },
  { type: 'code' as const, label: 'Code', icon: Code },
  { type: 'image' as const, label: 'Image', icon: Image },
  { type: 'link' as const, label: 'Link', icon: Link2 },
  { type: 'quote' as const, label: 'Quote', icon: Quote },
  { type: 'info' as const, label: 'Info', icon: InfoIcon },
];

const CODE_LANGUAGES = [
  'bash', 'python', 'javascript', 'sql', 'powershell',
  'html', 'css', 'json', 'xml', 'yaml', 'c', 'c++',
  'java', 'go', 'rust', 'ruby', 'php',
];

const HEADING_LEVELS = ['H2', 'H3'];

const PERMISSION_GROUPS = [
  {
    label: 'Courses',
    permissions: [
      { key: 'courses:create', label: 'Create' },
      { key: 'courses:edit', label: 'Edit' },
      { key: 'courses:delete', label: 'Delete' },
      { key: 'courses:publish', label: 'Publish / Unpublish' },
    ],
  },
  {
    label: 'Modules',
    permissions: [
      { key: 'modules:create', label: 'Create' },
      { key: 'modules:edit', label: 'Edit' },
      { key: 'modules:delete', label: 'Delete' },
    ],
  },
  {
    label: 'Lessons',
    permissions: [
      { key: 'lessons:create', label: 'Create' },
      { key: 'lessons:edit', label: 'Edit' },
      { key: 'lessons:delete', label: 'Delete' },
    ],
  },
  {
    label: 'Content',
    permissions: [
      { key: 'content:view', label: 'View' },
      { key: 'content:edit', label: 'Edit' },
    ],
  },
  {
    label: 'Advanced',
    permissions: [
      { key: 'structure:manage', label: 'Manage Structure' },
      { key: 'lessons:import', label: 'Import Lessons' },
    ],
  },
];

const EMPTY_BLOCK = (order: number, type: ContentBlock['type'] = 'text'): ContentBlock => ({
  type,
  content: '',
  heading: '',
  code: '',
  language: 'bash',
  imageUrl: '',
  linkUrl: '',
  linkText: '',
  order,
});

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminPanel() {
  const {
    getColors,
    setActiveSection,
    adminAuthenticated,
    setAdminAuthenticated,
  } = usePortfolioStore();
  const colors = getColors();

  // ─── Auth state ──────────────────────────────────────────────────────────
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [loginMode, setLoginMode] = useState<'admin' | 'team'>('admin');
  const [authMeta, setAuthMeta] = useState<{ isAdmin: boolean; role?: string; courseId?: string | null; courseTitle?: string | null; fullName?: string | null; permissions?: string[] } | null>(null);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // ─── Tab state ────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  // ─── Dashboard state ─────────────────────────────────────────────────────
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  // ─── Courses state ──────────────────────────────────────────────────────
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseForm, setCourseForm] = useState({
    title: '', titleAr: '', description: '', descriptionAr: '',
    price: 'FREE', presenter: '', company: '', rating: '',
    students: '', certName: '', imageUrl: '', tags: '',
  });
  const [courseSaving, setCourseSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // ─── Structure state ────────────────────────────────────────────────────
  const [structureCourseId, setStructureCourseId] = useState<string | null>(null);
  const [structureCourse, setStructureCourse] = useState<CourseModule[] | null>(null);
  const [structureLoading, setStructureLoading] = useState(false);
  const [moduleFormOpen, setModuleFormOpen] = useState<string | null>(null); // null=none, 'new'=new, else module id
  const [lessonFormOpen, setLessonFormOpen] = useState<string | null>(null);
  const [moduleForm, setModuleForm] = useState({ title: '', titleAr: '', description: '' });
  const [lessonForm, setLessonForm] = useState({ title: '', titleAr: '', description: '', duration: '' });
  const [savingModule, setSavingModule] = useState(false);
  const [savingLesson, setSavingLesson] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [structDeleteConfirm, setStructDeleteConfirm] = useState<{ type: 'module' | 'lesson'; id: string } | null>(null);

  // ─── Content editor state ───────────────────────────────────────────────
  const [contentCourseId, setContentCourseId] = useState<string | null>(null);
  const [contentModuleId, setContentModuleId] = useState<string | null>(null);
  const [contentLessonId, setContentLessonId] = useState<string | null>(null);
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentSaving, setContentSaving] = useState(false);
  const [contentCourses, setContentCourses] = useState<Course[]>([]);
  const [contentModules, setContentModules] = useState<CourseModule[]>([]);
  const [contentLessons, setContentLessons] = useState<Lesson[]>([]);

  // ─── Settings state ─────────────────────────────────────────────────────
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // ─── 2FA login state ──────────────────────────────────────────────────
  const [requires2FA, setRequires2FA] = useState(false);
  const [tempToken, setTempToken] = useState<string | null>(null);
  const [twoFACode, setTwoFACode] = useState('');
  const [twoFAError, setTwoFAError] = useState('');

  // ─── Writeups state ────────────────────────────────────────────────────
  const [writeups, setWriteups] = useState<WriteUpItem[]>([]);
  const [writeupsLoading, setWriteupsLoading] = useState(false);
  const [wuModalOpen, setWuModalOpen] = useState(false);
  const [editingWu, setEditingWu] = useState<WriteUpItem | null>(null);
  const [wuForm, setWuForm] = useState({ title: '', titleAr: '', description: '', descriptionAr: '', type: 'ARTICLE', date: '', tags: '', imageUrl: '', category: 'OFFENSIVE', featured: false });
  const [wuSaving, setWuSaving] = useState(false);

  // ─── Certifications state ─────────────────────────────────────────────
  const [certs, setCerts] = useState<CertItem[]>([]);
  const [certsLoading, setCertsLoading] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertItem | null>(null);
  const [certForm, setCertForm] = useState({ title: '', titleAr: '', issuer: '', date: '', imageUrl: '', verifyUrl: '' });
  const [certSaving, setCertSaving] = useState(false);

  // ─── Projects state ───────────────────────────────────────────────────
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projModalOpen, setProjModalOpen] = useState(false);
  const [editingProj, setEditingProj] = useState<ProjectItem | null>(null);
  const [projForm, setProjForm] = useState({ title: '', titleAr: '', description: '', descriptionAr: '', link: '', imageUrl: '', date: '', tags: '' });
  const [projSaving, setProjSaving] = useState(false);

  // ─── Team (Sub-admin) state ───────────────────────────────────────────
  const [subAdmins, setSubAdmins] = useState<SubAdminItem[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<SubAdminItem | null>(null);
  const [teamForm, setTeamForm] = useState({ username: '', password: '', fullName: '', role: 'course_editor', courseId: '', permissions: [] as string[] });
  const [teamSaving, setTeamSaving] = useState(false);

  // ─── Security state ───────────────────────────────────────────────────
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [twoFAStatus, setTwoFAStatus] = useState<{ enabled: boolean; secret?: string } | null>(null);
  const [twoFASecret, setTwoFASecret] = useState<string | null>(null);
  const [twoFASetupCode, setTwoFASetupCode] = useState('');
  const [twoFASetupStep, setTwoFASetupStep] = useState<'idle' | 'generated' | 'verifying'>('idle');
  const [twoFADisableCode, setTwoFADisableCode] = useState('');
  const [twoFALoading, setTwoFALoading] = useState(false);

  // ─── Import state ─────────────────────────────────────────────────────
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importModuleId, setImportModuleId] = useState<string | null>(null);
  const [importJson, setImportJson] = useState('');
  const [importSaving, setImportSaving] = useState(false);

  // ─── Visitor counter state ───────────────────────────────────────────────
  const [visitorCount, setVisitorCount] = useState<number | null>(null);

  // ─── Toast state ─────────────────────────────────────────────────────────
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // ─── Auth helper ──────────────────────────────────────────────────────────
  const adminFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    const token = adminToken;
    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
    });
  }, [adminToken]);

  const canDo = useCallback((perm: string): boolean => {
    if (authMeta?.isAdmin) return true;
    if (!authMeta?.permissions) return false;
    return authMeta.permissions.includes(perm);
  }, [authMeta]);

  // ─── Toast helper ─────────────────────────────────────────────────────────
  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // ─── Login handler ───────────────────────────────────────────────────────
  const handleLogin = async () => {
    setLoginError('');
    setTwoFAError('');
    setLoginLoading(true);
    try {
      if (loginMode === 'team') {
        // Sub-admin login
        const res = await fetch('/api/admin/sub-admins/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: loginUsername, password: loginPassword }),
        });
        const data = await res.json();
        if (data.success && data.token) {
          setAdminToken(data.token);
          setAuthMeta({
            isAdmin: false,
            role: data.subAdmin.role,
            courseId: data.subAdmin.courseId,
            courseTitle: data.subAdmin.courseTitle,
            fullName: data.subAdmin.fullName,
            permissions: data.subAdmin.permissions || [],
          });
          setAdminAuthenticated(true);
          setActiveTab('dashboard');
          showToast('Welcome' + (data.subAdmin.fullName ? `, ${data.subAdmin.fullName}` : ''));
        } else {
          setLoginError(data.error || 'Invalid credentials');
        }
      } else {
        // Main admin login
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: loginUsername, password: loginPassword }),
        });
        const data = await res.json();
        if (data.success && data.token) {
          setAdminToken(data.token);
          setAuthMeta({ isAdmin: true });
          setAdminAuthenticated(true);
          setActiveTab('dashboard');
          showToast('Authentication successful');
        } else if (data.requires2FA) {
          setRequires2FA(true);
          setTempToken(data.tempToken);
        } else {
          setLoginError(data.error || 'Invalid credentials');
        }
      }
    } catch {
      setLoginError('Connection failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handle2FAVerify = async () => {
    setTwoFAError('');
    setLoginLoading(true);
    try {
      const res = await fetch('/api/admin/2fa/verify-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tempToken, code: twoFACode }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        setAdminToken(data.token);
        setAdminAuthenticated(true);
        setRequires2FA(false);
        setTempToken(null);
        setTwoFACode('');
        showToast('Authentication successful');
      } else {
        setTwoFAError(data.error || 'Invalid 2FA code');
      }
    } catch {
      setTwoFAError('Verification failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      try { await fetch('/api/admin/logout', { method: 'POST', headers: { 'Authorization': `Bearer ${adminToken}`, 'Content-Type': 'application/json' } }); } catch { /* ignore */ }
    }
    setAdminToken(null);
    setAuthMeta(null);
    setAdminAuthenticated(false);
    setActiveTab('dashboard');
    setRequires2FA(false);
    setTempToken(null);
    setTwoFACode('');
  };

  // ─── Fetch stats ──────────────────────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await adminFetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch { /* ignore */ } finally {
      setStatsLoading(false);
    }
  }, [adminFetch]);

  // ─── Fetch courses ───────────────────────────────────────────────────────
  const fetchCourses = useCallback(async () => {
    setCoursesLoading(true);
    try {
      const res = await adminFetch('/api/admin/courses');
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch { /* ignore */ } finally {
      setCoursesLoading(false);
    }
  }, [adminFetch]);

  // ─── Fetch course with full structure ────────────────────────────────────
  const fetchStructureCourse = useCallback(async (courseId: string) => {
    setStructureLoading(true);
    setStructureCourseId(courseId);
    try {
      const res = await adminFetch(`/api/admin/courses/${courseId}`);
      if (res.ok) {
        const data = await res.json();
        setStructureCourse(data.modules || []);
        // Expand all modules by default
        setExpandedModules(new Set((data.modules || []).map((m: CourseModule) => m.id)));
      }
    } catch { /* ignore */ } finally {
      setStructureLoading(false);
    }
  }, [adminFetch]);

  // ─── Fetch content for editor ────────────────────────────────────────────
  const fetchContentCourses = useCallback(async () => {
    try {
      const res = await adminFetch('/api/admin/courses');
      if (res.ok) setContentCourses(await res.json());
    } catch { /* ignore */ }
  }, [adminFetch]);

  const fetchContentModules = useCallback(async (courseId: string) => {
    setContentModuleId(null);
    setContentLessonId(null);
    setContentBlocks([]);
    setContentLessons([]);
    try {
      const res = await adminFetch(`/api/admin/courses/${courseId}`);
      if (res.ok) {
        const data = await res.json();
        setContentModules(data.modules || []);
      }
    } catch { /* ignore */ }
  }, [adminFetch]);

  const fetchContentLessons = useCallback(async (moduleId: string) => {
    setContentLessonId(null);
    setContentBlocks([]);
    const mod = contentModules.find(m => m.id === moduleId);
    if (mod) {
      setContentLessons(mod.lessons || []);
    }
  }, [contentModules]);

  const fetchLessonContent = useCallback(async (lessonId: string) => {
    setContentLoading(true);
    setContentLessonId(lessonId);
    try {
      const res = await adminFetch(`/api/admin/courses/${contentCourseId}`);
      if (res.ok) {
        const data = await res.json();
        for (const mod of data.modules || []) {
          for (const lesson of mod.lessons || []) {
            if (lesson.id === lessonId) {
              setContentBlocks((lesson.content || []).map((b: ContentBlock, i: number) => ({ ...b, order: i })));
              return;
            }
          }
        }
        setContentBlocks([]);
      }
    } catch { /* ignore */ } finally {
      setContentLoading(false);
    }
  }, [adminFetch, contentCourseId]);

  // ─── Effects ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (adminToken) {
      fetchStats();
      fetchCourses();
      fetchContentCourses();
    }
  }, [adminToken, fetchStats, fetchCourses, fetchContentCourses]);

  // ─── Fetch settings when settings tab is active ─────────────────────────
  const fetchSettings = useCallback(async () => {
    setSettingsLoading(true);
    setSettingsSaved(false);
    try {
      const res = await adminFetch('/api/settings');
      if (res.ok) {
        const data: Record<string, string | null> = await res.json();
        const clean: Record<string, string> = {};
        for (const [k, v] of Object.entries(data)) {
          clean[k] = v ?? '';
        }
        setSiteSettings(clean);
      }
    } catch {
      // ignore
    } finally {
      setSettingsLoading(false);
    }
  }, [adminFetch]);

  // ─── Fetch visitor count ─────────────────────────────────────────────────
  const fetchVisitorCount = useCallback(async () => {
    try {
      const res = await fetch('/api/visitors');
      if (res.ok) {
        const data = await res.json();
        setVisitorCount(data.count);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (adminToken && activeTab === 'settings') {
      fetchSettings();
    }
  }, [adminToken, activeTab, fetchSettings]);

  useEffect(() => {
    if (adminToken && activeTab === 'dashboard') {
      fetchVisitorCount();
    }
  }, [adminToken, activeTab, fetchVisitorCount]);

  // ─── Save settings handler ─────────────────────────────────────────────────
  const saveSettings = async () => {
    setSettingsSaving(true);
    setSettingsSaved(false);
    try {
      const res = await adminFetch('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(siteSettings),
      });
      if (res.ok) {
        setSettingsSaved(true);
        showToast('Settings saved successfully');
      } else {
        showToast('Failed to save settings', 'error');
      }
    } catch {
      showToast('Failed to save settings', 'error');
    } finally {
      setSettingsSaving(false);
    }
  };

  // ─── Keyboard shortcut: handle Enter on login ────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!adminToken && e.key === 'Enter') handleLogin();
      if (adminToken && e.key === 'Escape') handleLogout();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [loginUsername, loginPassword]);

  // ─── Course form handlers ────────────────────────────────────────────────
  const openCourseModal = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setCourseForm({
        title: course.title, titleAr: course.titleAr || '',
        description: course.description, descriptionAr: course.descriptionAr || '',
        price: course.price, presenter: course.presenter || '',
        company: course.company || '', rating: course.rating?.toString() || '',
        students: course.students?.toString() || '', certName: course.certName || '',
        imageUrl: course.imageUrl || '', tags: course.tags || '',
      });
    } else {
      setEditingCourse(null);
      setCourseForm({
        title: '', titleAr: '', description: '', descriptionAr: '',
        price: 'FREE', presenter: '', company: '', rating: '',
        students: '', certName: '', imageUrl: '', tags: '',
      });
    }
    setCourseModalOpen(true);
  };

  const saveCourse = async () => {
    if (!courseForm.title || !courseForm.description) {
      showToast('Title and description are required', 'error');
      return;
    }
    setCourseSaving(true);
    try {
      const body = {
        ...courseForm,
        rating: courseForm.rating ? parseFloat(courseForm.rating) : null,
        students: courseForm.students ? parseInt(courseForm.students) : null,
      };
      const url = editingCourse ? `/api/admin/courses/${editingCourse.id}` : '/api/admin/courses';
      const method = editingCourse ? 'PUT' : 'POST';
      const res = await adminFetch(url, { method, body: JSON.stringify(body) });
      if (res.ok) {
        showToast(editingCourse ? 'Course updated' : 'Course created');
        setCourseModalOpen(false);
        fetchCourses();
        fetchStats();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to save course', 'error');
      }
    } catch {
      showToast('Failed to save course', 'error');
    } finally {
      setCourseSaving(false);
    }
  };

  const deleteCourse = async (id: string) => {
    try {
      const res = await adminFetch(`/api/admin/courses/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Course deleted');
        setDeleteConfirm(null);
        fetchCourses();
        fetchStats();
      } else {
        const d = await res.json().catch(() => ({ error: 'Request failed' }));
        showToast(d.error || 'Failed to delete course', 'error');
      }
    } catch {
      showToast('Failed to delete course', 'error');
    }
  };

  // ─── Module handlers ──────────────────────────────────────────────────────
  const saveModule = async (courseId: string, moduleId?: string) => {
    if (!moduleForm.title) {
      showToast('Module title is required', 'error');
      return;
    }
    setSavingModule(true);
    try {
      const url = moduleId ? `/api/admin/modules/${moduleId}` : '/api/admin/modules';
      const method = moduleId ? 'PUT' : 'POST';
      const body = moduleId
        ? { title: moduleForm.title, titleAr: moduleForm.titleAr || null, description: moduleForm.description || null }
        : { courseId, title: moduleForm.title, titleAr: moduleForm.titleAr || null, description: moduleForm.description || null };
      const res = await adminFetch(url, { method, body: JSON.stringify(body) });
      if (res.ok) {
        showToast(moduleId ? 'Module updated' : 'Module created');
        setModuleFormOpen(null);
        fetchStructureCourse(courseId);
        fetchStats();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to save module', 'error');
      }
    } catch {
      showToast('Failed to save module', 'error');
    } finally {
      setSavingModule(false);
    }
  };

  const deleteModule = async (courseId: string, moduleId: string) => {
    try {
      const res = await adminFetch(`/api/admin/modules/${moduleId}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Module deleted');
        setStructDeleteConfirm(null);
        fetchStructureCourse(courseId);
        fetchStats();
      } else {
        showToast('Failed to delete module', 'error');
      }
    } catch {
      showToast('Failed to delete module', 'error');
    }
  };

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  };

  // ─── Lesson handlers ─────────────────────────────────────────────────────
  const saveLesson = async (moduleId: string, lessonId?: string) => {
    if (!lessonForm.title) {
      showToast('Lesson title is required', 'error');
      return;
    }
    setSavingLesson(true);
    try {
      const url = lessonId ? `/api/admin/lessons/${lessonId}` : '/api/admin/lessons';
      const method = lessonId ? 'PUT' : 'POST';
      const body = lessonId
        ? { title: lessonForm.title, titleAr: lessonForm.titleAr || null, description: lessonForm.description || null, duration: lessonForm.duration || null }
        : { moduleId, title: lessonForm.title, titleAr: lessonForm.titleAr || null, description: lessonForm.description || null, duration: lessonForm.duration || null };
      const res = await adminFetch(url, { method, body: JSON.stringify(body) });
      if (res.ok) {
        showToast(lessonId ? 'Lesson updated' : 'Lesson created');
        setLessonFormOpen(null);
        if (structureCourseId) fetchStructureCourse(structureCourseId);
        fetchStats();
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to save lesson', 'error');
      }
    } catch {
      showToast('Failed to save lesson', 'error');
    } finally {
      setSavingLesson(false);
    }
  };

  const deleteLesson = async (moduleId: string, lessonId: string) => {
    try {
      const res = await adminFetch(`/api/admin/lessons/${lessonId}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Lesson deleted');
        setStructDeleteConfirm(null);
        if (structureCourseId) fetchStructureCourse(structureCourseId);
        fetchStats();
      } else {
        showToast('Failed to delete lesson', 'error');
      }
    } catch {
      showToast('Failed to delete lesson', 'error');
    }
  };

  // ─── Content block handlers ──────────────────────────────────────────────
  const addBlock = (type: ContentBlock['type']) => {
    setContentBlocks(prev => [...prev, EMPTY_BLOCK(prev.length, type)]);
  };

  const updateBlock = (index: number, updates: Partial<ContentBlock>) => {
    setContentBlocks(prev => prev.map((b, i) => i === index ? { ...b, ...updates } : b));
  };

  const removeBlock = (index: number) => {
    setContentBlocks(prev => prev.filter((_, i) => i !== index).map((b, i) => ({ ...b, order: i })));
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === contentBlocks.length - 1)) return;
    const newBlocks = [...contentBlocks];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newBlocks[index], newBlocks[swapIndex]] = [newBlocks[swapIndex], newBlocks[index]];
    setContentBlocks(newBlocks.map((b, i) => ({ ...b, order: i })));
  };

  const saveContent = async () => {
    if (!contentLessonId) return;
    setContentSaving(true);
    try {
      const blocks = contentBlocks.map((b, i) => ({ ...b, order: i }));
      const res = await adminFetch('/api/admin/content', {
        method: 'POST',
        body: JSON.stringify({ lessonId: contentLessonId, blocks }),
      });
      if (res.ok) {
        showToast('Content saved');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to save content', 'error');
      }
    } catch {
      showToast('Failed to save content', 'error');
    } finally {
      setContentSaving(false);
    }
  };

  // ─── Visibility toggle ─────────────────────────────────────────────────
  const toggleVisibility = async (type: 'course' | 'module' | 'lesson', id: string, current: boolean) => {
    try {
      const res = await adminFetch('/api/admin/visibility', {
        method: 'PUT',
        body: JSON.stringify({ type, id, published: !current }),
      });
      if (res.ok) {
        showToast(!current ? 'Published' : 'Unpublished');
        if (type === 'course') fetchCourses();
        if ((type === 'module' || type === 'lesson') && structureCourseId) fetchStructureCourse(structureCourseId);
      } else {
        const d = await res.json().catch(() => ({ error: 'Request failed' }));
        showToast(d.error || 'Failed to toggle visibility', 'error');
      }
    } catch { showToast('Network error', 'error'); }
  };

  // ─── Import lessons handler ────────────────────────────────────────────
  const handleImportLessons = async () => {
    if (!importModuleId || !importJson.trim()) return;
    setImportSaving(true);
    try {
      const parsed = JSON.parse(importJson);
      if (!Array.isArray(parsed)) throw new Error('Must be an array');
      const res = await adminFetch('/api/admin/import-lessons', {
        method: 'POST',
        body: JSON.stringify({ moduleId: importModuleId, lessons: parsed }),
      });
      if (res.ok) {
        showToast(`${parsed.length} lessons imported`);
        setImportModalOpen(false);
        setImportJson('');
        if (structureCourseId) fetchStructureCourse(structureCourseId);
      } else {
        const d = await res.json(); showToast(d.error || 'Import failed', 'error');
      }
    } catch (e) {
      showToast('Invalid JSON format', 'error');
    } finally {
      setImportSaving(false);
    }
  };

  // ─── Writeups CRUD ─────────────────────────────────────────────────────
  const fetchWriteups = useCallback(async () => {
    setWriteupsLoading(true);
    try { const r = await adminFetch('/api/admin/writeups'); if (r.ok) setWriteups(await r.json()); }
    catch { /* */ } finally { setWriteupsLoading(false); }
  }, [adminFetch]);

  const openWuModal = (wu?: WriteUpItem) => {
    if (wu) { setEditingWu(wu); setWuForm({ title: wu.title, titleAr: wu.titleAr || '', description: wu.description, descriptionAr: wu.descriptionAr || '', type: wu.type || 'ARTICLE', date: wu.date || '', tags: wu.tags || '', imageUrl: wu.imageUrl || '', category: wu.category || 'OFFENSIVE', featured: wu.featured }); }
    else { setEditingWu(null); setWuForm({ title: '', titleAr: '', description: '', descriptionAr: '', type: 'ARTICLE', date: '', tags: '', imageUrl: '', category: 'OFFENSIVE', featured: false }); }
    setWuModalOpen(true);
  };

  const saveWu = async () => {
    if (!wuForm.title || !wuForm.description) { showToast('Title and description required', 'error'); return; }
    setWuSaving(true);
    try {
      const url = editingWu ? `/api/admin/writeups/${editingWu.id}` : '/api/admin/writeups';
      const res = await adminFetch(url, { method: editingWu ? 'PUT' : 'POST', body: JSON.stringify(wuForm) });
      if (res.ok) { showToast(editingWu ? 'Updated' : 'Created'); setWuModalOpen(false); fetchWriteups(); }
      else { const d = await res.json(); showToast(d.error || 'Failed', 'error'); }
    } catch { showToast('Failed', 'error'); } finally { setWuSaving(false); }
  };

  const deleteWu = async (id: string) => {
    try { const r = await adminFetch(`/api/admin/writeups/${id}`, { method: 'DELETE' }); if (r.ok) { showToast('Deleted'); setDeleteConfirm(null); fetchWriteups(); } }
    catch { showToast('Failed', 'error'); }
  };

  // ─── Certifications CRUD ───────────────────────────────────────────────
  const fetchCerts = useCallback(async () => {
    setCertsLoading(true);
    try { const r = await adminFetch('/api/admin/certifications'); if (r.ok) setCerts(await r.json()); }
    catch { /* */ } finally { setCertsLoading(false); }
  }, [adminFetch]);

  const openCertModal = (c?: CertItem) => {
    if (c) { setEditingCert(c); setCertForm({ title: c.title, titleAr: c.titleAr || '', issuer: c.issuer || '', date: c.date || '', imageUrl: c.imageUrl || '', verifyUrl: c.verifyUrl || '' }); }
    else { setEditingCert(null); setCertForm({ title: '', titleAr: '', issuer: '', date: '', imageUrl: '', verifyUrl: '' }); }
    setCertModalOpen(true);
  };

  const saveCert = async () => {
    if (!certForm.title) { showToast('Title required', 'error'); return; }
    setCertSaving(true);
    try {
      const url = editingCert ? `/api/admin/certifications/${editingCert.id}` : '/api/admin/certifications';
      const res = await adminFetch(url, { method: editingCert ? 'PUT' : 'POST', body: JSON.stringify(certForm) });
      if (res.ok) { showToast(editingCert ? 'Updated' : 'Created'); setCertModalOpen(false); fetchCerts(); }
      else { const d = await res.json(); showToast(d.error || 'Failed', 'error'); }
    } catch { showToast('Failed', 'error'); } finally { setCertSaving(false); }
  };

  const deleteCert = async (id: string) => {
    try { const r = await adminFetch(`/api/admin/certifications/${id}`, { method: 'DELETE' }); if (r.ok) { showToast('Deleted'); setDeleteConfirm(null); fetchCerts(); } }
    catch { showToast('Failed', 'error'); }
  };

  // ─── Projects CRUD ─────────────────────────────────────────────────────
  const fetchProjects = useCallback(async () => {
    setProjectsLoading(true);
    try { const r = await adminFetch('/api/admin/projects'); if (r.ok) setProjects(await r.json()); }
    catch { /* */ } finally { setProjectsLoading(false); }
  }, [adminFetch]);

  const openProjModal = (p?: ProjectItem) => {
    if (p) { setEditingProj(p); setProjForm({ title: p.title, titleAr: p.titleAr || '', description: p.description, descriptionAr: p.descriptionAr || '', link: p.link || '', imageUrl: p.imageUrl || '', date: p.date || '', tags: p.tags || '' }); }
    else { setEditingProj(null); setProjForm({ title: '', titleAr: '', description: '', descriptionAr: '', link: '', imageUrl: '', date: '', tags: '' }); }
    setProjModalOpen(true);
  };

  const saveProj = async () => {
    if (!projForm.title || !projForm.description) { showToast('Title and description required', 'error'); return; }
    setProjSaving(true);
    try {
      const url = editingProj ? `/api/admin/projects/${editingProj.id}` : '/api/admin/projects';
      const res = await adminFetch(url, { method: editingProj ? 'PUT' : 'POST', body: JSON.stringify(projForm) });
      if (res.ok) { showToast(editingProj ? 'Updated' : 'Created'); setProjModalOpen(false); fetchProjects(); }
      else { const d = await res.json(); showToast(d.error || 'Failed', 'error'); }
    } catch { showToast('Failed', 'error'); } finally { setProjSaving(false); }
  };

  const deleteProj = async (id: string) => {
    try { const r = await adminFetch(`/api/admin/projects/${id}`, { method: 'DELETE' }); if (r.ok) { showToast('Deleted'); setDeleteConfirm(null); fetchProjects(); } }
    catch { showToast('Failed', 'error'); }
  };

  // ─── Team (Sub-admin) CRUD ─────────────────────────────────────────────
  const fetchTeam = useCallback(async () => {
    setTeamLoading(true);
    try { const r = await adminFetch('/api/admin/sub-admins'); if (r.ok) setSubAdmins(await r.json()); }
    catch { /* */ } finally { setTeamLoading(false); }
  }, [adminFetch]);

  const openTeamModal = (t?: SubAdminItem) => {
    if (t) {
      setEditingTeam(t);
      setTeamForm({
        username: t.username, password: '', fullName: t.fullName || '',
        role: t.role, courseId: t.courseId || '',
        permissions: t.resolvedPermissions || t.permissions || [],
      });
    } else {
      setEditingTeam(null);
      const presetPerms = teamForm.role === 'content_editor'
        ? ['content:view', 'content:edit']
        : ['courses:create', 'courses:edit', 'courses:delete', 'courses:publish', 'modules:create', 'modules:edit', 'modules:delete', 'lessons:create', 'lessons:edit', 'lessons:delete', 'content:view', 'content:edit', 'structure:manage', 'lessons:import'];
      setTeamForm({ username: '', password: '', fullName: '', role: 'course_editor', courseId: '', permissions: presetPerms });
    }
    setTeamModalOpen(true);
  };

  const saveTeam = async () => {
    if (!teamForm.username || (!editingTeam && !teamForm.password)) { showToast('Username and password required', 'error'); return; }
    setTeamSaving(true);
    try {
      const body: Record<string, string | null | string[]> = { ...teamForm, courseId: teamForm.courseId || null, permissions: teamForm.permissions };
      if (!body.password) delete body.password;
      const url = editingTeam ? `/api/admin/sub-admins/${editingTeam.id}` : '/api/admin/sub-admins';
      const res = await adminFetch(url, { method: editingTeam ? 'PUT' : 'POST', body: JSON.stringify(body) });
      if (res.ok) { showToast(editingTeam ? 'Updated' : 'Created'); setTeamModalOpen(false); fetchTeam(); }
      else { const d = await res.json(); showToast(d.error || 'Failed', 'error'); }
    } catch { showToast('Failed', 'error'); } finally { setTeamSaving(false); }
  };

  const deleteTeam = async (id: string) => {
    try { const r = await adminFetch(`/api/admin/sub-admins/${id}`, { method: 'DELETE' }); if (r.ok) { showToast('Deleted'); setDeleteConfirm(null); fetchTeam(); } }
    catch { showToast('Failed', 'error'); }
  };

  // ─── Security handlers ──────────────────────────────────────────────────
  const handleChangePassword = async () => {
    if (!currentPwd || !newPwd) { showToast('Fill all fields', 'error'); return; }
    if (newPwd !== confirmPwd) { showToast('Passwords do not match', 'error'); return; }
    setPwdSaving(true);
    try {
      const res = await adminFetch('/api/admin/password', { method: 'PUT', body: JSON.stringify({ currentPassword: currentPwd, newPassword: newPwd }) });
      if (res.ok) { showToast('Password changed'); setCurrentPwd(''); setNewPwd(''); setConfirmPwd(''); }
      else { const d = await res.json(); showToast(d.error || 'Failed', 'error'); }
    } catch { showToast('Failed', 'error'); } finally { setPwdSaving(false); }
  };

  const fetch2FAStatus = useCallback(async () => {
    try { const r = await adminFetch('/api/admin/2fa/status'); if (r.ok) setTwoFAStatus(await r.json()); }
    catch { /* */ }
  }, [adminFetch]);

  const handleGenerate2FA = async () => {
    setTwoFALoading(true);
    try {
      const res = await adminFetch('/api/admin/2fa/generate', { method: 'POST' });
      if (res.ok) { const d = await res.json(); setTwoFASecret(d.secret); setTwoFASetupStep('generated'); }
      else showToast('Failed to generate', 'error');
    } catch { showToast('Failed', 'error'); } finally { setTwoFALoading(false); }
  };

  const handleVerify2FA = async () => {
    if (!twoFASetupCode || twoFASetupCode.length !== 6) { showToast('Enter 6-digit code', 'error'); return; }
    setTwoFALoading(true);
    try {
      const res = await adminFetch('/api/admin/2fa/verify', { method: 'POST', body: JSON.stringify({ code: twoFASetupCode }) });
      if (res.ok) { showToast('2FA enabled'); setTwoFASetupStep('idle'); setTwoFASecret(null); setTwoFASetupCode(''); fetch2FAStatus(); }
      else { const d = await res.json(); showToast(d.error || 'Invalid code', 'error'); }
    } catch { showToast('Failed', 'error'); } finally { setTwoFALoading(false); }
  };

  const handleDisable2FA = async () => {
    if (!twoFADisableCode || twoFADisableCode.length !== 6) { showToast('Enter 6-digit code', 'error'); return; }
    setTwoFALoading(true);
    try {
      const res = await adminFetch('/api/admin/2fa/disable', { method: 'POST', body: JSON.stringify({ code: twoFADisableCode }) });
      if (res.ok) { showToast('2FA disabled'); setTwoFADisableCode(''); fetch2FAStatus(); }
      else { const d = await res.json(); showToast(d.error || 'Invalid code', 'error'); }
    } catch { showToast('Failed', 'error'); } finally { setTwoFALoading(false); }
  };

  // ─── Fetch data on tab change ───────────────────────────────────────────
  useEffect(() => {
    if (adminToken && activeTab === 'writeups') fetchWriteups();
  }, [adminToken, activeTab, fetchWriteups]);
  useEffect(() => {
    if (adminToken && activeTab === 'certifications') fetchCerts();
  }, [adminToken, activeTab, fetchCerts]);
  useEffect(() => {
    if (adminToken && activeTab === 'projects') fetchProjects();
  }, [adminToken, activeTab, fetchProjects]);
  useEffect(() => {
    if (adminToken && activeTab === 'team') fetchTeam();
  }, [adminToken, activeTab, fetchTeam]);
  useEffect(() => {
    if (adminToken && activeTab === 'security') fetch2FAStatus();
  }, [adminToken, activeTab, fetch2FAStatus]);

  // ─── Common input style ──────────────────────────────────────────────────
  const inputCls = 'w-full bg-[#111] border border-[#333] rounded-lg px-3 py-2 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#444] transition-colors';
  const btnCls = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all';
  const btnPrimary = `${btnCls} text-white`;
  const btnGhost = `${btnCls} text-[#888] hover:text-white hover:bg-[#222]`;

  // ─── LOGIN SCREEN ────────────────────────────────────────────────────────
  if (!adminToken) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: '#0a0a0a' }}>
        <div className="w-full max-w-sm">
          {/* Back */}
          <button
            onClick={() => setActiveSection('home')}
            className="text-xs text-[#666] hover:text-[#aaa] font-mono mb-6 flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3 h-3" /> BACK
          </button>

          <div className="rounded-xl p-6 border border-[#222]" style={{ background: '#161616' }}>
            {!requires2FA ? (
              <>
                <div className="flex items-center gap-2 mb-5">
                  <Lock className="w-5 h-5" style={{ color: colors.primary }} />
                  <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>
                    {loginMode === 'admin' ? 'SYSTEM ADMIN' : 'TEAM MEMBER'}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-white mb-1 font-mono">{loginMode === 'admin' ? 'Admin Access' : 'Team Login'}</h2>
                <p className="text-xs text-[#666] mb-4">{loginMode === 'admin' ? 'Authenticate to access the management console' : 'Sign in with your team credentials'}</p>

                {/* Login mode toggle */}
                <div className="flex rounded-lg border border-[#333] overflow-hidden mb-5">
                  <button
                    onClick={() => { setLoginMode('admin'); setLoginError(''); }}
                    className={`flex-1 py-2 text-xs font-mono font-bold transition-colors ${loginMode === 'admin' ? 'text-white' : 'text-[#555] hover:text-[#888]'}`}
                    style={loginMode === 'admin' ? { backgroundColor: colors.primary } : { backgroundColor: '#111' }}
                  >Admin</button>
                  <button
                    onClick={() => { setLoginMode('team'); setLoginError(''); }}
                    className={`flex-1 py-2 text-xs font-mono font-bold transition-colors ${loginMode === 'team' ? 'text-white' : 'text-[#555] hover:text-[#888]'}`}
                    style={loginMode === 'team' ? { backgroundColor: colors.primary } : { backgroundColor: '#111' }}
                  >Team Member</button>
                </div>

                {loginError && (
                  <div className="flex items-center gap-2 mb-4 p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {loginError}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Username</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#555]" />
                      <input
                        type="text"
                        value={loginUsername}
                        onChange={e => setLoginUsername(e.target.value)}
                        className={`${inputCls} pl-9`}
                        placeholder="admin"
                        autoFocus
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#555]" />
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                        className={`${inputCls} pl-9`}
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleLogin}
                    disabled={loginLoading || !loginUsername || !loginPassword}
                    className="w-full py-2.5 rounded-lg text-sm font-medium text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed mt-2"
                    style={{ backgroundColor: colors.primary }}
                  >
                    {loginLoading ? 'Authenticating...' : 'Login'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-5">
                  <Shield className="w-5 h-5" style={{ color: colors.primary }} />
                  <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>
                    2FA VERIFICATION
                  </span>
                </div>

                <h2 className="text-lg font-bold text-white mb-1 font-mono">2FA Verification</h2>
                <p className="text-xs text-[#666] mb-5">Enter your 6-digit authentication code</p>

                {twoFAError && (
                  <div className="flex items-center gap-2 mb-4 p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {twoFAError}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Authentication Code</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#555]" />
                      <input
                        type="text"
                        value={twoFACode}
                        onChange={e => setTwoFACode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className={`${inputCls} pl-9 text-center text-lg tracking-[0.3em] font-mono`}
                        placeholder="000000"
                        maxLength={6}
                        autoFocus
                      />
                    </div>
                  </div>
                  <button
                    onClick={handle2FAVerify}
                    disabled={loginLoading || twoFACode.length !== 6}
                    className="w-full py-2.5 rounded-lg text-sm font-medium text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed mt-2"
                    style={{ backgroundColor: colors.primary }}
                  >
                    {loginLoading ? 'Verifying...' : 'Verify'}
                  </button>
                  <button
                    onClick={() => { setRequires2FA(false); setTempToken(null); setTwoFACode(''); setTwoFAError(''); }}
                    className="w-full py-2 text-xs text-[#666] hover:text-[#aaa] transition-colors"
                  >
                    ← Back to password login
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─── RENDER SETTINGS ───────────────────────────────────────────────────
  const renderSettings = () => {
    const fields: { key: string; label: string; type: 'input' | 'textarea' }[] = [
      { key: 'profileImageUrl', label: 'Profile Image URL', type: 'input' },
      { key: 'telegramUrl', label: 'Telegram URL', type: 'input' },
      { key: 'linkedinUrl', label: 'LinkedIn URL', type: 'input' },
      { key: 'githubUrl', label: 'GitHub URL', type: 'input' },
      { key: 'badges', label: 'Badges', type: 'input' },
      { key: 'aboutSkills', label: 'Skills', type: 'textarea' },
      { key: 'aboutTools', label: 'Tools', type: 'textarea' },
    ];

    return (
      <div>
        <h3 className="text-base font-bold text-white font-mono mb-4">Site Settings</h3>

        {settingsLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-20 rounded-xl border border-[#2a2a2a] animate-pulse" style={{ background: '#111' }} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#333] p-5 space-y-5" style={{ background: '#111' }}>
            {fields.map(field => (
              <div key={field.key}>
                <label className="block text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1.5">
                  {field.label}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    value={siteSettings[field.key] ?? ''}
                    onChange={e => setSiteSettings(prev => ({ ...prev, [field.key]: e.target.value }))}
                    className={inputCls}
                    rows={3}
                    placeholder={`Enter ${field.label.toLowerCase()} (comma-separated)`}
                  />
                ) : (
                  <input
                    type="text"
                    value={siteSettings[field.key] ?? ''}
                    onChange={e => setSiteSettings(prev => ({ ...prev, [field.key]: e.target.value }))}
                    className={inputCls}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                  />
                )}
              </div>
            ))}

            {/* Success message */}
            {settingsSaved && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-sm text-emerald-400 font-mono">Settings saved successfully</span>
              </div>
            )}

            <button
              onClick={saveSettings}
              disabled={settingsSaving}
              className={`${btnPrimary} text-xs`}
              style={{ backgroundColor: colors.primary }}
            >
              {settingsSaving ? (
                <>
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" /> Save Settings
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  };

  // ─── TAB CONFIG ────────────────────────────────────────────────────────────
  // ─── Filtered tabs based on role ──────────────────────────────────────
  const allTabs: { id: AdminTab; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'courses', label: 'Courses', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'structure', label: 'Structure', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'content', label: 'Content', icon: <FileEdit className="w-4 h-4" /> },
    { id: 'writeups', label: 'Writeups', icon: <FileText className="w-4 h-4" />, adminOnly: true },
    { id: 'certifications', label: 'Certs', icon: <Award className="w-4 h-4" />, adminOnly: true },
    { id: 'projects', label: 'Projects', icon: <Layers className="w-4 h-4" />, adminOnly: true },
    { id: 'team', label: 'Team', icon: <Users className="w-4 h-4" />, adminOnly: true },
    { id: 'security', label: 'Security', icon: <Shield className="w-4 h-4" />, adminOnly: true },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon className="w-4 h-4" />, adminOnly: true },
  ];
  const tabs = allTabs.filter(tab => {
    if (!authMeta?.isAdmin && tab.adminOnly) return false;
    // content_editor only sees: dashboard, courses (read), content
    if (authMeta?.role === 'content_editor' && (tab.id === 'structure')) return false;
    return true;
  });

  // ─── RENDER DASHBOARD ────────────────────────────────────────────────────
  const renderDashboard = () => (
    <div>
      <h3 className="text-base font-bold text-white font-mono mb-4">Overview</h3>

      {/* Visitor Counter */}
      <div className="rounded-xl p-4 border border-[#2a2a2a] mb-6" style={{ background: '#111' }}>
        <div className="flex items-center gap-2 mb-2">
          <Eye className="w-4 h-4 text-[#888]" />
          <span className="text-[10px] font-mono text-[#666] uppercase tracking-wider">Total Visitors</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold font-mono text-white">
            {visitorCount !== null ? visitorCount.toLocaleString() : '—'}
          </span>
        </div>
        <p className="text-[10px] text-[#555] font-mono mt-1">Note: Viewing this increments the counter</p>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-24 rounded-xl border border-[#2a2a2a] animate-pulse" style={{ background: '#161616' }} />
          ))}
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Courses', value: stats.courses, icon: BookMarked, color: colors.primary },
              { label: 'Modules', value: stats.modules, icon: Layers, color: '#00d4ff' },
              { label: 'Lessons', value: stats.lessons, icon: FileText, color: '#10B981' },
              { label: 'Content Blocks', value: stats.content, icon: Terminal, color: '#f59e0b' },
            ].map(item => (
              <div key={item.label} className="rounded-xl p-4 border border-[#2a2a2a]" style={{ background: '#161616' }}>
                <div className="flex items-center gap-2 mb-2">
                  <item.icon className="w-4 h-4" style={{ color: item.color }} />
                  <span className="text-[10px] font-mono text-[#666] uppercase tracking-wider">{item.label}</span>
                </div>
                <span className="text-2xl font-bold font-mono text-white">{item.value}</span>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <h3 className="text-base font-bold text-white font-mono mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <button
              onClick={() => { setActiveTab('courses'); setTimeout(() => openCourseModal(), 100); }}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-[#2a2a2a] hover:border-[#444] transition-colors"
              style={{ background: '#161616' }}
            >
              <Plus className="w-5 h-5" style={{ color: colors.primary }} />
              <span className="text-xs text-[#888]">New Course</span>
            </button>
            <button
              onClick={() => setActiveTab('structure')}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-[#2a2a2a] hover:border-[#444] transition-colors"
              style={{ background: '#161616' }}
            >
              <FolderTree className="w-5 h-5 text-cyan-400" />
              <span className="text-xs text-[#888]">Manage Structure</span>
            </button>
            <button
              onClick={() => setActiveTab('content')}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-[#2a2a2a] hover:border-[#444] transition-colors"
              style={{ background: '#161616' }}
            >
              <FileEdit className="w-5 h-5 text-emerald-400" />
              <span className="text-xs text-[#888]">Edit Content</span>
            </button>
            <button
              onClick={() => setActiveTab('courses')}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-[#2a2a2a] hover:border-[#444] transition-colors"
              style={{ background: '#161616' }}
            >
              <BookOpen className="w-5 h-5 text-amber-400" />
              <span className="text-xs text-[#888]">View Courses</span>
            </button>
          </div>

          {/* Recent courses */}
          <h3 className="text-base font-bold text-white font-mono mb-3">Courses</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {coursesLoading ? (
              <div className="space-y-2">
                {[1,2,3].map(i => (
                  <div key={i} className="h-12 rounded-lg border border-[#2a2a2a] animate-pulse" style={{ background: '#161616' }} />
                ))}
              </div>
            ) : courses.length === 0 ? (
              <p className="text-xs text-[#555] font-mono">No courses yet</p>
            ) : (
              courses.slice(0, 5).map(course => (
                <div key={course.id} className="flex items-center justify-between p-3 rounded-lg border border-[#2a2a2a]" style={{ background: '#161616' }}>
                  <div className="flex items-center gap-2 min-w-0">
                    <BookMarked className="w-4 h-4 flex-shrink-0" style={{ color: colors.primary }} />
                    <span className="text-sm text-white truncate">{course.title}</span>
                  </div>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold flex-shrink-0 ${
                    course.price === 'FREE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {course.price}
                  </span>
                </div>
              ))
            )}
          </div>
        </>
      ) : null}
    </div>
  );

  // ─── RENDER COURSES TAB ───────────────────────────────────────────────────
  const renderCourses = () => (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-white font-mono">Courses ({courses.length})</h3>
        {canDo('courses:create') && (
        <button
          onClick={() => openCourseModal()}
          className={`${btnPrimary} text-xs`}
          style={{ backgroundColor: colors.primary }}
        >
          <Plus className="w-3.5 h-3.5" /> Add Course
        </button>
        )}
      </div>

      {coursesLoading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => (
            <div key={i} className="h-16 rounded-xl border border-[#2a2a2a] animate-pulse" style={{ background: '#161616' }} />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-[#2a2a2a]" style={{ background: '#161616' }}>
          <BookOpen className="w-8 h-8 text-[#333] mx-auto mb-3" />
          <p className="text-sm text-[#555]">No courses yet. Create your first course.</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto">
          {courses.map(course => (
            <div key={course.id} className="rounded-xl p-4 border border-[#2a2a2a]" style={{ background: '#161616', opacity: course.published ? 1 : 0.5 }}>
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold ${
                      course.price === 'FREE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {course.price}
                    </span>
                    {course.company && <span className="text-[10px] text-[#555] font-mono">{course.company}</span>}
                  </div>
                  <h4 className="text-sm font-semibold text-white truncate">{course.title}</h4>
                  <p className="text-xs text-[#888] line-clamp-1 mt-0.5">{course.description}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                  {canDo('courses:publish') && (
                  <button onClick={() => toggleVisibility('course', course.id, course.published)} className={btnGhost} title={course.published ? 'Unpublish' : 'Publish'}>
                    {course.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-red-400" />}
                  </button>
                  )}
                  {canDo('courses:edit') && (
                  <button
                    onClick={() => openCourseModal(course)}
                    className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888] hover:text-white transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  )}
                  {canDo('courses:delete') && (deleteConfirm === course.id ? (
                    <div className="flex items-center gap-1">
                      <button onClick={() => deleteCourse(course.id)} className="w-7 h-7 flex items-center justify-center rounded-md bg-red-500/20 text-red-400">
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleteConfirm(null)} className="w-7 h-7 flex items-center justify-center rounded-md bg-[#222] text-[#888]">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(course.id)}
                      className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-red-500/10 text-[#888] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[#666] pt-2 border-t border-[#222]">
                {course.presenter && <span>{course.presenter}</span>}
                {course.rating && <span>★ {course.rating}</span>}
                {course.students && <span>{course.students} students</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Course Modal */}
      {courseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setCourseModalOpen(false)} />
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[#2a2a2a] p-5" style={{ background: '#161616' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white font-mono">{editingCourse ? 'Edit Course' : 'New Course'}</h3>
              <button onClick={() => setCourseModalOpen(false)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Title *</label>
                <input className={inputCls} value={courseForm.title} onChange={e => setCourseForm(p => ({ ...p, title: e.target.value }))} />
              </div>
              <div>
                <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Title (Arabic)</label>
                <input className={inputCls} value={courseForm.titleAr} onChange={e => setCourseForm(p => ({ ...p, titleAr: e.target.value }))} dir="rtl" />
              </div>
              <div>
                <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Description *</label>
                <textarea className={`${inputCls} min-h-[80px]`} value={courseForm.description} onChange={e => setCourseForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div>
                <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Description (Arabic)</label>
                <textarea className={`${inputCls} min-h-[60px]`} value={courseForm.descriptionAr} onChange={e => setCourseForm(p => ({ ...p, descriptionAr: e.target.value }))} dir="rtl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Price</label>
                  <select className={inputCls} value={courseForm.price} onChange={e => setCourseForm(p => ({ ...p, price: e.target.value }))}>
                    <option value="FREE">FREE</option>
                    <option value="PAID">PAID</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Rating</label>
                  <input type="number" step="0.1" min="0" max="5" className={inputCls} value={courseForm.rating} onChange={e => setCourseForm(p => ({ ...p, rating: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Presenter</label>
                  <input className={inputCls} value={courseForm.presenter} onChange={e => setCourseForm(p => ({ ...p, presenter: e.target.value }))} />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Company</label>
                  <input className={inputCls} value={courseForm.company} onChange={e => setCourseForm(p => ({ ...p, company: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Students</label>
                  <input type="number" className={inputCls} value={courseForm.students} onChange={e => setCourseForm(p => ({ ...p, students: e.target.value }))} />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Cert Name</label>
                  <input className={inputCls} value={courseForm.certName} onChange={e => setCourseForm(p => ({ ...p, certName: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Image URL</label>
                <input className={inputCls} value={courseForm.imageUrl} onChange={e => setCourseForm(p => ({ ...p, imageUrl: e.target.value }))} />
              </div>
              <div>
                <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Tags (comma separated)</label>
                <input className={inputCls} value={courseForm.tags} onChange={e => setCourseForm(p => ({ ...p, tags: e.target.value }))} />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-[#222]">
              <button onClick={() => setCourseModalOpen(false)} className={btnGhost}>
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
              <button
                onClick={saveCourse}
                disabled={courseSaving}
                className={`${btnPrimary} text-xs`}
                style={{ backgroundColor: colors.primary }}
              >
                <Save className="w-3.5 h-3.5" /> {courseSaving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ─── RENDER STRUCTURE TAB ────────────────────────────────────────────────
  const renderStructure = () => {
    // If no course selected, show course picker
    if (!structureCourseId) {
      return (
        <div>
          <h3 className="text-base font-bold text-white font-mono mb-4">Course Structure</h3>
          <p className="text-xs text-[#666] mb-4">Select a course to manage its modules and lessons</p>
          <div className="space-y-2 max-h-[calc(100vh-360px)] overflow-y-auto">
            {coursesLoading ? (
              <div className="space-y-2">
                {[1,2,3].map(i => (
                  <div key={i} className="h-12 rounded-lg border border-[#2a2a2a] animate-pulse" style={{ background: '#161616' }} />
                ))}
              </div>
            ) : courses.length === 0 ? (
              <p className="text-xs text-[#555] font-mono">No courses available. Create a course first.</p>
            ) : (
              courses.map(course => (
                <button
                  key={course.id}
                  onClick={() => fetchStructureCourse(course.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-[#2a2a2a] hover:border-[#444] transition-colors text-left"
                  style={{ background: '#161616' }}
                >
                  <BookMarked className="w-4 h-4 flex-shrink-0" style={{ color: colors.primary }} />
                  <div className="min-w-0 flex-1">
                    <span className="text-sm text-white block truncate">{course.title}</span>
                    <span className="text-[10px] text-[#555] font-mono">{course.price}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#555] flex-shrink-0" />
                </button>
              ))
            )}
          </div>
        </div>
      );
    }

    // Course structure view
    const currentCourse = courses.find(c => c.id === structureCourseId);
    return (
      <div>
        <div className="flex items-center gap-2 mb-4">
          <button onClick={() => { setStructureCourseId(null); setStructureCourse(null); }} className={btnGhost}>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-white font-mono truncate">{currentCourse?.title || 'Course'}</h3>
            <p className="text-[10px] text-[#555] font-mono">Manage modules &amp; lessons</p>
          </div>
          {canDo('modules:create') && (
          <button
            onClick={() => {
              setModuleForm({ title: '', titleAr: '', description: '' });
              setModuleFormOpen('new');
            }}
            className={`${btnPrimary} text-xs`}
            style={{ backgroundColor: colors.primary }}
          >
            <Plus className="w-3.5 h-3.5" /> Module
          </button>
          )}
        </div>

        {/* New module form */}
        {moduleFormOpen === 'new' && (
          <div className="rounded-xl p-4 border mb-3" style={{ background: '#111', borderColor: '#333' }}>
            <h4 className="text-xs font-bold text-white font-mono mb-3">New Module</h4>
            <div className="space-y-2">
              <input className={inputCls} placeholder="Module title *" value={moduleForm.title} onChange={e => setModuleForm(p => ({ ...p, title: e.target.value }))} />
              <input className={inputCls} placeholder="Title (Arabic)" value={moduleForm.titleAr} onChange={e => setModuleForm(p => ({ ...p, titleAr: e.target.value }))} dir="rtl" />
              <input className={inputCls} placeholder="Description" value={moduleForm.description} onChange={e => setModuleForm(p => ({ ...p, description: e.target.value }))} />
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => setModuleFormOpen(null)} className={btnGhost}><X className="w-3.5 h-3.5" /> Cancel</button>
                <button onClick={() => saveModule(structureCourseId)} disabled={savingModule} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>
                  <Save className="w-3.5 h-3.5" /> {savingModule ? 'Saving...' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modules tree */}
        {structureLoading ? (
          <div className="space-y-2">
            {[1,2,3].map(i => (
              <div key={i} className="h-16 rounded-lg border border-[#2a2a2a] animate-pulse" style={{ background: '#161616' }} />
            ))}
          </div>
        ) : !structureCourse || structureCourse.length === 0 ? (
          <div className="text-center py-8 rounded-xl border border-[#2a2a2a]" style={{ background: '#161616' }}>
            <Layers className="w-8 h-8 text-[#333] mx-auto mb-3" />
            <p className="text-sm text-[#555]">No modules yet</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[calc(100vh-380px)] overflow-y-auto">
            {structureCourse.map(mod => {
              const isExpanded = expandedModules.has(mod.id);
              return (
                <div key={mod.id} className="rounded-xl border border-[#2a2a2a]" style={{ background: '#161616' }}>
                  {/* Module header */}
                  <div className="flex items-center gap-2 p-3">
                    <button onClick={() => toggleModule(mod.id)} className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#222] text-[#888] transition-colors">
                      {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                    </button>
                    <Layers className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    <span className="text-sm text-white flex-1 truncate" style={{ opacity: mod.published ? 1 : 0.5 }}>{mod.title}</span>
                    <span className="text-[10px] text-[#555] font-mono">{mod.lessons.length} lessons</span>
                    {canDo('courses:publish') && (
                    <button onClick={() => toggleVisibility('module', mod.id, mod.published)} className={btnGhost} title={mod.published ? 'Unpublish module' : 'Publish module'}>
                      {mod.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-red-400" />}
                    </button>
                    )}
                    {canDo('modules:edit') && (
                    <button
                      onClick={() => {
                        setModuleForm({ title: mod.title, titleAr: mod.titleAr || '', description: mod.description || '' });
                        setModuleFormOpen(mod.id);
                      }}
                      className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888] hover:text-white transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    )}
                    {canDo('modules:delete') && (structDeleteConfirm?.type === 'module' && structDeleteConfirm.id === mod.id ? (
                      <div className="flex items-center gap-1">
                        <button onClick={() => deleteModule(structureCourseId, mod.id)} className="w-7 h-7 flex items-center justify-center rounded-md bg-red-500/20 text-red-400">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setStructDeleteConfirm(null)} className="w-7 h-7 flex items-center justify-center rounded-md bg-[#222] text-[#888]">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setStructDeleteConfirm({ type: 'module', id: mod.id })}
                        className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-red-500/10 text-[#888] hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>

                  {/* Edit module form */}
                  {moduleFormOpen === mod.id && (
                    <div className="px-3 pb-3 pt-0">
                      <div className="rounded-lg p-3 border" style={{ background: '#111', borderColor: '#333' }}>
                        <div className="space-y-2">
                          <input className={inputCls} value={moduleForm.title} onChange={e => setModuleForm(p => ({ ...p, title: e.target.value }))} />
                          <input className={inputCls} value={moduleForm.titleAr} onChange={e => setModuleForm(p => ({ ...p, titleAr: e.target.value }))} placeholder="Arabic title" dir="rtl" />
                          <input className={inputCls} value={moduleForm.description} onChange={e => setModuleForm(p => ({ ...p, description: e.target.value }))} placeholder="Description" />
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => setModuleFormOpen(null)} className={btnGhost}><X className="w-3.5 h-3.5" /> Cancel</button>
                            <button onClick={() => saveModule(structureCourseId, mod.id)} disabled={savingModule} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>
                              <Save className="w-3.5 h-3.5" /> {savingModule ? 'Saving...' : 'Save'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Lessons */}
                  {isExpanded && (
                    <div className="pl-10 pr-3 pb-3 space-y-1.5">
                      {mod.lessons.length === 0 ? (
                        <p className="text-xs text-[#555] font-mono py-2">No lessons</p>
                      ) : (
                        mod.lessons.map(lesson => (
                          <div key={lesson.id} className="flex items-center gap-2 p-2.5 rounded-lg border border-[#222]" style={{ background: '#111', opacity: lesson.published ? 1 : 0.5 }}>
                            <FileText className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                            <span className="text-xs text-white flex-1 truncate">{lesson.title}</span>
                            {lesson.duration && <span className="text-[10px] text-[#555] font-mono">{lesson.duration}</span>}
                            {canDo('courses:publish') && (
                            <button onClick={() => toggleVisibility('lesson', lesson.id, lesson.published)} className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#222] text-[#888] hover:text-white transition-colors" title={lesson.published ? 'Unpublish lesson' : 'Publish lesson'}>
                              {lesson.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-red-400" />}
                            </button>
                            )}
                            {canDo('lessons:edit') && (
                            <button
                              onClick={() => {
                                setLessonForm({ title: lesson.title, titleAr: lesson.titleAr || '', description: lesson.description || '', duration: lesson.duration || '' });
                                setLessonFormOpen(lesson.id);
                              }}
                              className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#222] text-[#888] hover:text-white transition-colors"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            )}
                            {canDo('lessons:delete') && (structDeleteConfirm?.type === 'lesson' && structDeleteConfirm.id === lesson.id ? (
                              <div className="flex items-center gap-1">
                                <button onClick={() => deleteLesson(mod.id, lesson.id)} className="w-6 h-6 flex items-center justify-center rounded bg-red-500/20 text-red-400">
                                  <Check className="w-3 h-3" />
                                </button>
                                <button onClick={() => setStructDeleteConfirm(null)} className="w-6 h-6 flex items-center justify-center rounded bg-[#222] text-[#888]">
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setStructDeleteConfirm({ type: 'lesson', id: lesson.id })}
                                className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-500/10 text-[#888] hover:text-red-400 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            ))}
                          </div>
                        ))
                      )}

                      {/* Edit lesson form */}
                      {lessonFormOpen && (
                        <div className="rounded-lg p-3 border" style={{ background: '#111', borderColor: '#333' }}>
                          <h4 className="text-xs font-bold text-white font-mono mb-2">
                            {lessonFormOpen === 'new' ? 'New Lesson' : 'Edit Lesson'}
                          </h4>
                          <div className="space-y-2">
                            <input className={inputCls} placeholder="Lesson title *" value={lessonForm.title} onChange={e => setLessonForm(p => ({ ...p, title: e.target.value }))} />
                            <input className={inputCls} placeholder="Arabic title" value={lessonForm.titleAr} onChange={e => setLessonForm(p => ({ ...p, titleAr: e.target.value }))} dir="rtl" />
                            <input className={inputCls} placeholder="Description" value={lessonForm.description} onChange={e => setLessonForm(p => ({ ...p, description: e.target.value }))} />
                            <input className={inputCls} placeholder="Duration (e.g. 15min)" value={lessonForm.duration} onChange={e => setLessonForm(p => ({ ...p, duration: e.target.value }))} />
                            <div className="flex items-center justify-end gap-2">
                              <button onClick={() => setLessonFormOpen(null)} className={btnGhost}><X className="w-3.5 h-3.5" /> Cancel</button>
                              <button onClick={() => saveLesson(mod.id, lessonFormOpen !== 'new' ? lessonFormOpen : undefined)} disabled={savingLesson} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>
                                <Save className="w-3.5 h-3.5" /> {savingLesson ? 'Saving...' : 'Save'}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Add lesson button */}
                      {lessonFormOpen !== 'new' && (
                        <div className="flex gap-2">
                          {canDo('lessons:create') && (
                          <button
                            onClick={() => {
                              setLessonForm({ title: '', titleAr: '', description: '', duration: '' });
                              setLessonFormOpen('new');
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 p-2 rounded-lg border border-dashed border-[#333] hover:border-[#555] text-[#666] hover:text-[#aaa] text-xs transition-colors"
                          >
                            <Plus className="w-3 h-3" /> Add Lesson
                          </button>
                          )}
                          {canDo('lessons:import') && (
                          <button
                            onClick={() => { setImportModuleId(mod.id); setImportModalOpen(true); }}
                            className={btnGhost}
                          >
                            <Upload className="w-3.5 h-3.5" /> Import
                          </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // ─── RENDER CONTENT EDITOR TAB ───────────────────────────────────────────
  const renderContentEditor = () => (
    <div>
      <h3 className="text-base font-bold text-white font-mono mb-4">Content Editor</h3>

      {/* Breadcrumb selector */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <select
          className={inputCls}
          style={{ maxWidth: '200px' }}
          value={contentCourseId || ''}
          onChange={e => {
            const val = e.target.value;
            setContentCourseId(val || null);
            if (val) fetchContentModules(val);
          }}
        >
          <option value="">Select Course</option>
          {contentCourses.map(c => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>

        {contentCourseId && (
          <>
            <ChevronRight className="w-4 h-4 text-[#555]" />
            <select
              className={inputCls}
              style={{ maxWidth: '200px' }}
              value={contentModuleId || ''}
              onChange={e => {
                const val = e.target.value;
                setContentModuleId(val || null);
                if (val) fetchContentLessons(val);
              }}
            >
              <option value="">Select Module</option>
              {contentModules.map(m => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </>
        )}

        {contentModuleId && (
          <>
            <ChevronRight className="w-4 h-4 text-[#555]" />
            <select
              className={inputCls}
              style={{ maxWidth: '200px' }}
              value={contentLessonId || ''}
              onChange={e => {
                const val = e.target.value;
                if (val) fetchLessonContent(val);
              }}
            >
              <option value="">Select Lesson</option>
              {contentLessons.map(l => (
                <option key={l.id} value={l.id}>{l.title}</option>
              ))}
            </select>
          </>
        )}
      </div>

      {/* Content blocks */}
      {!contentLessonId ? (
        <div className="text-center py-12 rounded-xl border border-[#2a2a2a]" style={{ background: '#161616' }}>
          <FileEdit className="w-8 h-8 text-[#333] mx-auto mb-3" />
          <p className="text-sm text-[#555]">Select a course, module, and lesson to edit content</p>
        </div>
      ) : contentLoading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => (
            <div key={i} className="h-24 rounded-xl border border-[#2a2a2a] animate-pulse" style={{ background: '#161616' }} />
          ))}
        </div>
      ) : (
        <>
          {/* Add block toolbar */}
          <div className="flex flex-wrap items-center gap-1.5 mb-4 p-2.5 rounded-xl border border-[#2a2a2a]" style={{ background: '#161616' }}>
            <span className="text-[10px] font-mono text-[#555] uppercase tracking-wider mr-1">Add:</span>
            {BLOCK_TYPES.map(bt => (
              <button
                key={bt.type}
                onClick={() => addBlock(bt.type)}
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs text-[#888] hover:text-white hover:bg-[#222] border border-transparent hover:border-[#333] transition-colors"
                title={bt.label}
              >
                <bt.icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{bt.label}</span>
              </button>
            ))}
          </div>

          {/* Blocks list */}
          <div className="space-y-2 mb-4 max-h-[calc(100vh-420px)] overflow-y-auto">
            {contentBlocks.length === 0 ? (
              <div className="text-center py-8 rounded-xl border border-dashed border-[#333]" style={{ background: '#111' }}>
                <p className="text-xs text-[#555]">No content blocks. Use the toolbar above to add blocks.</p>
              </div>
            ) : (
              contentBlocks.map((block, index) => (
                <div key={index} className="rounded-xl p-4 border" style={{ background: '#111', borderColor: '#333' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex flex-col gap-0.5">
                      <button
                        onClick={() => moveBlock(index, 'up')}
                        disabled={index === 0}
                        className="w-6 h-5 flex items-center justify-center rounded hover:bg-[#222] text-[#666] disabled:opacity-30 transition-colors"
                      >
                        <ChevronUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => moveBlock(index, 'down')}
                        disabled={index === contentBlocks.length - 1}
                        className="w-6 h-5 flex items-center justify-center rounded hover:bg-[#222] text-[#666] disabled:opacity-30 transition-colors"
                      >
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </div>
                    <GripVertical className="w-4 h-4 text-[#444]" />
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>
                      {block.type}
                    </span>
                    <span className="text-[10px] text-[#555] font-mono">#{index + 1}</span>
                    <button
                      onClick={() => removeBlock(index)}
                      className="ml-auto w-7 h-7 flex items-center justify-center rounded-md hover:bg-red-500/10 text-[#666] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Block type specific editors */}
                  <div className="space-y-2">
                    {block.type === 'text' && (
                      <textarea
                        className={`${inputCls} min-h-[80px]`}
                        placeholder="Enter text content..."
                        value={block.content || ''}
                        onChange={e => updateBlock(index, { content: e.target.value })}
                      />
                    )}

                    {block.type === 'heading' && (
                      <div className="flex gap-2">
                        <select
                          className={`${inputCls} w-20`}
                          value={block.heading?.startsWith('# ') ? 'H2' : (block.content || 'H2')}
                          onChange={e => updateBlock(index, { content: e.target.value })}
                        >
                          {HEADING_LEVELS.map(h => (
                            <option key={h} value={h}>{h}</option>
                          ))}
                        </select>
                        <input
                          className={inputCls}
                          placeholder="Heading text..."
                          value={block.content || ''}
                          onChange={e => updateBlock(index, { content: e.target.value })}
                        />
                      </div>
                    )}

                    {block.type === 'code' && (
                      <>
                        <select
                          className={inputCls}
                          value={block.language || 'bash'}
                          onChange={e => updateBlock(index, { language: e.target.value })}
                        >
                          {CODE_LANGUAGES.map(lang => (
                            <option key={lang} value={lang}>{lang}</option>
                          ))}
                        </select>
                        <textarea
                          className={`${inputCls} min-h-[100px] font-mono text-xs`}
                          placeholder="Enter code..."
                          value={block.code || ''}
                          onChange={e => updateBlock(index, { code: e.target.value })}
                        />
                      </>
                    )}

                    {block.type === 'image' && (
                      <>
                        <input
                          className={inputCls}
                          placeholder="Image URL..."
                          value={block.imageUrl || ''}
                          onChange={e => updateBlock(index, { imageUrl: e.target.value })}
                        />
                        <input
                          className={inputCls}
                          placeholder="Alt text / caption..."
                          value={block.content || ''}
                          onChange={e => updateBlock(index, { content: e.target.value })}
                        />
                      </>
                    )}

                    {block.type === 'link' && (
                      <>
                        <input
                          className={inputCls}
                          placeholder="URL..."
                          value={block.linkUrl || ''}
                          onChange={e => updateBlock(index, { linkUrl: e.target.value })}
                        />
                        <input
                          className={inputCls}
                          placeholder="Link text..."
                          value={block.linkText || ''}
                          onChange={e => updateBlock(index, { linkText: e.target.value })}
                        />
                      </>
                    )}

                    {block.type === 'quote' && (
                      <textarea
                        className={`${inputCls} min-h-[60px] border-l-2`}
                        placeholder="Quote text..."
                        value={block.content || ''}
                        onChange={e => updateBlock(index, { content: e.target.value })}
                      />
                    )}

                    {block.type === 'info' && (
                      <textarea
                        className={`${inputCls} min-h-[60px]`}
                        placeholder="Info text..."
                        value={block.content || ''}
                        onChange={e => updateBlock(index, { content: e.target.value })}
                      />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Save button */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-[#2a2a2a] sticky bottom-0" style={{ background: '#161616' }}>
            <span className="text-xs text-[#555] font-mono">{contentBlocks.length} block(s)</span>
            <button
              onClick={saveContent}
              disabled={contentSaving}
              className={`${btnPrimary}`}
              style={{ backgroundColor: colors.primary }}
            >
              <Save className="w-3.5 h-3.5" /> {contentSaving ? 'Saving...' : 'Save Content'}
            </button>
          </div>
        </>
      )}
    </div>
  );

  // ─── RENDER WRITEUPS TAB ───────────────────────────────────────────
  const renderWriteups = () => (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-white font-mono">Writeups ({writeups.length})</h3>
        <button onClick={() => openWuModal()} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>
          <Plus className="w-3.5 h-3.5" /> Add Writeup
        </button>
      </div>

      {writeupsLoading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => (
            <div key={i} className="h-16 rounded-xl border border-[#2a2a2a] animate-pulse" style={{ background: '#161616' }} />
          ))}
        </div>
      ) : writeups.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-[#2a2a2a]" style={{ background: '#161616' }}>
          <FileText className="w-8 h-8 text-[#333] mx-auto mb-3" />
          <p className="text-sm text-[#555]">No writeups yet</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto">
          {writeups.map(wu => (
            <div key={wu.id} className="rounded-xl p-4 border border-[#2a2a2a]" style={{ background: '#161616' }}>
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold bg-amber-500/10 text-amber-400">{wu.type}</span>
                    {wu.category && <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>{wu.category}</span>}
                    {wu.featured && <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold bg-emerald-500/10 text-emerald-400">Featured</span>}
                  </div>
                  <h4 className="text-sm font-semibold text-white truncate">{wu.title}</h4>
                  <p className="text-xs text-[#888] line-clamp-1 mt-0.5">{wu.description}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                  <button onClick={() => openWuModal(wu)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888] hover:text-white transition-colors">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {deleteConfirm === wu.id ? (
                    <div className="flex items-center gap-1">
                      <button onClick={() => deleteWu(wu.id)} className="w-7 h-7 flex items-center justify-center rounded-md bg-red-500/20 text-red-400"><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setDeleteConfirm(null)} className="w-7 h-7 flex items-center justify-center rounded-md bg-[#222] text-[#888]"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <button onClick={() => setDeleteConfirm(wu.id)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-red-500/10 text-[#888] hover:text-red-400 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              {wu.date && <div className="text-[10px] text-[#555] font-mono pt-2 border-t border-[#222]">{wu.date}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Writeup Modal */}
      {wuModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setWuModalOpen(false)} />
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[#2a2a2a] p-5" style={{ background: '#161616' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white font-mono">{editingWu ? 'Edit Writeup' : 'New Writeup'}</h3>
              <button onClick={() => setWuModalOpen(false)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888]"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Title *</label><input className={inputCls} value={wuForm.title} onChange={e => setWuForm(p => ({ ...p, title: e.target.value }))} /></div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Title (Arabic)</label><input className={inputCls} value={wuForm.titleAr} onChange={e => setWuForm(p => ({ ...p, titleAr: e.target.value }))} dir="rtl" /></div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Description *</label><textarea className={`${inputCls} min-h-[80px]`} value={wuForm.description} onChange={e => setWuForm(p => ({ ...p, description: e.target.value }))} /></div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Description (Arabic)</label><textarea className={`${inputCls} min-h-[60px]`} value={wuForm.descriptionAr} onChange={e => setWuForm(p => ({ ...p, descriptionAr: e.target.value }))} dir="rtl" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Type</label><select className={inputCls} value={wuForm.type} onChange={e => setWuForm(p => ({ ...p, type: e.target.value }))}><option value="ARTICLE">Article</option><option value="VIDEO">Video</option><option value="TUTORIAL">Tutorial</option></select></div>
                <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Date</label><input type="date" className={inputCls} value={wuForm.date} onChange={e => setWuForm(p => ({ ...p, date: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Category</label><select className={inputCls} value={wuForm.category} onChange={e => setWuForm(p => ({ ...p, category: e.target.value }))}><option value="OFFENSIVE">Offensive</option><option value="DEFENSIVE">Defensive</option><option value="WEB">Web</option><option value="MOBILE">Mobile</option><option value="FORENSICS">Forensics</option><option value="OSINT">OSINT</option><option value="MISC">Misc</option></select></div>
                <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Tags</label><input className={inputCls} value={wuForm.tags} onChange={e => setWuForm(p => ({ ...p, tags: e.target.value }))} placeholder="tag1, tag2" /></div>
              </div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Image URL</label><input className={inputCls} value={wuForm.imageUrl} onChange={e => setWuForm(p => ({ ...p, imageUrl: e.target.value }))} /></div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="wuFeatured" checked={wuForm.featured} onChange={e => setWuForm(p => ({ ...p, featured: e.target.checked }))} className="rounded" />
                <label htmlFor="wuFeatured" className="text-xs text-[#888]">Featured</label>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-[#222]">
              <button onClick={() => setWuModalOpen(false)} className={btnGhost}><X className="w-3.5 h-3.5" /> Cancel</button>
              <button onClick={saveWu} disabled={wuSaving} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}><Save className="w-3.5 h-3.5" /> {wuSaving ? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ─── RENDER CERTIFICATIONS TAB ────────────────────────────────────────
  const renderCertifications = () => (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-white font-mono">Certifications ({certs.length})</h3>
        <button onClick={() => openCertModal()} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>
          <Plus className="w-3.5 h-3.5" /> Add Cert
        </button>
      </div>

      {certsLoading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => (
            <div key={i} className="h-16 rounded-xl border border-[#2a2a2a] animate-pulse" style={{ background: '#161616' }} />
          ))}
        </div>
      ) : certs.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-[#2a2a2a]" style={{ background: '#161616' }}>
          <Award className="w-8 h-8 text-[#333] mx-auto mb-3" />
          <p className="text-sm text-[#555]">No certifications yet</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto">
          {certs.map(cert => (
            <div key={cert.id} className="rounded-xl p-4 border border-[#2a2a2a]" style={{ background: '#161616' }}>
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-semibold text-white truncate">{cert.title}</h4>
                  {cert.issuer && <p className="text-xs text-[#888] mt-0.5">{cert.issuer}</p>}
                  {cert.date && <p className="text-[10px] text-[#555] font-mono mt-0.5">{cert.date}</p>}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                  <button onClick={() => openCertModal(cert)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888] hover:text-white transition-colors">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {deleteConfirm === cert.id ? (
                    <div className="flex items-center gap-1">
                      <button onClick={() => deleteCert(cert.id)} className="w-7 h-7 flex items-center justify-center rounded-md bg-red-500/20 text-red-400"><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setDeleteConfirm(null)} className="w-7 h-7 flex items-center justify-center rounded-md bg-[#222] text-[#888]"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <button onClick={() => setDeleteConfirm(cert.id)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-red-500/10 text-[#888] hover:text-red-400 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cert Modal */}
      {certModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setCertModalOpen(false)} />
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[#2a2a2a] p-5" style={{ background: '#161616' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white font-mono">{editingCert ? 'Edit Certification' : 'New Certification'}</h3>
              <button onClick={() => setCertModalOpen(false)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888]"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Title *</label><input className={inputCls} value={certForm.title} onChange={e => setCertForm(p => ({ ...p, title: e.target.value }))} /></div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Title (Arabic)</label><input className={inputCls} value={certForm.titleAr} onChange={e => setCertForm(p => ({ ...p, titleAr: e.target.value }))} dir="rtl" /></div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Issuer</label><input className={inputCls} value={certForm.issuer} onChange={e => setCertForm(p => ({ ...p, issuer: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Date</label><input type="date" className={inputCls} value={certForm.date} onChange={e => setCertForm(p => ({ ...p, date: e.target.value }))} /></div>
                <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Image URL</label><input className={inputCls} value={certForm.imageUrl} onChange={e => setCertForm(p => ({ ...p, imageUrl: e.target.value }))} /></div>
              </div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Verify URL</label><input className={inputCls} value={certForm.verifyUrl} onChange={e => setCertForm(p => ({ ...p, verifyUrl: e.target.value }))} /></div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-[#222]">
              <button onClick={() => setCertModalOpen(false)} className={btnGhost}><X className="w-3.5 h-3.5" /> Cancel</button>
              <button onClick={saveCert} disabled={certSaving} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}><Save className="w-3.5 h-3.5" /> {certSaving ? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ─── RENDER PROJECTS TAB ──────────────────────────────────────────────
  const renderProjects = () => (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-white font-mono">Projects ({projects.length})</h3>
        <button onClick={() => openProjModal()} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>
          <Plus className="w-3.5 h-3.5" /> Add Project
        </button>
      </div>

      {projectsLoading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => (
            <div key={i} className="h-16 rounded-xl border border-[#2a2a2a] animate-pulse" style={{ background: '#161616' }} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-[#2a2a2a]" style={{ background: '#161616' }}>
          <Layers className="w-8 h-8 text-[#333] mx-auto mb-3" />
          <p className="text-sm text-[#555]">No projects yet</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto">
          {projects.map(proj => (
            <div key={proj.id} className="rounded-xl p-4 border border-[#2a2a2a]" style={{ background: '#161616' }}>
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-semibold text-white truncate">{proj.title}</h4>
                  <p className="text-xs text-[#888] line-clamp-1 mt-0.5">{proj.description}</p>
                  {proj.date && <p className="text-[10px] text-[#555] font-mono mt-1">{proj.date}</p>}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                  <button onClick={() => openProjModal(proj)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888] hover:text-white transition-colors">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {deleteConfirm === proj.id ? (
                    <div className="flex items-center gap-1">
                      <button onClick={() => deleteProj(proj.id)} className="w-7 h-7 flex items-center justify-center rounded-md bg-red-500/20 text-red-400"><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setDeleteConfirm(null)} className="w-7 h-7 flex items-center justify-center rounded-md bg-[#222] text-[#888]"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <button onClick={() => setDeleteConfirm(proj.id)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-red-500/10 text-[#888] hover:text-red-400 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Project Modal */}
      {projModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setProjModalOpen(false)} />
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[#2a2a2a] p-5" style={{ background: '#161616' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white font-mono">{editingProj ? 'Edit Project' : 'New Project'}</h3>
              <button onClick={() => setProjModalOpen(false)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888]"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Title *</label><input className={inputCls} value={projForm.title} onChange={e => setProjForm(p => ({ ...p, title: e.target.value }))} /></div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Title (Arabic)</label><input className={inputCls} value={projForm.titleAr} onChange={e => setProjForm(p => ({ ...p, titleAr: e.target.value }))} dir="rtl" /></div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Description *</label><textarea className={`${inputCls} min-h-[80px]`} value={projForm.description} onChange={e => setProjForm(p => ({ ...p, description: e.target.value }))} /></div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Description (Arabic)</label><textarea className={`${inputCls} min-h-[60px]`} value={projForm.descriptionAr} onChange={e => setProjForm(p => ({ ...p, descriptionAr: e.target.value }))} dir="rtl" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Link</label><input className={inputCls} value={projForm.link} onChange={e => setProjForm(p => ({ ...p, link: e.target.value }))} /></div>
                <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Date</label><input type="date" className={inputCls} value={projForm.date} onChange={e => setProjForm(p => ({ ...p, date: e.target.value }))} /></div>
              </div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Image URL</label><input className={inputCls} value={projForm.imageUrl} onChange={e => setProjForm(p => ({ ...p, imageUrl: e.target.value }))} /></div>
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Tags</label><input className={inputCls} value={projForm.tags} onChange={e => setProjForm(p => ({ ...p, tags: e.target.value }))} placeholder="tag1, tag2" /></div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-[#222]">
              <button onClick={() => setProjModalOpen(false)} className={btnGhost}><X className="w-3.5 h-3.5" /> Cancel</button>
              <button onClick={saveProj} disabled={projSaving} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}><Save className="w-3.5 h-3.5" /> {projSaving ? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ─── RENDER TEAM TAB ──────────────────────────────────────────────────
  const renderTeam = () => (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-white font-mono">Team ({subAdmins.length})</h3>
        <button onClick={() => openTeamModal()} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>
          <UserPlus className="w-3.5 h-3.5" /> Add Member
        </button>
      </div>

      {teamLoading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => (
            <div key={i} className="h-14 rounded-xl border border-[#2a2a2a] animate-pulse" style={{ background: '#161616' }} />
          ))}
        </div>
      ) : subAdmins.length === 0 ? (
        <div className="text-center py-12 rounded-xl border border-[#2a2a2a]" style={{ background: '#161616' }}>
          <Users className="w-8 h-8 text-[#333] mx-auto mb-3" />
          <p className="text-sm text-[#555]">No team members yet</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto">
          {subAdmins.map(t => (
            <div key={t.id} className="rounded-xl p-4 border border-[#2a2a2a]" style={{ background: '#161616' }}>
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-white truncate">{t.username}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>{t.role.replace('_', ' ')}</span>
                  </div>
                  {t.fullName && <p className="text-xs text-[#888]">{t.fullName}</p>}
                  {t.course && <p className="text-[10px] text-[#555] font-mono">Course: {t.course.title}</p>}
                  {/* Permission summary */}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {(t.resolvedPermissions || t.permissions || []).map(p => (
                      <span key={p} className="text-[9px] px-1.5 py-0.5 rounded font-mono bg-[#1a1a1a] text-[#666] border border-[#222]">{p.split(':')[1]}</span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                  <button onClick={() => openTeamModal(t)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888] hover:text-white transition-colors">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {deleteConfirm === t.id ? (
                    <div className="flex items-center gap-1">
                      <button onClick={() => deleteTeam(t.id)} className="w-7 h-7 flex items-center justify-center rounded-md bg-red-500/20 text-red-400"><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setDeleteConfirm(null)} className="w-7 h-7 flex items-center justify-center rounded-md bg-[#222] text-[#888]"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <button onClick={() => setDeleteConfirm(t.id)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-red-500/10 text-[#888] hover:text-red-400 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Team Modal */}
      {teamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setTeamModalOpen(false)} />
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[#2a2a2a] p-5" style={{ background: '#161616' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white font-mono">{editingTeam ? 'Edit Member' : 'New Member'}</h3>
              <button onClick={() => setTeamModalOpen(false)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888]"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Username *</label><input className={inputCls} value={teamForm.username} onChange={e => setTeamForm(p => ({ ...p, username: e.target.value }))} /></div>
              {!editingTeam && <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Password *</label><input type="password" className={inputCls} value={teamForm.password} onChange={e => setTeamForm(p => ({ ...p, password: e.target.value }))} /></div>}
              <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Full Name</label><input className={inputCls} value={teamForm.fullName} onChange={e => setTeamForm(p => ({ ...p, fullName: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Role</label>
                  <select className={inputCls} value={teamForm.role} onChange={e => {
                    const newRole = e.target.value;
                    const preset = newRole === 'content_editor'
                      ? ['content:view', 'content:edit']
                      : ['courses:create', 'courses:edit', 'courses:delete', 'courses:publish', 'modules:create', 'modules:edit', 'modules:delete', 'lessons:create', 'lessons:edit', 'lessons:delete', 'content:view', 'content:edit', 'structure:manage', 'lessons:import'];
                    setTeamForm(p => ({ ...p, role: newRole, permissions: preset }));
                  }}>
                    <option value="course_editor">Course Editor</option>
                    <option value="content_editor">Content Editor</option>
                  </select>
                </div>
                <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Assigned Course</label><select className={inputCls} value={teamForm.courseId} onChange={e => setTeamForm(p => ({ ...p, courseId: e.target.value }))}><option value="">None (All Courses)</option>{courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
              </div>

              {/* Permissions Section */}
              <div className="pt-3 border-t border-[#222]">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider">Permissions</label>
                  <span className="text-[10px] text-[#555] font-mono">{teamForm.permissions.length} active</span>
                </div>
                {PERMISSION_GROUPS.map(group => (
                  <div key={group.label} className="mb-2">
                    <p className="text-[10px] font-mono text-[#888] uppercase tracking-wider mb-1.5">{group.label}</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {group.permissions.map(perm => (
                        <label key={perm.key} className="flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-colors"
                          style={{ background: teamForm.permissions.includes(perm.key) ? `${colors.primary}10` : '#0d0d0d', border: `1px solid ${teamForm.permissions.includes(perm.key) ? `${colors.primary}30` : '#222'}` }}>
                          <input
                            type="checkbox"
                            checked={teamForm.permissions.includes(perm.key)}
                            onChange={e => {
                              if (e.target.checked) {
                                setTeamForm(p => ({ ...p, permissions: [...p.permissions, perm.key] }));
                              } else {
                                setTeamForm(p => ({ ...p, permissions: p.permissions.filter(x => x !== perm.key) }));
                              }
                            }}
                            className="sr-only"
                          />
                          <div className="w-3.5 h-3.5 rounded flex items-center justify-center flex-shrink-0 transition-colors"
                            style={{ background: teamForm.permissions.includes(perm.key) ? colors.primary : 'transparent', border: `1.5px solid ${teamForm.permissions.includes(perm.key) ? colors.primary : '#444'}` }}>
                            {teamForm.permissions.includes(perm.key) && <Check className="w-2.5 h-2.5 text-white" />}
                          </div>
                          <span className="text-[11px]" style={{ color: teamForm.permissions.includes(perm.key) ? '#ddd' : '#666' }}>{perm.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-[#222]">
              <button onClick={() => setTeamModalOpen(false)} className={btnGhost}><X className="w-3.5 h-3.5" /> Cancel</button>
              <button onClick={saveTeam} disabled={teamSaving} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}><Save className="w-3.5 h-3.5" /> {teamSaving ? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ─── RENDER SECURITY TAB ───────────────────────────────────────────────
  const renderSecurity = () => (
    <div>
      <h3 className="text-base font-bold text-white font-mono mb-4">Security</h3>

      {/* Password Change */}
      <div className="rounded-xl border border-[#333] p-5 mb-4" style={{ background: '#111' }}>
        <h4 className="text-sm font-bold text-white font-mono mb-4">Change Password</h4>
        <div className="space-y-3">
          <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Current Password</label><input type="password" className={inputCls} value={currentPwd} onChange={e => setCurrentPwd(e.target.value)} /></div>
          <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">New Password</label><input type="password" className={inputCls} value={newPwd} onChange={e => setNewPwd(e.target.value)} /></div>
          <div><label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Confirm Password</label><input type="password" className={inputCls} value={confirmPwd} onChange={e => setConfirmPwd(e.target.value)} /></div>
          <button onClick={handleChangePassword} disabled={pwdSaving} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>
            {pwdSaving ? 'Changing...' : 'Change Password'}
          </button>
        </div>
      </div>

      {/* 2FA Section */}
      <div className="rounded-xl border border-[#333] p-5" style={{ background: '#111' }}>
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4" style={{ color: colors.primary }} />
          <h4 className="text-sm font-bold text-white font-mono">Two-Factor Authentication</h4>
          {twoFAStatus && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold ${twoFAStatus.enabled ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
              {twoFAStatus.enabled ? 'ENABLED' : 'DISABLED'}
            </span>
          )}
        </div>

        {!twoFAStatus ? (
          <div className="animate-pulse h-12 rounded-lg" style={{ background: '#1a1a1a' }} />
        ) : twoFAStatus.enabled ? (
          <div className="space-y-3">
            {twoFAStatus.secret && (
              <div>
                <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Secret Key</label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 rounded-lg px-3 py-2 text-xs font-mono text-[#888] border border-[#333]" style={{ background: '#0a0a0a' }}>
                    {twoFAStatus.secret.slice(0, 4)}••••••••{twoFAStatus.secret.slice(-4)}
                  </code>
                </div>
              </div>
            )}
            <div>
              <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Enter Code to Disable</label>
              <div className="flex items-center gap-2">
                <input type="text" className={`${inputCls} flex-1 font-mono text-center tracking-[0.2em]`} value={twoFADisableCode} onChange={e => setTwoFADisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} placeholder="000000" />
                <button onClick={handleDisable2FA} disabled={twoFALoading || twoFADisableCode.length !== 6} className={`${btnPrimary} text-xs`} style={{ backgroundColor: '#EF233C' }}>
                  {twoFALoading ? 'Disabling...' : 'Disable 2FA'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {twoFASetupStep === 'idle' && (
              <button onClick={handleGenerate2FA} disabled={twoFALoading} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>
                <Shield className="w-3.5 h-3.5" /> Enable 2FA
              </button>
            )}
            {(twoFASetupStep === 'generated' || twoFASetupStep === 'verifying') && twoFASecret && (
              <>
                <div>
                  <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Secret Key</label>
                  <code className="block w-full rounded-lg px-3 py-2 text-xs font-mono text-white border border-[#333] break-all" style={{ background: '#0a0a0a' }}>
                    {twoFASecret}
                  </code>
                  <p className="text-[10px] text-[#555] mt-1">Add this secret to your authenticator app</p>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-[#666] uppercase tracking-wider mb-1 block">Verify Code</label>
                  <div className="flex items-center gap-2">
                    <input type="text" className={`${inputCls} flex-1 font-mono text-center tracking-[0.2em]`} value={twoFASetupCode} onChange={e => setTwoFASetupCode(e.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} placeholder="000000" />
                    <button onClick={handleVerify2FA} disabled={twoFALoading || twoFASetupCode.length !== 6} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>
                      {twoFALoading ? 'Verifying...' : 'Verify'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );

  // ─── MAIN RENDER ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0a0a' }}>
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[100] flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium animate-in slide-in-from-top-2 duration-200"
          style={{
            background: toast.type === 'success' ? '#161616' : '#1a0000',
            borderColor: toast.type === 'success' ? '#333' : '#333',
            color: toast.type === 'success' ? '#10B981' : '#EF233C',
          }}
        >
          {toast.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#222] px-4 sm:px-6 py-3" style={{ background: '#0a0a0a' }}>
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <button
            onClick={() => setActiveSection('home')}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#222] text-[#888] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>
            {authMeta?.isAdmin ? 'SYSTEM ADMIN' : `TEAM // ${authMeta?.role?.replace('_', ' ').toUpperCase()}`}
          </span>

          {authMeta && !authMeta.isAdmin && (
            <span className="text-[10px] font-mono text-[#666] hidden sm:block">
              {authMeta.fullName ? `${authMeta.fullName} · ` : ''}{authMeta.courseTitle || 'All Courses'}
            </span>
          )}

          {authMeta?.isAdmin && <BarChart3 className="w-4 h-4 text-[#555] hidden sm:block" />}

          <div className="flex-1" />

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-[#888] hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="sticky top-[49px] z-20 border-b border-[#222] px-4 sm:px-6" style={{ background: '#0a0a0a' }}>
        <div className="max-w-5xl mx-auto flex items-center gap-0 overflow-x-auto">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="relative flex items-center gap-1.5 px-3 py-3 text-xs font-medium whitespace-nowrap transition-colors"
                style={{
                  color: isActive ? colors.primary : '#666',
                }}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t" style={{ backgroundColor: colors.primary }} />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Content */}
      <main className="px-4 sm:px-6 py-5">
        <div className="max-w-5xl mx-auto">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'courses' && renderCourses()}
          {activeTab === 'structure' && renderStructure()}
          {activeTab === 'content' && renderContentEditor()}
          {activeTab === 'writeups' && renderWriteups()}
          {activeTab === 'certifications' && renderCertifications()}
          {activeTab === 'projects' && renderProjects()}
          {activeTab === 'team' && renderTeam()}
          {activeTab === 'security' && renderSecurity()}
          {activeTab === 'settings' && renderSettings()}
        </div>
      </main>

      {/* Import Lessons Modal */}
      {importModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="rounded-xl p-5 border border-[#333] w-full max-w-lg" style={{ background: '#161616' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white font-mono">Import Lessons</h3>
              <button onClick={() => setImportModalOpen(false)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#222] text-[#888]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#666] mb-3">Paste JSON array of lessons</p>
            <textarea
              value={importJson}
              onChange={e => setImportJson(e.target.value)}
              rows={10}
              className={inputCls}
              placeholder='[{"title":"Lesson 1","duration":"10 min"}]'
            />
            <div className="flex gap-2 mt-3 justify-end">
              <button onClick={() => setImportModalOpen(false)} className={btnGhost}>Cancel</button>
              <button onClick={handleImportLessons} disabled={importSaving} className={`${btnPrimary} text-xs`} style={{ backgroundColor: colors.primary }}>Import</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

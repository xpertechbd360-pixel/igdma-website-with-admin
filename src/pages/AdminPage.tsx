import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Command,
  Database,
  Download,
  FileText,
  Globe,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
  PanelTop,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { LeadStatus, useCms } from '../lib/cmsStore';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase';
import { AgentNavigationTarget } from '../lib/adminAgentExecutor';
import { AdminPosts } from '../components/admin/AdminPosts';
import { AdminServices } from '../components/admin/AdminServices';
import { AdminCaseStudies } from '../components/admin/AdminCaseStudies';
import { AdminLeads } from '../components/admin/AdminLeads';
import { AdminMedia } from '../components/admin/AdminMedia';
import { AdminAnalytics } from '../components/admin/AdminAnalytics';
import { AdminIntegrations } from '../components/admin/AdminIntegrations';
import { AdminActivityLog } from '../components/admin/AdminActivityLog';
import { AdminSettings } from '../components/admin/AdminSettings';
import { AdminTeam } from '../components/admin/AdminTeam';
import { AdminSeoAudit } from '../components/admin/AdminSeoAudit';
import { AdminPages } from '../components/admin/AdminPages';
import { AdminPopups } from '../components/admin/AdminPopups';
import { AdminAiDrawer } from '../components/admin/AdminAiDrawer';

type AdminTab =
  | 'dashboard'
  | 'analytics'
  | 'posts'
  | 'services'
  | 'caseStudies'
  | 'pages'
  | 'popups'
  | 'leads'
  | 'media'
  | 'seo'
  | 'integrations'
  | 'activity'
  | 'team'
  | 'settings';

const TAB_LABELS: Record<AdminTab, string> = {
  dashboard: 'Overview',
  analytics: 'Search & Traffic Analytics',
  posts: 'Posts',
  services: 'Services',
  caseStudies: 'Case Studies',
  pages: 'Pages',
  popups: 'Popup Studio',
  leads: 'CRM & Subscribers',
  media: 'Media Library',
  seo: 'SEO Suite',
  integrations: 'Tags & Chrome',
  activity: 'Audit Logs',
  team: 'Team & access',
  settings: 'Settings',
};

const PIPELINE_STAGES: { status: LeadStatus; color: string }[] = [
  { status: 'New', color: '#1A73E8' },
  { status: 'Contacted', color: '#F9AB00' },
  { status: 'Proposal', color: '#8430CE' },
  { status: 'Won', color: '#1E8E3E' },
  { status: 'Closed', color: '#9AA0A6' },
];

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

export function AdminPage({ onNavigate }: AdminPageProps) {
  const {
    posts,
    services,
    caseStudies,
    customPages,
    popups,
    subscribers,
    leads,
    media,
    pageEvents,
    activityLogs,
    settings,
    integrations,
    admins,
    storageError,
    clearStorageError,
    exportBackupJson,
    projectId,
    user,
    authReady,
    isAdmin,
    authError,
    adminDataLoading,
    firestoreSeeded,
    signInWithGoogle,
    signOutUser,
    refreshAdminData,
    seedDefaultsToFirestore,
  } = useCms();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createPostTrigger, setCreatePostTrigger] = useState(false);
  const [editPostId, setEditPostId] = useState<string | null>(null);
  const [createServiceTrigger, setCreateServiceTrigger] = useState(false);
  const [editServiceId, setEditServiceId] = useState<string | null>(null);
  const [createCaseStudyTrigger, setCreateCaseStudyTrigger] = useState(false);
  const [editCaseStudyId, setEditCaseStudyId] = useState<string | null>(null);
  const [createCustomPageTrigger, setCreateCustomPageTrigger] = useState(false);
  const [editCustomPageId, setEditCustomPageId] = useState<string | null>(null);
  const [createPopupTrigger, setCreatePopupTrigger] = useState(false);
  const [editPopupId, setEditPopupId] = useState<string | null>(null);
  const [openLeadId, setOpenLeadId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Google-style global search, Command Palette (Cmd/Ctrl+K), & popovers
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [commandIdx, setCommandIdx] = useState(0);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const commandInputRef = useRef<HTMLInputElement>(null);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
        setCommandQuery('');
        setCommandIdx(0);
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'j') {
        event.preventDefault();
        setAiDrawerOpen((prev) => !prev);
        return;
      }
      const target = event.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (event.key === '/' && !inInput && !commandOpen && !aiDrawerOpen) {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key === 'Escape') {
        setSearchFocused(false);
        setCreateMenuOpen(false);
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
        setCommandOpen(false);
        setAiDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen, aiDrawerOpen]);

  useEffect(() => {
    if (commandOpen) {
      window.setTimeout(() => commandInputRef.current?.focus(), 20);
    }
  }, [commandOpen]);

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const items: { id: string; kind: string; title: string; sub: string; onSelect: () => void }[] =
      [];

    posts.forEach((p) => {
      if (`${p.title} ${p.category} ${p.author} ${p.id}`.toLowerCase().includes(q)) {
        items.push({
          id: `p-${p.id}`,
          kind: 'Post',
          title: p.title,
          sub: `${p.category} · ${p.status}`,
          onSelect: () => {
            setEditPostId(p.id);
            setActiveTab('posts');
          },
        });
      }
    });

    services.forEach((s) => {
      if (`${s.title} ${s.categoryLabel} ${s.id}`.toLowerCase().includes(q)) {
        items.push({
          id: `s-${s.id}`,
          kind: 'Service',
          title: s.title,
          sub: `${s.categoryLabel} · ${s.enabled ? 'Active' : 'Hidden'}`,
          onSelect: () => {
            setEditServiceId(s.id);
            setActiveTab('services');
          },
        });
      }
    });

    caseStudies.forEach((c) => {
      if (`${c.client} ${c.industry} ${c.headline}`.toLowerCase().includes(q)) {
        items.push({
          id: `cs-${c.id}`,
          kind: 'Case Study',
          title: c.client,
          sub: `${c.metricPrimary} · ${c.industry}`,
          onSelect: () => {
            setEditCaseStudyId(c.id);
            setActiveTab('caseStudies');
          },
        });
      }
    });

    leads.forEach((l) => {
      if (`${l.name} ${l.email} ${l.website}`.toLowerCase().includes(q)) {
        items.push({
          id: `l-${l.id}`,
          kind: 'Lead',
          title: l.name,
          sub: `${l.email} · ${l.status}`,
          onSelect: () => {
            setOpenLeadId(l.id);
            setActiveTab('leads');
          },
        });
      }
    });

    customPages.forEach((cp) => {
      if (`${cp.title} ${cp.id} ${cp.headline}`.toLowerCase().includes(q)) {
        items.push({
          id: `cp-${cp.id}`,
          kind: 'Page',
          title: cp.title,
          sub: `/p/${cp.id} · ${cp.status}`,
          onSelect: () => {
            setEditCustomPageId(cp.id);
            setActiveTab('pages');
          },
        });
      }
    });

    popups.forEach((pop) => {
      if (`${pop.name} ${pop.headline}`.toLowerCase().includes(q)) {
        items.push({
          id: `pop-${pop.id}`,
          kind: 'Popup',
          title: pop.name,
          sub: `${pop.layout.replace('_', ' ')} · ${pop.enabled ? 'Active' : 'Paused'}`,
          onSelect: () => {
            setEditPopupId(pop.id);
            setActiveTab('popups');
          },
        });
      }
    });

    media.forEach((m) => {
      if (`${m.label} ${m.category}`.toLowerCase().includes(q)) {
        items.push({
          id: `m-${m.id}`,
          kind: 'Media',
          title: m.label,
          sub: m.category,
          onSelect: () => setActiveTab('media'),
        });
      }
    });

    return items.slice(0, 8);
  }, [globalQuery, posts, services, caseStudies, customPages, popups, leads, media]);

  const commandActions = useMemo(() => {
    const baseActions: { id: string; group: string; title: string; subtitle: string; run: () => void }[] = [
      {
        id: 'act-open-ai-agent',
        group: 'AI Copilot',
        title: 'Open AI Admin Copilot (⌘J)',
        subtitle: 'Create pages, edit posts, update SEO or site settings via AI',
        run: () => setAiDrawerOpen(true),
      },
      {
        id: 'act-new-post',
        group: 'Quick create',
        title: 'Create new blog post',
        subtitle: 'Open editorial & RankMath Pro+ SEO workspace',
        run: () => {
          setEditPostId(null);
          setCreatePostTrigger(true);
          setActiveTab('posts');
        },
      },
      {
        id: 'act-new-service',
        group: 'Quick create',
        title: 'Create new service page',
        subtitle: 'Add a service offering to directory & mega menu',
        run: () => {
          setEditServiceId(null);
          setCreateServiceTrigger(true);
          setActiveTab('services');
        },
      },
      {
        id: 'act-new-case',
        group: 'Quick create',
        title: 'Create new case study',
        subtitle: 'Publish verified client ROI to Homepage & Results',
        run: () => {
          setEditCaseStudyId(null);
          setCreateCaseStudyTrigger(true);
          setActiveTab('caseStudies');
        },
      },
      {
        id: 'act-new-page',
        group: 'Quick create',
        title: 'Create custom landing page',
        subtitle: 'Build a standalone /p/slug page with CTA & sections',
        run: () => {
          setEditCustomPageId(null);
          setCreateCustomPageTrigger(true);
          setActiveTab('pages');
        },
      },
      {
        id: 'act-new-popup',
        group: 'Quick create',
        title: 'Create popup campaign',
        subtitle: 'Launch modal, slide-in, or top bar in Popup Studio',
        run: () => {
          setEditPopupId(null);
          setCreatePopupTrigger(true);
          setActiveTab('popups');
        },
      },
      {
        id: 'act-sync',
        group: 'System',
        title: 'Sync latest Firestore data',
        subtitle: 'Pull fresh content, analytics, leads, and audit logs',
        run: () => {
          void refreshAdminData();
          notify('Synced latest data from Firestore.');
        },
      },
      {
        id: 'act-export',
        group: 'System',
        title: 'Download full JSON backup',
        subtitle: 'Export posts, services, case studies, media & settings',
        run: () => {
          exportBackupJson();
          notify('Downloaded JSON backup.');
        },
      },
      {
        id: 'act-live',
        group: 'System',
        title: 'Open public website',
        subtitle: `Preview live ${settings.domain} frontend`,
        run: () => onNavigate('/'),
      },
      ...(Object.keys(TAB_LABELS) as AdminTab[]).map((tab) => ({
        id: `nav-${tab}`,
        group: 'Navigate',
        title: `Go to ${TAB_LABELS[tab]}`,
        subtitle: 'Switch console workspace view',
        run: () => setActiveTab(tab),
      })),
    ];

    const q = commandQuery.trim().toLowerCase();
    if (!q) return baseActions.slice(0, 10);

    const recordMatches = [
      ...posts.map((p) => ({
        id: `rec-p-${p.id}`,
        group: 'Posts',
        title: p.title,
        subtitle: `${p.category} · ${p.status}`,
        run: () => {
          setEditPostId(p.id);
          setActiveTab('posts');
        },
      })),
      ...services.map((s) => ({
        id: `rec-s-${s.id}`,
        group: 'Services',
        title: s.title,
        subtitle: s.categoryLabel,
        run: () => {
          setEditServiceId(s.id);
          setActiveTab('services');
        },
      })),
      ...caseStudies.map((c) => ({
        id: `rec-c-${c.id}`,
        group: 'Case Studies',
        title: c.client,
        subtitle: `${c.metricPrimary} · ${c.industry}`,
        run: () => {
          setEditCaseStudyId(c.id);
          setActiveTab('caseStudies');
        },
      })),
      ...customPages.map((cp) => ({
        id: `rec-cp-${cp.id}`,
        group: 'Pages',
        title: cp.title,
        subtitle: `/p/${cp.id} · ${cp.status}`,
        run: () => {
          setEditCustomPageId(cp.id);
          setActiveTab('pages');
        },
      })),
      ...popups.map((pop) => ({
        id: `rec-pop-${pop.id}`,
        group: 'Popups',
        title: pop.name,
        subtitle: `${pop.layout} · ${pop.enabled ? 'Active' : 'Paused'}`,
        run: () => {
          setEditPopupId(pop.id);
          setActiveTab('popups');
        },
      })),
    ];

    return [...baseActions, ...recordMatches]
      .filter((a) => `${a.title} ${a.subtitle} ${a.group}`.toLowerCase().includes(q))
      .slice(0, 12);
  }, [
    commandQuery,
    posts,
    services,
    caseStudies,
    customPages,
    popups,
    settings.domain,
    refreshAdminData,
    exportBackupJson,
    onNavigate,
  ]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch {
      // authError displayed in UI
    } finally {
      setSigningIn(false);
    }
  };

  const handleSeedFirestore = async () => {
    setSeeding(true);
    const res = await seedDefaultsToFirestore();
    setSeeding(false);
    if (res.ok) {
      notify('Default posts, services, case studies, media, and settings synced to Firestore.');
    } else {
      notify(res.error || 'Could not seed Firestore.');
    }
  };

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setCreatePostTrigger(false);
    setCreateServiceTrigger(false);
    setCreateCaseStudyTrigger(false);
    setCreateCustomPageTrigger(false);
    setCreatePopupTrigger(false);
    setMobileMenuOpen(false);
    setCreateMenuOpen(false);
    setProfileMenuOpen(false);
  };

  const handleAiNavigateTarget = (target: AgentNavigationTarget) => {
    if (target.publicPath && !target.adminTab) {
      onNavigate(target.publicPath);
      return;
    }
    if (target.adminTab) {
      selectTab(target.adminTab);
      if (target.entityId) {
        if (target.adminTab === 'posts') setEditPostId(target.entityId);
        else if (target.adminTab === 'services') setEditServiceId(target.entityId);
        else if (target.adminTab === 'caseStudies') setEditCaseStudyId(target.entityId);
        else if (target.adminTab === 'pages') setEditCustomPageId(target.entityId);
        else if (target.adminTab === 'popups') setEditPopupId(target.entityId);
        else if (target.adminTab === 'leads') setOpenLeadId(target.entityId);
      }
      setAiDrawerOpen(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
        <div className="text-center space-y-3 text-[#5F6368]">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#1A73E8]" />
          <p className="text-[13.5px]">Verifying Google session…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-[400px] bg-white border border-[#DADCE0] rounded-2xl p-8 space-y-6">
          <div className="text-center space-y-2.5">
            <img
              src="/src/assets/images/igdma-logo.png"
              alt="IGDMA"
              className="h-9 mx-auto object-contain"
            />
            <h1 className="font-display text-[22px] font-semibold text-[#202124] tracking-[-0.02em]">
              Sign in to Admin Console
            </h1>
            <p className="text-[13.5px] text-[#5F6368] leading-relaxed">
              Manage content, services, CRM leads, SEO, and team access for{' '}
              <strong className="text-[#202124]">{settings.domain}</strong> on Firebase project{' '}
              <span className="font-mono text-[#202124]">{projectId}</span>.
            </p>
          </div>

          {authError && (
            <div className="rounded-lg border border-[#D93025]/30 bg-[#FCE8E6] px-3.5 py-2.5 text-[12.5px] text-[#A50E0E]">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleGoogleSignIn()}
            className="w-full h-11 px-5 rounded-full bg-[#1A73E8] text-white text-[14px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2 transition-colors"
          >
            {signingIn ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Signing in…
              </>
            ) : (
              'Continue with Google'
            )}
          </button>

          <div className="pt-2 border-t border-[#E8EAED] text-center">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-[13px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
            >
              ← Return to {settings.domain}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#DADCE0] rounded-2xl p-8 space-y-5">
          <div className="flex items-start gap-3.5">
            <ShieldAlert className="w-6 h-6 text-[#D93025] shrink-0 mt-0.5" />
            <div>
              <h1 className="font-display text-[19px] font-semibold text-[#202124]">
                Access denied
              </h1>
              <p className="text-[13.5px] text-[#5F6368] mt-1.5 leading-relaxed">
                You are signed in as <strong className="text-[#202124]">{user.email}</strong>,
                which does not have admin permission for {settings.domain}. Sign in with{' '}
                <strong className="text-[#202124]">{BOOTSTRAPPED_ADMIN_EMAIL}</strong> or ask an
                administrator to add your UID under Team &amp; access.
              </p>
            </div>
          </div>
          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-[13px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
            >
              ← Back to website
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#DADCE0] bg-white text-[13px] font-medium text-[#202124] hover:bg-[#F8F9FA] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = posts.filter((p) => p.status === 'published').length;
  const draftCount = posts.filter((p) => p.status === 'draft').length;
  const activeServicesCount = services.filter((s) => s.enabled).length;
  const newLeadsCount = leads.filter((l) => l.status === 'New').length;
  const wonLeadsCount = leads.filter((l) => l.status === 'Won').length;
  const pageviewsCount = pageEvents.filter((e) => e.eventType === 'pageview').length;
  const firstName =
    user.displayName?.split(' ')[0] || user.email?.split('@')[0] || 'Admin';

  const categoryBreakdown = Array.from(
    posts.reduce((map, post) => {
      map.set(post.category, (map.get(post.category) ?? 0) + 1);
      return map;
    }, new Map<string, number>())
  ).sort((a, b) => b[1] - a[1]);

  const workspaceNav: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, count: pageviewsCount || undefined },
    { id: 'posts', label: 'Posts', icon: FileText, count: posts.length },
    { id: 'services', label: 'Services', icon: Briefcase, count: services.length },
    { id: 'caseStudies', label: 'Case Studies', icon: Award, count: caseStudies.length },
    { id: 'pages', label: 'Pages', icon: PanelTop, count: customPages.length || undefined },
    { id: 'popups', label: 'Popups', icon: MessageSquarePlus, count: popups.filter((p) => p.enabled).length || undefined },
    { id: 'leads', label: 'CRM & Subscribers', icon: Users, count: newLeadsCount || undefined },
    { id: 'media', label: 'Media Library', icon: Image, count: media.length },
  ];

  const growthNav: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'seo', label: 'SEO Suite', icon: Globe },
    { id: 'integrations', label: 'Tags & Chrome', icon: Sliders },
  ];

  const systemNav: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'activity', label: 'Audit Logs', icon: Shield, count: activityLogs.length || undefined },
    { id: 'team', label: 'Team & access', icon: ShieldCheck, count: admins.length + 1 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderNavItem = (item: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }) => {
    const Icon = item.icon;
    const active = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => selectTab(item.id)}
        title={sidebarCollapsed ? item.label : undefined}
        className={`w-full flex items-center ${
          sidebarCollapsed ? 'justify-center px-0' : 'justify-between px-4'
        } h-10 rounded-r-full text-[13.5px] font-medium transition-colors cursor-pointer ${
          active
            ? 'bg-[#E8F0FE] text-[#174EA6]'
            : 'text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]'
        }`}
      >
        <span className="inline-flex items-center gap-3 min-w-0">
          <Icon className="w-[18px] h-[18px] shrink-0" />
          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
        </span>
        {!sidebarCollapsed && item.count !== undefined && (
          <span
            className={`text-[12px] tabular-nums ${
              item.id === 'leads' && newLeadsCount > 0
                ? 'font-semibold text-[#1A73E8]'
                : active
                  ? 'text-[#174EA6]'
                  : 'text-[#5F6368]'
            }`}
          >
            {item.count}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124] flex flex-col">
      {/* Authentic Google Admin Console Top Bar */}
      <header className="sticky top-0 z-40 h-16 bg-white border-b border-[#DADCE0] px-3 sm:px-5 flex items-center justify-between gap-4">
        {/* Left: Menu + Logo + Breadcrumb */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            className="hidden lg:inline-flex p-2 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-5 h-5" />
            ) : (
              <PanelLeftClose className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => selectTab('dashboard')}
            className="inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
          >
            <img
              src="/src/assets/images/igdma-logo.png"
              alt="IGDMA"
              className="h-6 object-contain"
            />
            <span className="hidden sm:inline font-display text-[17px] font-medium text-[#5F6368] tracking-[-0.01em]">
              Admin
            </span>
          </button>

          <div className="hidden xl:flex items-center gap-1 text-[13px] text-[#5F6368] pl-2 border-l border-[#DADCE0]">
            <ChevronRight className="w-4 h-4 text-[#80868B]" />
            <span className="font-medium text-[#202124] whitespace-nowrap">
              {TAB_LABELS[activeTab]}
            </span>
          </div>
        </div>

        {/* Center: Google-style Global Search */}
        <div className="relative flex-1 max-w-xl hidden md:block">
          <div
            className={`flex items-center gap-2.5 h-11 px-4 rounded-full transition-colors ${
              searchFocused
                ? 'bg-white border border-[#DADCE0] shadow-sm'
                : 'bg-[#F1F3F4] border border-transparent hover:bg-[#E8EAED]'
            }`}
          >
            <Search className="w-4 h-4 text-[#5F6368] shrink-0" />
            <input
              ref={searchInputRef}
              type="search"
              value={globalQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Search posts, services, leads, or media  (press /)"
              className="w-full bg-transparent text-[13.5px] text-[#202124] placeholder:text-[#5F6368] focus:outline-none"
            />
            {globalQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setGlobalQuery('')}
                className="p-1 text-[#5F6368] hover:text-[#202124] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchFocused && globalQuery.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-[#DADCE0] rounded-xl shadow-lg overflow-hidden z-50">
              {searchResults.length === 0 ? (
                <div className="px-4 py-5 text-center text-[13px] text-[#5F6368]">
                  No matches found for “{globalQuery}”.
                </div>
              ) : (
                <div className="py-1.5 divide-y divide-[#F1F3F4]">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        item.onSelect();
                        setGlobalQuery('');
                        setSearchFocused(false);
                      }}
                      className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[#F8F9FA] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-[#202124] truncate">
                          {item.title}
                        </div>
                        <div className="text-[12px] text-[#5F6368] truncate">{item.sub}</div>
                      </div>
                      <span className="text-[11.5px] font-medium text-[#5F6368] shrink-0">
                        {item.kind}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: AI Copilot, Command Palette, Quick Create, Sync, Live Site, Account Avatar */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setCreateMenuOpen(false);
              setProfileMenuOpen(false);
              setAiDrawerOpen(true);
            }}
            title="Open AI Admin Copilot (Ctrl+J or Cmd+J)"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#1A73E8]/35 bg-[#E8F0FE] text-[12.5px] font-medium text-[#174EA6] hover:bg-[#D2E3FC] cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI Agent</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCommandOpen(true);
              setCommandQuery('');
              setCommandIdx(0);
            }}
            title="Command palette (Ctrl+K or Cmd+K)"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] text-[12px] font-medium text-[#5F6368] hover:text-[#202124] hover:border-[#80868B] cursor-pointer whitespace-nowrap"
          >
            <Command className="w-3.5 h-3.5" />
            <span>⌘K</span>
          </button>

          {/* Quick Create Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setCreateMenuOpen((prev) => !prev);
                setProfileMenuOpen(false);
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Create</span>
            </button>

            {createMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-[#DADCE0] rounded-xl shadow-lg py-1.5 z-50 text-[13.5px]">
                <button
                  type="button"
                  onClick={() => {
                    setEditPostId(null);
                    setCreatePostTrigger(true);
                    setActiveTab('posts');
                    setCreateMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left flex items-center gap-2.5 text-[#202124] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#5F6368]" />
                  New post
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditServiceId(null);
                    setCreateServiceTrigger(true);
                    setActiveTab('services');
                    setCreateMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left flex items-center gap-2.5 text-[#202124] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  <Briefcase className="w-4 h-4 text-[#5F6368]" />
                  New service
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditCaseStudyId(null);
                    setCreateCaseStudyTrigger(true);
                    setActiveTab('caseStudies');
                    setCreateMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left flex items-center gap-2.5 text-[#202124] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  <Award className="w-4 h-4 text-[#5F6368]" />
                  New case study
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditCustomPageId(null);
                    setCreateCustomPageTrigger(true);
                    setActiveTab('pages');
                    setCreateMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left flex items-center gap-2.5 text-[#202124] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  <PanelTop className="w-4 h-4 text-[#5F6368]" />
                  New page
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditPopupId(null);
                    setCreatePopupTrigger(true);
                    setActiveTab('popups');
                    setCreateMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left flex items-center gap-2.5 text-[#202124] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  <MessageSquarePlus className="w-4 h-4 text-[#5F6368]" />
                  New popup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenLeadId(null);
                    setActiveTab('leads');
                    setCreateMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left flex items-center gap-2.5 text-[#202124] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#5F6368]" />
                  CRM &amp; Subscribers
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('media');
                    setCreateMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left flex items-center gap-2.5 text-[#202124] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  <Image className="w-4 h-4 text-[#5F6368]" />
                  Add media URL
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              void refreshAdminData();
              notify('Synced latest data from Firestore.');
            }}
            title="Sync with Firestore"
            aria-label="Sync with Firestore"
            className="p-2 rounded-full text-[#5F6368] hover:bg-[#F1F3F4] cursor-pointer"
          >
            <RefreshCw className={`w-[18px] h-[18px] ${adminDataLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            title="Visit live site"
            aria-label="Visit live site"
            className="hidden sm:inline-flex p-2 rounded-full text-[#5F6368] hover:bg-[#F1F3F4] cursor-pointer"
          >
            <ArrowUpRight className="w-[18px] h-[18px]" />
          </button>

          {/* Google Account Avatar Dropdown */}
          <div className="relative pl-1">
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen((prev) => !prev);
                setCreateMenuOpen(false);
              }}
              aria-label="Account menu"
              className="w-9 h-9 rounded-full overflow-hidden border border-[#DADCE0] bg-[#1A73E8] text-white text-[13.5px] font-semibold flex items-center justify-center cursor-pointer"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? user.email ?? 'Account'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                (user.email ?? 'A').charAt(0).toUpperCase()
              )}
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-[#DADCE0] rounded-2xl shadow-lg p-4 z-50 space-y-3">
                <div className="flex items-center gap-3">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-[#DADCE0]"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#1A73E8] text-white font-semibold flex items-center justify-center">
                      {(user.email ?? 'A').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#202124] truncate">
                      {user.displayName || firstName}
                    </div>
                    <div className="text-[12px] text-[#5F6368] truncate">{user.email}</div>
                    <div className="text-[11.5px] text-[#1E8E3E] mt-0.5">
                      {user.email === BOOTSTRAPPED_ADMIN_EMAIL ? 'Primary owner' : 'Administrator'}
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#E8EAED] space-y-1 text-[13px]">
                  <div className="px-2 py-1 text-[12px] text-[#5F6368] flex justify-between">
                    <span>Firebase project</span>
                    <span className="font-mono text-[#202124]">{projectId}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      exportBackupJson();
                      notify('Downloaded JSON backup.');
                      setProfileMenuOpen(false);
                    }}
                    className="w-full px-2 py-2 rounded-lg text-left flex items-center gap-2.5 text-[#202124] hover:bg-[#F1F3F4] cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#5F6368]" />
                    Export JSON backup
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTab('team')}
                    className="w-full px-2 py-2 rounded-lg text-left flex items-center gap-2.5 text-[#202124] hover:bg-[#F1F3F4] cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#5F6368]" />
                    Manage team access
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="w-full px-2 py-2 rounded-lg text-left flex items-center gap-2.5 text-[#D93025] hover:bg-[#FCE8E6]/60 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex relative">
        {/* Desktop Collapsible Navigation Rail */}
        <aside
          className={`hidden lg:flex ${
            sidebarCollapsed ? 'w-[72px]' : 'w-64'
          } shrink-0 bg-white border-r border-[#DADCE0] flex-col py-4 pr-3 transition-all duration-200`}
        >
          <div className="space-y-1">
            {!sidebarCollapsed && (
              <div className="px-4 pb-1.5 text-[11.5px] font-medium text-[#5F6368]">Workspace</div>
            )}
            {workspaceNav.map(renderNavItem)}
          </div>

          <div className="mt-5 pt-4 border-t border-[#E8EAED] space-y-1">
            {!sidebarCollapsed && (
              <div className="px-4 pb-1.5 text-[11.5px] font-medium text-[#5F6368]">
                Growth &amp; Search
              </div>
            )}
            {growthNav.map(renderNavItem)}
          </div>

          <div className="mt-5 pt-4 border-t border-[#E8EAED] space-y-1">
            {!sidebarCollapsed && (
              <div className="px-4 pb-1.5 text-[11.5px] font-medium text-[#5F6368]">Governance</div>
            )}
            {systemNav.map(renderNavItem)}
          </div>

          <div className="mt-auto pt-4 px-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className={`w-full flex items-center ${
                sidebarCollapsed ? 'justify-center' : 'gap-2.5'
              } h-9 text-[13px] font-medium text-[#5F6368] hover:text-[#1A73E8] cursor-pointer`}
            >
              <ArrowUpRight className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>View live website</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50 bg-[#202124]/40"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              className="w-72 max-w-[85vw] h-full bg-white border-r border-[#DADCE0] flex flex-col py-4 pr-3 overflow-y-auto"
            >
              <div className="px-4 pb-4 mb-2 border-b border-[#E8EAED] flex items-center justify-between">
                <img
                  src="/src/assets/images/igdma-logo.png"
                  alt="IGDMA"
                  className="h-6 object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1">
                {workspaceNav.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      className={`w-full flex items-center justify-between px-4 h-10 rounded-r-full text-[13.5px] font-medium cursor-pointer ${
                        active ? 'bg-[#E8F0FE] text-[#174EA6]' : 'text-[#3C4043]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-3">
                        <Icon className="w-[18px] h-[18px]" />
                        {item.label}
                      </span>
                      {item.count !== undefined && (
                        <span className="text-[12px] tabular-nums">{item.count}</span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-[#E8EAED] space-y-1">
                {growthNav.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      className={`w-full flex items-center justify-between px-4 h-10 rounded-r-full text-[13.5px] font-medium cursor-pointer ${
                        active ? 'bg-[#E8F0FE] text-[#174EA6]' : 'text-[#3C4043]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-3">
                        <Icon className="w-[18px] h-[18px]" />
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-[#E8EAED] space-y-1">
                {systemNav.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      className={`w-full flex items-center justify-between px-4 h-10 rounded-r-full text-[13.5px] font-medium cursor-pointer ${
                        active ? 'bg-[#E8F0FE] text-[#174EA6]' : 'text-[#3C4043]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-3">
                        <Icon className="w-[18px] h-[18px]" />
                        {item.label}
                      </span>
                      {item.count !== undefined && (
                        <span className="text-[12px] tabular-nums">{item.count}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>
          </div>
        )}

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1440px]">
          {storageError && (
            <div className="mb-5 rounded-xl border border-[#D93025]/30 bg-[#FCE8E6] px-4 py-3 flex items-center justify-between gap-4 text-[13px] text-[#A50E0E]">
              <span>{storageError}</span>
              <button
                type="button"
                onClick={clearStorageError}
                className="font-semibold underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {toast && (
            <div
              role="status"
              className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl bg-[#202124] px-4 py-2.5 shadow-lg text-[13px] font-medium text-white"
            >
              <CheckCircle2 className="w-4 h-4 text-[#81C995]" />
              {toast}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Welcome Header */}
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em] text-[#202124]">
                    Welcome back, {firstName}
                  </h1>
                  <p className="text-[13.5px] text-[#5F6368] mt-1">
                    {settings.domain}
                    <span aria-hidden="true"> · </span>
                    Firebase project <span className="font-mono text-[#202124]">{projectId}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditPostId(null);
                    setCreatePostTrigger(true);
                    setActiveTab('posts');
                  }}
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#1A73E8] text-white text-[13.5px] font-medium hover:bg-[#1765CC] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  New post
                </button>
              </div>

              {!firestoreSeeded && !adminDataLoading && (
                <div className="bg-[#E8F0FE] border border-[#1A73E8]/25 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <Database className="w-5 h-5 text-[#1A73E8] shrink-0 mt-0.5" />
                    <div className="text-[13.5px]">
                      <div className="font-semibold text-[#174EA6]">
                        Initialize your Firestore database
                      </div>
                      <p className="text-[#3C4043] mt-0.5">
                        Your database is connected. Push the starter posts, services, media
                        references, and settings into <strong>{projectId}</strong> to make them
                        editable live.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void handleSeedFirestore()}
                    className="h-9 px-5 rounded-full bg-[#1A73E8] text-white text-[13px] font-medium hover:bg-[#1765CC] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    {seeding ? 'Seeding…' : 'Seed default content'}
                  </button>
                </div>
              )}

              {/* 4-Column KPI Row (Google Search Console clean top bar style) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Published posts',
                    value: publishedCount,
                    meta: `${draftCount} drafts`,
                    accent: '#1A73E8',
                    onClick: () => selectTab('posts'),
                  },
                  {
                    label: 'Active services',
                    value: activeServicesCount,
                    meta: `of ${services.length} configured`,
                    accent: '#1E8E3E',
                    onClick: () => selectTab('services'),
                  },
                  {
                    label: 'CRM & Subscribers',
                    value: leads.length + subscribers.length,
                    meta: `${newLeadsCount} new leads · ${subscribers.length} subscribers`,
                    accent: '#F9AB00',
                    onClick: () => selectTab('leads'),
                  },
                  {
                    label: 'Pages & Popups',
                    value: customPages.length + popups.length,
                    meta: `${popups.filter((p) => p.enabled).length} active popups · ${wonLeadsCount} won`,
                    accent: '#8430CE',
                    onClick: () => selectTab('popups'),
                  },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={kpi.onClick}
                    className="text-left bg-white border border-[#DADCE0] rounded-xl overflow-hidden hover:border-[#1A73E8]/60 transition-colors cursor-pointer"
                  >
                    <div className="h-1 w-full" style={{ backgroundColor: kpi.accent }} />
                    <div className="p-5">
                      <div className="text-[12.5px] font-medium text-[#5F6368]">{kpi.label}</div>
                      <div className="mt-2 font-display text-[32px] font-semibold text-[#202124] tabular-nums leading-none">
                        {kpi.value}
                      </div>
                      <div className="mt-2 text-[12px] text-[#5F6368]">{kpi.meta}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Real Data Charts: Category Distribution & CRM Pipeline */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-6 bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-semibold text-[#202124]">
                      Content by category
                    </h2>
                    <button
                      type="button"
                      onClick={() => selectTab('posts')}
                      className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      Manage posts
                    </button>
                  </div>
                  <div className="space-y-3">
                    {categoryBreakdown.map(([category, count]) => {
                      const pct = posts.length > 0 ? Math.round((count / posts.length) * 100) : 0;
                      return (
                        <div key={category} className="space-y-1">
                          <div className="flex items-center justify-between text-[13px]">
                            <span className="text-[#3C4043]">{category}</span>
                            <span className="font-mono text-[12px] text-[#5F6368] tabular-nums">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#F1F3F4] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#1A73E8]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-6 bg-white border border-[#DADCE0] rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-semibold text-[#202124]">CRM lead pipeline</h2>
                    <button
                      type="button"
                      onClick={() => selectTab('leads')}
                      className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      Open CRM
                    </button>
                  </div>

                  {/* Stacked Pipeline Bar */}
                  <div className="h-3 rounded-full bg-[#F1F3F4] overflow-hidden flex">
                    {leads.length > 0 &&
                      PIPELINE_STAGES.map((stage) => {
                        const count = leads.filter((l) => l.status === stage.status).length;
                        if (count === 0) return null;
                        return (
                          <div
                            key={stage.status}
                            style={{
                              width: `${(count / leads.length) * 100}%`,
                              backgroundColor: stage.color,
                            }}
                            title={`${stage.status}: ${count}`}
                          />
                        );
                      })}
                  </div>

                  <div className="divide-y divide-[#E8EAED] text-[13px]">
                    {PIPELINE_STAGES.map((stage) => {
                      const count = leads.filter((l) => l.status === stage.status).length;
                      return (
                        <div
                          key={stage.status}
                          className="py-2 flex items-center justify-between"
                        >
                          <span className="inline-flex items-center gap-2 text-[#3C4043]">
                            <span
                              className="w-2.5 h-2.5 rounded-sm shrink-0"
                              style={{ backgroundColor: stage.color }}
                            />
                            {stage.status}
                          </span>
                          <span className="font-mono text-[12.5px] text-[#202124] tabular-nums">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Recent Posts + Latest Leads */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E8EAED] flex items-center justify-between">
                    <h2 className="text-[15px] font-semibold text-[#202124]">Recent posts</h2>
                    <button
                      type="button"
                      onClick={() => selectTab('posts')}
                      className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="divide-y divide-[#E8EAED]">
                    {posts.slice(0, 5).map((post) => (
                      <div
                        key={post.id}
                        className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-[#F8F9FA]"
                      >
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditPostId(post.id);
                              setActiveTab('posts');
                            }}
                            className="text-[13.5px] font-medium text-[#202124] hover:text-[#1A73E8] truncate block text-left cursor-pointer"
                          >
                            {post.title}
                          </button>
                          <div className="text-[12px] text-[#5F6368] mt-0.5">
                            {post.category}
                            <span aria-hidden="true"> · </span>
                            {post.publishedDate}
                            <span aria-hidden="true"> · </span>
                            <span
                              className={
                                post.status === 'published' ? 'text-[#1E8E3E]' : 'text-[#B06000]'
                              }
                            >
                              {post.status === 'published' ? 'Published' : 'Draft'}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/insights/${post.id}`)}
                          className="text-[12px] font-medium text-[#1A73E8] hover:underline shrink-0 cursor-pointer"
                        >
                          Preview
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white border border-[#DADCE0] rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E8EAED] flex items-center justify-between">
                    <h2 className="text-[15px] font-semibold text-[#202124]">Latest inquiries</h2>
                    <button
                      type="button"
                      onClick={() => selectTab('leads')}
                      className="text-[12.5px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="p-5">
                    {leads.length === 0 ? (
                      <div className="py-6 text-center space-y-2">
                        <p className="text-[13px] text-[#5F6368]">
                          No audit or contact inquiries received yet.
                        </p>
                        <button
                          type="button"
                          onClick={() => selectTab('leads')}
                          className="text-[13px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                        >
                          Add a manual lead →
                        </button>
                      </div>
                    ) : (
                      <div className="divide-y divide-[#E8EAED] -my-2">
                        {leads.slice(0, 5).map((lead) => (
                          <button
                            key={lead.id}
                            type="button"
                            onClick={() => {
                              setOpenLeadId(lead.id);
                              setActiveTab('leads');
                            }}
                            className="w-full py-3 text-left flex items-center justify-between gap-3 hover:bg-[#F8F9FA] cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-medium text-[#202124] truncate">
                                {lead.name}
                              </div>
                              <div className="text-[12px] text-[#5F6368] truncate">
                                {lead.website} · {lead.budget}
                              </div>
                            </div>
                            <span className="text-[12px] font-medium text-[#1A73E8] shrink-0">
                              {lead.status}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Console Shortcuts */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    title: 'Page Control & Builder',
                    desc: `Control menu visibility, order, homepage blocks, and ${customPages.length} custom landing pages.`,
                    action: 'Manage pages',
                    icon: PanelTop,
                    onClick: () => selectTab('pages'),
                  },
                  {
                    title: 'Popup Studio',
                    desc: `${popups.filter((p) => p.enabled).length} active campaigns with exit-intent, scroll, and lead forms.`,
                    action: 'Build popups',
                    icon: MessageSquarePlus,
                    onClick: () => selectTab('popups'),
                  },
                  {
                    title: 'SEO & URL Inspector',
                    desc: 'Inspect live Schema @graph, redirects, sitemap.xml, and AI/GEO readiness.',
                    action: 'Open SEO Suite',
                    icon: Globe,
                    onClick: () => selectTab('seo'),
                  },
                  {
                    title: 'Tags & Site Chrome',
                    desc: `Configure ${integrations.ga4MeasurementId || 'GA4'}, GTM, announcement bars, and header CTA.`,
                    action: 'Manage tags',
                    icon: Sliders,
                    onClick: () => selectTab('integrations'),
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      onClick={card.onClick}
                      className="text-left bg-white border border-[#DADCE0] rounded-xl p-5 hover:border-[#1A73E8]/60 transition-colors cursor-pointer flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <Icon className="w-5 h-5 text-[#1A73E8]" />
                        <h3 className="text-[14.5px] font-semibold text-[#202124]">{card.title}</h3>
                        <p className="text-[12.5px] text-[#5F6368] leading-relaxed">{card.desc}</p>
                      </div>
                      <span className="text-[12.5px] font-medium text-[#1A73E8]">
                        {card.action} →
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <AdminAnalytics
              onOpenIntegrations={() => selectTab('integrations')}
              onNotify={notify}
            />
          )}

          {activeTab === 'posts' && (
            <AdminPosts
              initialCreate={createPostTrigger}
              initialEditId={editPostId}
              onClearInitialCreate={() => {
                setCreatePostTrigger(false);
                setEditPostId(null);
              }}
              onPreviewPost={(postId) => onNavigate(`/insights/${postId}`)}
              onNotify={notify}
            />
          )}

          {activeTab === 'services' && (
            <AdminServices
              initialCreate={createServiceTrigger}
              initialEditId={editServiceId}
              onClearInitial={() => {
                setCreateServiceTrigger(false);
                setEditServiceId(null);
              }}
              onNotify={notify}
              onViewService={(slug) => onNavigate(`/services/${slug}`)}
            />
          )}

          {activeTab === 'caseStudies' && (
            <AdminCaseStudies
              initialCreate={createCaseStudyTrigger}
              initialEditId={editCaseStudyId}
              onClearInitial={() => {
                setCreateCaseStudyTrigger(false);
                setEditCaseStudyId(null);
              }}
              onViewCaseStudy={(id) => onNavigate(`/results/${id}`)}
              onNotify={notify}
            />
          )}

          {activeTab === 'pages' && (
            <AdminPages
              initialCreateCustom={createCustomPageTrigger}
              initialEditCustomId={editCustomPageId}
              onClearInitial={() => {
                setCreateCustomPageTrigger(false);
                setEditCustomPageId(null);
              }}
              onPreviewPath={onNavigate}
              onNotify={notify}
            />
          )}

          {activeTab === 'popups' && (
            <AdminPopups
              initialCreate={createPopupTrigger}
              initialEditId={editPopupId}
              onClearInitial={() => {
                setCreatePopupTrigger(false);
                setEditPopupId(null);
              }}
              onNotify={notify}
            />
          )}

          {activeTab === 'leads' && (
            <AdminLeads
              initialLeadId={openLeadId}
              onClearInitialLead={() => setOpenLeadId(null)}
              onNotify={notify}
            />
          )}

          {activeTab === 'media' && <AdminMedia onNotify={notify} />}

          {activeTab === 'seo' && (
            <AdminSeoAudit
              onOpenPostEditor={(postId) => {
                setEditPostId(postId);
                setActiveTab('posts');
              }}
              onOpenServiceEditor={(serviceId) => {
                setEditServiceId(serviceId);
                setActiveTab('services');
              }}
              onOpenSettings={() => selectTab('settings')}
              onNotify={notify}
            />
          )}

          {activeTab === 'integrations' && <AdminIntegrations onNotify={notify} />}

          {activeTab === 'activity' && <AdminActivityLog onNotify={notify} />}

          {activeTab === 'team' && <AdminTeam onNotify={notify} />}

          {activeTab === 'settings' && <AdminSettings onNotify={notify} />}
        </main>
      </div>

      {/* Cmd/Ctrl+K Google Command Palette */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#202124]/45 flex items-start justify-center pt-[12vh] px-4"
          onClick={() => setCommandOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white border border-[#DADCE0] rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 h-12 border-b border-[#E8EAED]">
              <Search className="w-4 h-4 text-[#5F6368] shrink-0" />
              <input
                ref={commandInputRef}
                type="text"
                value={commandQuery}
                onChange={(e) => {
                  setCommandQuery(e.target.value);
                  setCommandIdx(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setCommandIdx((i) => Math.min(commandActions.length - 1, i + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setCommandIdx((i) => Math.max(0, i - 1));
                  } else if (e.key === 'Enter' && commandActions[commandIdx]) {
                    e.preventDefault();
                    commandActions[commandIdx].run();
                    setCommandOpen(false);
                  }
                }}
                placeholder="Jump to workspace tab, create content, or search records…"
                className="flex-1 bg-transparent text-[14px] text-[#202124] placeholder:text-[#80868B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="text-[11px] font-mono text-[#5F6368] px-1.5 py-0.5 rounded border border-[#DADCE0] cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-[#F1F3F4]">
              {commandActions.length === 0 ? (
                <div className="py-8 text-center text-[13px] text-[#5F6368]">
                  No commands match “{commandQuery}”.
                </div>
              ) : (
                commandActions.map((act, idx) => (
                  <button
                    key={act.id}
                    type="button"
                    onMouseEnter={() => setCommandIdx(idx)}
                    onClick={() => {
                      act.run();
                      setCommandOpen(false);
                    }}
                    className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 cursor-pointer ${
                      idx === commandIdx ? 'bg-[#E8F0FE]' : 'hover:bg-[#F8F9FA]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-medium text-[#202124] truncate">
                        {act.title}
                      </div>
                      <div className="text-[12px] text-[#5F6368] truncate">{act.subtitle}</div>
                    </div>
                    <span className="text-[11px] font-medium text-[#5F6368] shrink-0">
                      {act.group}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <AdminAiDrawer
        open={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        onNavigateTarget={handleAiNavigateTarget}
        onNotify={notify}
      />
    </div>
  );
}

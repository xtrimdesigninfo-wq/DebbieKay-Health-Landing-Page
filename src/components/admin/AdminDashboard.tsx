import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  HelpCircle,
  Image,
  Link2,
  ListChecks,
  LogOut,
  Menu,
  MessageSquareQuote,
  RotateCcw,
  Save,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  checkIsAdmin,
  loadDefaultContentIntoSupabase,
  saveSiteContent,
} from '../../data/contentService';
import { supabase } from '../../lib/supabase';
import { LandingData, SectionsVisible, SiteContent } from '../../types/content';
import { fromLagosDateTimeInput, toLagosDateTimeInput } from '../../utils/countdown';
import { isValidHttpsUrl } from '../../utils/security';
import { AdminLogin } from './AdminLogin';
import { ConfirmDialog } from './ConfirmDialog';
import {
  BenefitsEditor,
  FaqEditor,
  SimpleTextListEditor,
  TestimonialsEditor,
} from './ListEditorTab';
import { MediaTab } from './MediaTab';

type AdminTab =
  | 'class-info'
  | 'buttons'
  | 'audience'
  | 'outcomes'
  | 'benefits'
  | 'host'
  | 'testimonials'
  | 'faq'
  | 'media'
  | 'visibility';

const TABS: Array<{ id: AdminTab; label: string; icon: typeof FileText }> = [
  { id: 'class-info', label: 'Class Info', icon: FileText },
  { id: 'buttons', label: 'Buttons & Links', icon: Link2 },
  { id: 'audience', label: "Who It's For", icon: Users },
  { id: 'outcomes', label: "What You'll Learn", icon: ListChecks },
  { id: 'benefits', label: 'Benefits', icon: Sparkles },
  { id: 'host', label: 'Host', icon: User },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'faq', label: 'FAQ', icon: HelpCircle },
  { id: 'media', label: 'Media', icon: Image },
  { id: 'visibility', label: 'Section Visibility', icon: Eye },
];

interface AdminDashboardProps {
  data: LandingData;
  onDataChange: (next: LandingData) => void;
}

export function AdminDashboard({ data, onDataChange }: AdminDashboardProps) {
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('class-info');
  const [pendingTab, setPendingTab] = useState<AdminTab | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [draftSite, setDraftSite] = useState<SiteContent>(data.siteContent);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Sync draft when data refreshes externally
  useEffect(() => {
    setDraftSite(data.siteContent);
    setIsDirty(false);
  }, [data.siteContent]);

  // Add <meta name="robots" content="noindex"> on /admin
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  // Warn before leaving page with unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Verify session & admin table membership
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    const verifyUser = async (userId: string | undefined, email: string | undefined) => {
      if (!userId) {
        if (active) {
          setIsAdmin(false);
          setUserEmail(null);
          setAuthLoading(false);
        }
        return;
      }

      const ok = await checkIsAdmin(userId);
      if (!active) return;

      if (!ok) {
        await supabase!.auth.signOut();
        setIsAdmin(false);
        setUserEmail(null);
        setAuthError('Access denied: this account does not have admin permissions.');
        setAuthLoading(false);
        return;
      }

      setAuthError(null);
      setIsAdmin(true);
      setUserEmail(email || null);
      setAuthLoading(false);
    };

    supabase.auth.getSession().then(({ data: sessionData }) => {
      verifyUser(sessionData.session?.user.id, sessionData.session?.user.email);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      verifyUser(session?.user.id, session?.user.email);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const updateDraft = (updater: (prev: SiteContent) => SiteContent) => {
    setDraftSite((prev) => updater(prev));
    setIsDirty(true);
  };

  const handleSaveSiteContent = async (validateUrls = false) => {
    if (validateUrls) {
      const urls = [
        { label: 'Hero CTA URL', val: draftSite.ctas.heroCta.url },
        { label: 'Sticky CTA URL', val: draftSite.ctas.stickyCta.url },
        { label: 'Final CTA URL', val: draftSite.ctas.finalCta.url },
        { label: 'TikTok URL', val: draftSite.tiktok_url },
      ];
      for (const u of urls) {
        if (!isValidHttpsUrl(u.val)) {
          showToast(`${u.label} must start with https://`, 'error');
          return;
        }
      }
    }

    setSaving(true);
    try {
      const saved = await saveSiteContent(draftSite);
      onDataChange({ ...data, siteContent: saved, source: 'supabase' });
      setDraftSite(saved);
      setIsDirty(false);
      showToast('Changes saved and published.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLoadDefaults = async () => {
    setSaving(true);
    try {
      const fresh = await loadDefaultContentIntoSupabase();
      onDataChange(fresh);
      setDraftSite(fresh.siteContent);
      setIsDirty(false);
      setResetConfirmOpen(false);
      showToast('Default content restored to database.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to restore defaults.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTabSelect = (nextTab: AdminTab) => {
    setSidebarOpen(false);
    if (nextTab === activeTab) return;
    if (isDirty) {
      setPendingTab(nextTab);
    } else {
      setActiveTab(nextTab);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAdmin(false);
    setUserEmail(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#EEF4FF] flex items-center justify-center p-6">
        <p className="text-sm font-medium text-[#475569]">Checking admin session...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return <AdminLogin externalError={authError} />;
  }

  const activeTabMeta = TABS.find((t) => t.id === activeTab)!;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-base font-bold text-[#0F172A]">debbiekay.health</span>
            <p className="text-xs text-[#475569]">Class Admin</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center text-[#475569] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Admin sections" className="flex-1 overflow-y-auto p-3 space-y-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabSelect(tab.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#EEF4FF] text-[#1D4ED8] font-semibold'
                    : 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2.5">
          {userEmail && (
            <p className="text-xs text-[#475569] truncate px-1" title={userEmail}>
              {userEmail}
            </p>
          )}
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="w-full min-h-[42px] px-3.5 rounded-full border border-slate-300 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Load default content</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full min-h-[42px] px-3.5 rounded-full border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[#0F172A] cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-[#475569]">Admin</span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <span className="font-semibold text-[#0F172A] truncate">{activeTabMeta.label}</span>
              {isDirty && (
                <span className="ml-2 text-xs font-medium text-amber-700">Unsaved changes</span>
              )}
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full border border-blue-200 bg-[#EEF4FF] hover:bg-blue-100 text-[#1D4ED8] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <span>View live page</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </header>

        {/* Toast Banner */}
        {toast && (
          <div className="px-4 sm:px-6 pt-4">
            <div
              role={toast.type === 'error' ? 'alert' : 'status'}
              className={`max-w-4xl rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2.5 border ${
                toast.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{toast.msg}</span>
            </div>
          </div>
        )}

        {/* Active Tab Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl w-full">
          {activeTab === 'class-info' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">Class Info</h2>
                  <p className="text-sm text-[#475569] mt-1">
                    Update the announcement, hero copy, schedule, about text, and footer.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSiteContent(false)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-1">
                    Sticky Announcement Bar
                  </label>
                  <input
                    type="text"
                    value={draftSite.announcement}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, announcement: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-1">
                      Hero Badge
                    </label>
                    <input
                      type="text"
                      value={draftSite.badge}
                      onChange={(e) => updateDraft((p) => ({ ...p, badge: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-1">
                      Class Title
                    </label>
                    <input
                      type="text"
                      value={draftSite.title}
                      onChange={(e) => updateDraft((p) => ({ ...p, title: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-1">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={draftSite.headline}
                    onChange={(e) => updateDraft((p) => ({ ...p, headline: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-1">
                    Hero Subheadline
                  </label>
                  <textarea
                    rows={3}
                    value={draftSite.subheadline}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, subheadline: e.target.value }))
                    }
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-1">
                      Date &amp; Time (Africa/Lagos, WAT)
                    </label>
                    <input
                      type="datetime-local"
                      value={toLagosDateTimeInput(draftSite.event_datetime)}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          event_datetime: fromLagosDateTimeInput(e.target.value),
                        }))
                      }
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-1">
                      Venue Text
                    </label>
                    <input
                      type="text"
                      value={draftSite.venue_text}
                      onChange={(e) =>
                        updateDraft((p) => ({ ...p, venue_text: e.target.value }))
                      }
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-1">
                      Price Text
                    </label>
                    <input
                      type="text"
                      value={draftSite.price_text}
                      onChange={(e) =>
                        updateDraft((p) => ({ ...p, price_text: e.target.value }))
                      }
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-1">
                    About the Class
                  </label>
                  <textarea
                    rows={4}
                    value={draftSite.about_text}
                    onChange={(e) => updateDraft((p) => ({ ...p, about_text: e.target.value }))}
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-1">
                      Final CTA Headline
                    </label>
                    <input
                      type="text"
                      value={draftSite.final_headline}
                      onChange={(e) =>
                        updateDraft((p) => ({ ...p, final_headline: e.target.value }))
                      }
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#0F172A] mb-1">
                      Final CTA Text
                    </label>
                    <input
                      type="text"
                      value={draftSite.final_text}
                      onChange={(e) => updateDraft((p) => ({ ...p, final_text: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-1">
                    Post-Event Message (shown after class time passes)
                  </label>
                  <input
                    type="text"
                    value={draftSite.ended_text}
                    onChange={(e) => updateDraft((p) => ({ ...p, ended_text: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-1">
                    Footer Medical Disclaimer
                  </label>
                  <textarea
                    rows={2}
                    value={draftSite.footer_disclaimer}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, footer_disclaimer: e.target.value }))
                    }
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'buttons' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">Buttons &amp; Links</h2>
                  <p className="text-sm text-[#475569] mt-1">
                    All external URLs must start with https://.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSiteContent(true)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Links'}</span>
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5">
                {(
                  [
                    { key: 'heroCta', title: 'Hero Primary Button' },
                    { key: 'stickyCta', title: 'Sticky Bar & Mobile Bottom Button' },
                    { key: 'finalCta', title: 'Final CTA Button' },
                  ] as const
                ).map(({ key, title }) => (
                  <div
                    key={key}
                    className="pb-5 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-3"
                  >
                    <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#475569] mb-1">
                          Button Label
                        </label>
                        <input
                          type="text"
                          value={draftSite.ctas[key].label}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              ctas: {
                                ...p.ctas,
                                [key]: { ...p.ctas[key], label: e.target.value },
                              },
                            }))
                          }
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#475569] mb-1">
                          WhatsApp Link (https://)
                        </label>
                        <input
                          type="url"
                          value={draftSite.ctas[key].url}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              ctas: {
                                ...p.ctas,
                                [key]: { ...p.ctas[key], url: e.target.value },
                              },
                            }))
                          }
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <div>
                  <label className="block text-sm font-semibold text-[#0F172A] mb-1">
                    TikTok Profile URL (https://)
                  </label>
                  <input
                    type="url"
                    value={draftSite.tiktok_url}
                    onChange={(e) => updateDraft((p) => ({ ...p, tiktok_url: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'audience' && (
            <SimpleTextListEditor
              title="Who This Class Is For"
              subtitle="Checklist cards shown below the About section."
              table="audience_items"
              items={data.audienceItems}
              onChange={(items) => onDataChange({ ...data, audienceItems: items })}
              onToast={showToast}
            />
          )}

          {activeTab === 'outcomes' && (
            <SimpleTextListEditor
              title="What You Will Learn"
              subtitle="Numbered curriculum topics."
              table="outcomes"
              items={data.outcomes}
              onChange={(items) => onDataChange({ ...data, outcomes: items })}
              onToast={showToast}
            />
          )}

          {activeTab === 'benefits' && (
            <BenefitsEditor
              items={data.benefits}
              onChange={(items) => onDataChange({ ...data, benefits: items })}
              onToast={showToast}
            />
          )}

          {activeTab === 'host' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">Host Details</h2>
                  <p className="text-sm text-[#475569] mt-1">
                    Update the host bio and follower note. Upload the host photo under Media.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSiteContent(false)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Host Info'}</span>
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-1">
                    Host Name
                  </label>
                  <input
                    type="text"
                    value={draftSite.host_name}
                    onChange={(e) => updateDraft((p) => ({ ...p, host_name: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-1">
                    TikTok Follower Count / Line
                  </label>
                  <input
                    type="text"
                    value={draftSite.host_followers}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, host_followers: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0F172A] mb-1">
                    Short Bio
                  </label>
                  <textarea
                    rows={4}
                    value={draftSite.host_bio}
                    onChange={(e) => updateDraft((p) => ({ ...p, host_bio: e.target.value }))}
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-sm text-[#0F172A]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'testimonials' && (
            <TestimonialsEditor
              items={data.testimonials}
              onChange={(items) => onDataChange({ ...data, testimonials: items })}
              onToast={showToast}
            />
          )}

          {activeTab === 'faq' && (
            <FaqEditor
              items={data.faqs}
              onChange={(items) => onDataChange({ ...data, faqs: items })}
              onToast={showToast}
            />
          )}

          {activeTab === 'media' && (
            <MediaTab
              content={draftSite}
              onContentChange={(updated) => {
                setDraftSite(updated);
                onDataChange({ ...data, siteContent: updated, source: 'supabase' });
                setIsDirty(false);
              }}
              onToast={showToast}
            />
          )}

          {activeTab === 'visibility' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">Section Visibility</h2>
                  <p className="text-sm text-[#475569] mt-1">
                    Show or hide optional sections on the landing page.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSiteContent(false)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Visibility'}</span>
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
                {(
                  [
                    { key: 'about', label: 'About the Class' },
                    { key: 'audience', label: 'Who This Class Is For' },
                    { key: 'outcomes', label: 'What You Will Learn' },
                    { key: 'benefits', label: 'Benefits' },
                    { key: 'video', label: 'Promo Video (also requires a video URL/upload)' },
                    { key: 'host', label: 'Meet Your Host' },
                    { key: 'testimonials', label: 'Testimonials (hidden when 0 items)' },
                    { key: 'faq', label: 'FAQ Accordion' },
                  ] as Array<{ key: keyof SectionsVisible; label: string }>
                ).map(({ key, label }) => {
                  const checked = draftSite.sections_visible[key];
                  return (
                    <label
                      key={key}
                      className="px-5 py-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50"
                    >
                      <span className="text-sm font-medium text-[#0F172A]">{label}</span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            sections_visible: {
                              ...p.sections_visible,
                              [key]: e.target.checked,
                            },
                          }))
                        }
                        className="w-5 h-5 accent-[#1D4ED8] cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Confirm Discard Unsaved Changes */}
      <ConfirmDialog
        open={Boolean(pendingTab)}
        title="Unsaved changes"
        message="You have unsaved edits on this tab. Discard them and switch tabs?"
        confirmLabel="Discard changes"
        destructive
        onCancel={() => setPendingTab(null)}
        onConfirm={() => {
          setDraftSite(data.siteContent);
          setIsDirty(false);
          if (pendingTab) setActiveTab(pendingTab);
          setPendingTab(null);
        }}
      />

      {/* Confirm Load Default Content */}
      <ConfirmDialog
        open={resetConfirmOpen}
        title="Load default content?"
        message="This will overwrite your current text, FAQs, audience list, outcomes, and benefits in Supabase with the default template content, and clear testimonials."
        confirmLabel="Load default content"
        destructive
        busy={saving}
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={handleLoadDefaults}
      />
    </div>
  );
}

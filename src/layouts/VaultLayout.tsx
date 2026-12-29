import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  FlaskConical,
  LayoutDashboard,
  ListChecks,
  Map,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Repeat,
  Search,
  StickyNote,
  Sun,
  Terminal,
  X,
} from 'lucide-react';
import type { NavSection } from '../types/dsa';
import { useVault } from '../store/vaultStore';

interface VaultLayoutProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenProblem: (problemId: string) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenPattern: (patternId: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
  { id: 'cyclic-sort', label: 'Cyclic Sort', icon: Repeat },
  { id: 'patterns', label: 'DSA Patterns', icon: Compass },
  { id: 'problems', label: 'Problems Library', icon: ListChecks },
  { id: 'playground', label: 'Visual Playground', icon: FlaskConical },
  { id: 'revision', label: 'Revision Center', icon: RefreshCw },
  { id: 'analytics', label: 'Progress Analytics', icon: BarChart3 },
  { id: 'notes', label: 'Notes', icon: StickyNote },
];

export const VaultLayout: React.FC<VaultLayoutProps> = ({
  activeSection,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenProblem,
  onOpenTopic,
  onOpenPattern,
  children,
}) => {
  const { settings, toggleTheme, topics, patterns, problems, isImmersiveFullscreen } = useVault();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchedTopics = topics
      .filter((t) => `${t.title} ${t.shortDesc}`.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedPatterns = patterns
      .filter((p) => `${p.name} ${p.tagline}`.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedProblems = problems
      .filter((p) =>
        `${p.lcNumber} lc ${p.lcNumber} ${p.title} ${p.tags.join(' ')}`.toLowerCase().includes(q)
      )
      .slice(0, 6);

    return {
      topics: matchedTopics,
      patterns: matchedPatterns,
      problems: matchedProblems,
      total: matchedTopics.length + matchedPatterns.length + matchedProblems.length,
    };
  }, [searchQuery, topics, patterns, problems]);

  const renderNavContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full">
      <div
        className={`h-12 flex items-center border-b border-zinc-200 dark:border-[#1e2330] ${
          collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded bg-zinc-900 dark:bg-blue-600/90 flex items-center justify-center text-white shrink-0">
            <Terminal className="w-3.5 h-3.5" />
          </div>
          {!collapsed && (
            <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
              DSA Vault
            </span>
          )}
        </div>
        {!collapsed && (
          <button
            onClick={() => setSidebarCollapsed(true)}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="hidden lg:inline-flex p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-2 py-2.5 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setMobileMenuOpen(false);
              }}
              title={collapsed ? item.label : undefined}
              className={`relative w-full flex items-center ${
                collapsed ? 'justify-center px-2 py-2' : 'gap-2.5 px-2.5 py-1.5'
              } rounded-md text-[13px] transition-colors ${
                active
                  ? 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-900 dark:text-zinc-100 font-medium'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100/70 dark:hover:bg-white/[0.03] hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-blue-600 dark:bg-blue-500" />
              )}
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-400 dark:text-zinc-500'
                }`}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {collapsed && (
        <div className="p-2 border-t border-zinc-200 dark:border-[#1e2330] hidden lg:flex justify-center">
          <button
            onClick={() => setSidebarCollapsed(false)}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="p-1.5 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#fafafa] dark:bg-[#0d1017] text-zinc-900 dark:text-zinc-100 overflow-x-clip">
      {/* Desktop Collapsible Sidebar (hidden in immersive fullscreen) */}
      {!isImmersiveFullscreen && (
        <aside
          className={`hidden lg:block shrink-0 bg-white dark:bg-[#10131b] border-r border-zinc-200 dark:border-[#1e2330] sticky top-0 h-screen transition-[width] duration-200 ${
            sidebarCollapsed ? 'w-14' : 'w-56'
          }`}
        >
          {renderNavContent(sidebarCollapsed)}
        </aside>
      )}

      {/* Mobile Drawer */}
      {!isImmersiveFullscreen && mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-60 max-w-[80vw] bg-white dark:bg-[#10131b] h-full border-r border-zinc-200 dark:border-[#1e2330] z-10">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3 right-3 p-1 rounded text-zinc-500"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
            {renderNavContent(false)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Quiet Top Header (hidden in immersive fullscreen) */}
        {!isImmersiveFullscreen && (
          <header className="h-12 px-4 lg:px-6 border-b border-zinc-200 dark:border-[#1e2330] bg-white/80 dark:bg-[#0d1017]/85 backdrop-blur-xs sticky top-0 z-30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 max-w-lg relative">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded border border-zinc-200 dark:border-[#222733]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search topics, patterns, problems, or LC ID..."
                className="w-full pl-8 pr-7 py-1 rounded-md border border-zinc-200 dark:border-[#222733] bg-zinc-50 dark:bg-[#131720] text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-blue-500/60"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {searchFocused && searchResults && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-[#131720] border border-zinc-200 dark:border-[#222733] rounded-md shadow-lg overflow-hidden z-50 max-h-96 overflow-y-auto">
                  {searchResults.total === 0 ? (
                    <div className="p-3 text-xs text-zinc-500">
                      No results for "{searchQuery}".
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-100 dark:divide-[#1e2330]">
                      {searchResults.problems.length > 0 && (
                        <div className="p-1.5">
                          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                            Problems
                          </div>
                          {searchResults.problems.map((p) => (
                            <button
                              key={p.id}
                              onMouseDown={() => {
                                onOpenProblem(p.id);
                                setSearchFocused(false);
                              }}
                              className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-100 dark:hover:bg-white/[0.05] text-xs flex items-center justify-between"
                            >
                              <span>
                                <span className="font-mono text-zinc-400 mr-2">LC {p.lcNumber}</span>
                                <span className="font-medium">{p.title}</span>
                              </span>
                              <span className="text-[10px] font-mono text-zinc-400">{p.difficulty}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.patterns.length > 0 && (
                        <div className="p-1.5">
                          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                            Patterns
                          </div>
                          {searchResults.patterns.map((pat) => (
                            <button
                              key={pat.id}
                              onMouseDown={() => {
                                onOpenPattern(pat.id);
                                setSearchFocused(false);
                              }}
                              className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-100 dark:hover:bg-white/[0.05] text-xs flex items-center gap-2"
                            >
                              <Compass className="w-3.5 h-3.5 text-blue-500" />
                              <span className="font-medium">{pat.name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.topics.length > 0 && (
                        <div className="p-1.5">
                          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                            Roadmap Topics
                          </div>
                          {searchResults.topics.map((t) => (
                            <button
                              key={t.id}
                              onMouseDown={() => {
                                onOpenTopic(t.id);
                                setSearchFocused(false);
                              }}
                              className="w-full text-left px-2 py-1.5 rounded hover:bg-zinc-100 dark:hover:bg-white/[0.05] text-xs flex items-center gap-2"
                            >
                              <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
                              <span className="font-medium">{t.title}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={toggleTheme}
            title={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-[#222733] hover:bg-zinc-100 dark:hover:bg-white/[0.05] text-xs text-zinc-600 dark:text-zinc-300 transition-colors"
          >
            {settings.theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-zinc-500" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </header>
        )}

        {/* Main Workspace Container */}
        <main
          className={
            isImmersiveFullscreen
              ? 'flex-1 w-full min-w-0'
              : 'flex-1 px-4 py-4 lg:px-7 lg:py-5 max-w-[1520px] w-full mx-auto min-w-0'
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
};

import React from 'react';
import {
  LayoutDashboard,
  ShieldAlert,
  CloudRain,
  BarChart3,
  Database,
  BookOpen,
  Waves,
  Terminal,
  X,
} from 'lucide-react';
import { NavSectionId } from '../types/prediction';

export interface NavItem {
  id: NavSectionId;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    description: 'System & model summary',
    icon: LayoutDashboard,
  },
  {
    id: 'prediction',
    label: 'Flood Prediction',
    description: 'Real-time FastAPI inference',
    icon: ShieldAlert,
  },
  {
    id: 'weather',
    label: 'Weather Monitoring',
    description: 'Scheduled atmospheric module',
    icon: CloudRain,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    description: 'Dataset & model analytics',
    icon: BarChart3,
  },
  {
    id: 'historical',
    label: 'Historical Data',
    description: 'Scheduled dataset explorer',
    icon: Database,
  },
  {
    id: 'about',
    label: 'About Project',
    description: 'Specs & academic context',
    icon: BookOpen,
  },
];

interface SidebarProps {
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  apiEndpoint: string;
  onOpenApiSettings: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  apiEndpoint,
  onOpenApiSettings,
  mobileOpen,
  onCloseMobile,
}) => {
  const displayHost = apiEndpoint.replace(/^https?:\/\//, '').replace(/\/predict\/?$/, '');

  const handleNavClick = (section: NavSectionId) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#091326] border-r border-[#172847] text-slate-200 select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#172847] shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex items-center gap-3 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 rounded-lg"
        >
          <div className="w-9 h-9 rounded-lg bg-cyan-500/12 border border-cyan-400/25 flex items-center justify-center text-cyan-400 transition-colors duration-150 group-hover:bg-cyan-500/20">
            <Waves className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-base font-bold tracking-tight text-white whitespace-nowrap">
              FloodSense
            </span>
            <span className="block text-[11px] text-slate-400 whitespace-nowrap">
              Flood Monitoring Console
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#11203B] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Dashboard sections" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-medium text-slate-400 tracking-wide">
          Navigation
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${
                isActive
                  ? 'bg-blue-600/18 text-cyan-300 border border-cyan-400/30 shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-[#11203B]/90 border border-transparent'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors duration-150 ${
                  isActive ? 'text-cyan-400' : 'text-slate-400'
                }`}
              />
              <span className="text-sm font-medium whitespace-nowrap truncate">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Endpoint Reference */}
      <div className="p-3 border-t border-[#172847] shrink-0 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            onOpenApiSettings();
            onCloseMobile();
          }}
          className="w-full px-3 py-2.5 rounded-lg bg-[#0D1A33] hover:bg-[#122342] border border-[#1E355E] transition-colors duration-150 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-slate-300 font-medium">
            <span className="flex items-center gap-2 whitespace-nowrap">
              <Terminal className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              FastAPI Endpoint
            </span>
          </div>
          <div className="mt-1 text-xs font-mono text-cyan-300/90 truncate">
            {displayHost}
          </div>
        </button>

        <div className="px-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span>10 Stations</span>
          <span aria-hidden="true">·</span>
          <span>4,000 Records</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#020611]/75 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};

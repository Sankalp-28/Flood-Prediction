import React from 'react';
import { Menu, Terminal, ArrowUpRight } from 'lucide-react';
import { NavSectionId } from '../types/prediction';

interface HeaderProps {
  sectionTitle: string;
  activeSection: NavSectionId;
  onNavigate: (section: NavSectionId) => void;
  onOpenApiSettings: () => void;
  onOpenMobileMenu: () => void;
  apiEndpoint: string;
}

export const Header: React.FC<HeaderProps> = ({
  sectionTitle,
  activeSection,
  onNavigate,
  onOpenApiSettings,
  onOpenMobileMenu,
  apiEndpoint,
}) => {
  const shortHost = apiEndpoint.replace(/^https?:\/\//, '').replace(/\/predict\/?$/, '');

  return (
    <header className="sticky top-0 z-30 w-full h-16 bg-[#081224]/92 border-b border-[#172847] backdrop-blur-md">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left Zone: Mobile Trigger + Contextual Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#1E355E] bg-[#0D1A33] text-slate-200 hover:text-white hover:bg-[#132444] transition-colors duration-150 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('overview')}
              className="text-slate-400 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              FloodSense
            </button>
            <span className="text-slate-600 shrink-0" aria-hidden="true">
              /
            </span>
            <span className="font-semibold text-white truncate">
              {sectionTitle}
            </span>
          </nav>
        </div>

        {/* Right Zone: Endpoint Config & Quick Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenApiSettings}
            className="min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#0D1A33] hover:bg-[#132444] hover:text-white border border-[#1E355E] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
            title={`Active endpoint: ${apiEndpoint}`}
          >
            <Terminal className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="hidden sm:inline font-mono">{shortHost}</span>
            <span className="sm:hidden">Endpoint</span>
          </button>

          {activeSection !== 'prediction' && (
            <button
              type="button"
              onClick={() => onNavigate('prediction')}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
            >
              <span>Run Prediction</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

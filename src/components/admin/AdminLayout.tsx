import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Images,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  SearchCode,
  Shield,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import type { AdminSectionId } from './adminTypes';

interface NavItem {
  id: AdminSectionId;
  label: string;
  icon: typeof LayoutDashboard;
  badgeCount?: number;
  superAdminOnly?: boolean;
}

interface AdminLayoutProps {
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  newEnquiriesCount: number;
  pendingSupportCount: number;
  children: ReactNode;
}

export function AdminLayout({
  activeSection,
  onSelectSection,
  newEnquiriesCount,
  pendingSupportCount,
  children,
}: AdminLayoutProps) {
  const { adminProfile, isSuperAdmin, logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const allNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'enquiries',
      label: 'Enquiries',
      icon: Inbox,
      badgeCount: newEnquiriesCount,
    },
    {
      id: 'support',
      label: 'Support Requests',
      icon: LifeBuoy,
      badgeCount: pendingSupportCount,
    },
    { id: 'services', label: 'Services', icon: Wrench },
    { id: 'gallery', label: 'Gallery', icon: Images },
    { id: 'faqs', label: 'FAQs', icon: HelpCircle },
    { id: 'business', label: 'Business Settings', icon: Building2 },
    { id: 'seo', label: 'SEO Settings', icon: SearchCode },
    {
      id: 'admins',
      label: 'Admin Users',
      icon: Users,
      superAdminOnly: true,
    },
  ];
  const navItems = allNavItems.filter(
    (item) => !item.superAdminOnly || isSuperAdmin,
  );

  const activeLabel =
    navItems.find((i) => i.id === activeSection)?.label || 'Dashboard';

  const handleSelect = (id: AdminSectionId) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col bg-[#061A3A] text-white">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-4">
        {!collapsed && <BrandLogo variant="dark-bg" />}
        <button
          type="button"
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-blue-100 hover:bg-white/10 hover:text-white cursor-pointer ml-auto"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-blue-100 hover:bg-white/10 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Admin Panel Sections"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#087BFF] text-white shadow-sm'
                  : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>

              {!collapsed &&
                typeof item.badgeCount === 'number' &&
                item.badgeCount > 0 && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                      isActive
                        ? 'bg-white text-[#087BFF]'
                        : 'bg-[#F20D20] text-white'
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        {!collapsed && adminProfile && (
          <div className="rounded-xl bg-[#041229] border border-white/10 px-3 py-2.5">
            <p className="text-xs font-bold text-white truncate">
              {adminProfile.displayName}
            </p>
            <p className="text-[11px] text-blue-200/75 truncate">
              {adminProfile.email}
            </p>
            <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#3B99FF]">
              <Shield className="h-3 w-3" aria-hidden="true" />
              {adminProfile.role === 'super_admin' ? 'Super Admin' : 'Admin'}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => void logout()}
          title={collapsed ? 'Logout' : undefined}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#F20D20]/40 bg-[#F20D20]/15 hover:bg-[#F20D20] px-3 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F8FF] text-[#061A3A] flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-white/10 transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">
          {renderSidebarContent(sidebarCollapsed)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#041229]/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(false)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#DCE7F8] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin sidebar"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE7F8] bg-[#F4F8FF] text-[#061A3A] hover:border-[#087BFF] cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-[#061A3A] truncate">
                {activeLabel}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500">
                Prith Infotech – Sale and Service Admin Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE7F8] bg-[#F4F8FF] px-3.5 py-2 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] hover:text-[#087BFF] transition-colors"
            >
              <span>View Website</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

import { useState } from 'react';
import {
  CheckSquare,
  Globe,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  X,
} from 'lucide-react';

export function DashboardLayout({
  activeNav,
  onNavigate,
  searchInput,
  onSearchChange,
  onOpenCreate,
  pendingCount,
  healthStatus,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      key: 'overview',
      label: 'Tổng quan',
      icon: LayoutDashboard,
    },
    {
      key: 'tasks',
      label: 'Công việc',
      icon: CheckSquare,
      badge: pendingCount,
    },
  ];

  const handleNavClick = (key) => {
    onNavigate(key);
    setMobileOpen(false);
  };

  const statusBadge =
    healthStatus?.state === 'online'
      ? {
          dot: 'bg-emerald-500',
          text:
            healthStatus.database === 'connected'
              ? 'API & MongoDB sẵn sàng'
              : 'API trực tuyến',
          wrap: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
        }
      : healthStatus?.state === 'offline'
      ? {
          dot: 'bg-rose-500',
          text: 'Mất kết nối API',
          wrap: 'bg-rose-50 text-rose-700 border-rose-200/80',
        }
      : {
          dot: 'bg-amber-400 animate-pulse',
          text: 'Đang kiểm tra kết nối...',
          wrap: 'bg-slate-100 text-slate-600 border-slate-200',
        };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm">
            <CheckSquare className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-extrabold tracking-tight text-slate-900 leading-none">
              TaskFlow
            </p>
            <p className="mt-1 text-[11px] font-medium text-slate-500 leading-none">
              Quản lý công việc
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Đóng menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Không gian làm việc
        </p>
        <nav className="space-y-1" aria-label="Điều hướng chính">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item.key)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}
                  />
                  {item.label}
                </span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold leading-none ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer status info */}
      <div className="border-t border-slate-100 p-4 space-y-2.5">
        <div
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${statusBadge.wrap}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${statusBadge.dot}`} />
          <span className="truncate">{statusBadge.text}</span>
        </div>
        <div className="flex items-center gap-1.5 px-1 text-[11px] font-medium text-slate-500">
          <Globe className="h-3.5 w-3.5 text-slate-400" />
          <span>Múi giờ: Asia/Ho_Chi_Minh</span>
        </div>
        <p className="px-1 text-[10px] leading-relaxed text-slate-400">
          Bản demo môn học (chưa tích hợp xác thực người dùng).
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200/80">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] border-r border-slate-200 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Mở menu điều hướng"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeNav !== 'tasks' && e.target.value.trim()) {
                  onNavigate('tasks');
                }
              }}
              placeholder="Tìm kiếm theo tên công việc..."
              aria-label="Tìm kiếm theo tên công việc"
              className="h-10 w-full rounded-xl border border-slate-300 bg-slate-50/70 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 active:scale-[0.99] sm:px-4"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Thêm công việc</span>
              <span className="sm:hidden">Thêm</span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}


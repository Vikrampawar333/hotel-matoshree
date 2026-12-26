import React from 'react';
import {
  UtensilsCrossed,
  ChefHat,
  Receipt,
  IndianRupee,
  Users,
  QrCode,
  LayoutGrid,
  MapPin,
  Globe,
  RefreshCw,
  Plus,
  BarChart3,
  BookOpen,
  LogOut,
  PlayCircle
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGES } from '../i18n/translations';

export default function Navbar({
  activeTab,
  setActiveTab,
  stats,
  onQuickOrder,
  onOpenQRStandee,
  onOpenReserveTable,
  onLogout
}) {
  const { lang, setLang, t } = useLanguage();

  const tabs = [
    { id: 'overview', label: t.nav.overview, icon: ChefHat, badge: stats.pendingKdsOrders > 0 ? `${stats.pendingKdsOrders}` : null, alert: stats.pendingKdsOrders > 0 },
    { id: 'menu', label: t.nav.menuBuilder, icon: BookOpen, badge: null },
    { id: 'tables', label: t.nav.tables, icon: LayoutGrid, badge: `${stats.occupiedTables}/${stats.totalTables}` },
    { id: 'staff', label: t.nav.staff, icon: Users, badge: `${stats.staffCount || 0}` },
    { id: 'billing', label: t.nav.billing, icon: Receipt, badge: `₹${stats.totalSales}` },
    { id: 'reports', label: t.nav.reports, icon: BarChart3, badge: null },
    { id: 'pos', label: t.nav.pos, icon: UtensilsCrossed, badge: null },
    { id: 'video', label: t.nav.videoGuide, icon: PlayCircle, badge: null }
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:z-40 bg-[#231712] text-stone-100 border-r border-orange-950/40 shadow-xl">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('overview')}>
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 flex items-center justify-center shadow-lg shadow-orange-600/30 text-white font-black text-xl">
              M
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white">
                {t.brandName}<span className="text-amber-400">{t.brandSuffix}</span>
              </span>
              <span className="block w-fit text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/20 text-amber-300 border border-orange-400/30 mt-0.5">
                ADMIN PANEL
              </span>
            </div>
          </div>
          <p className="text-[11px] text-stone-400 mt-2.5 leading-relaxed">
            {t.brandTagline}
          </p>
        </div>

        <div className="mx-4 mt-4 p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
            <span className="truncate">{stats.restaurantName || 'Hotel Matoshree'}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-300 font-semibold">
            <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '4s' }} />
            <span>{t.topbar.liveSync}</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md shadow-orange-950/40'
                    : 'text-stone-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-stone-400'}`} />
                  <span className="truncate">{tab.label}</span>
                </div>
                {tab.badge && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                    tab.alert
                      ? 'bg-rose-500 text-white animate-pulse'
                      : isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-white/10 text-stone-300'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-1.5 text-[11px] text-stone-400 font-semibold">
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            {t.topbar.language}
          </div>
          <div className="grid grid-cols-3 gap-1.5 bg-black/30 p-1 rounded-xl border border-white/10">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                  lang === l.code ? 'bg-amber-500 text-stone-950 shadow-sm' : 'text-stone-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {l.short}
              </button>
            ))}
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="w-full py-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-stone-300 hover:text-rose-200 border border-white/10 text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t.portal.logout}
            </button>
          )}
        </div>
      </aside>

      {/* Top Bar */}
      <header className="sticky top-0 z-30 lg:pl-64 bg-white/95 backdrop-blur-xl border-b border-stone-200">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex lg:hidden items-center gap-2 cursor-pointer" onClick={() => setActiveTab('overview')}>
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white font-black text-sm">
                M
              </div>
              <span className="font-extrabold text-base text-stone-900">
                {t.brandName}<span className="text-orange-600">{t.brandSuffix}</span>
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-2.5 text-xs">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t.topbar.occupancy}:</span>
                <strong className="font-extrabold">{stats.occupiedTables}/{stats.totalTables}</strong>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-900 font-semibold">
                <IndianRupee className="w-3.5 h-3.5 text-orange-600" />
                <span>{t.topbar.todaySales}:</span>
                <strong className="font-extrabold">₹{stats.totalSales}</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex lg:hidden items-center bg-stone-100 p-0.5 rounded-lg border border-stone-200">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition ${
                    lang === l.code ? 'bg-orange-600 text-white' : 'text-stone-600'
                  }`}
                >
                  {l.short}
                </button>
              ))}
            </div>

            <button
              onClick={onOpenReserveTable}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 text-xs font-semibold transition"
            >
              <Users className="w-3.5 h-3.5 text-orange-600" />
              <span className="hidden sm:inline">{t.topbar.reserveTable}</span>
            </button>
            <button
              onClick={onOpenQRStandee}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-semibold transition"
            >
              <QrCode className="w-3.5 h-3.5 text-teal-600" />
              <span className="hidden sm:inline">{t.topbar.qrStandees}</span>
            </button>
            <button
              onClick={onQuickOrder}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-bold shadow-sm transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.topbar.newOrder}</span>
            </button>
            {onLogout && (
              <button
                onClick={onLogout}
                className="lg:hidden p-1.5 rounded-xl bg-stone-100 text-stone-600"
                title={t.portal.logout}
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <nav className="flex lg:hidden items-center gap-1.5 px-4 pb-2.5 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  isActive ? 'bg-[#231712] text-amber-300' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>
    </>
  );
}

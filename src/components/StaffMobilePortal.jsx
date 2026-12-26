import React, { useState } from 'react';
import {
  ChefHat,
  Clock,
  CheckCircle2,
  Flame,
  Utensils,
  Check,
  ArrowRight,
  LogOut,
  Receipt,
  KeyRound,
  UserCheck,
  Globe,
  RefreshCw
} from 'lucide-react';
import { api } from '../utils/apiClient';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGES } from '../i18n/translations';

export default function StaffMobilePortal({
  orders = [],
  bills = {},
  onAdvanceOrderStatus,
  onGoHome
}) {
  const { lang, setLang, t } = useLanguage();
  const [staffUser, setStaffUser] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('matoshree_staff_session');
        return saved ? JSON.parse(saved) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState('orders'); // 'orders' | 'bills'

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await api.staffLogin(username, pin);
      if (res?.staff) {
        setStaffUser(res.staff);
        localStorage.setItem('matoshree_staff_session', JSON.stringify(res.staff));
      }
    } catch (err) {
      setLoginError(err.message || 'Invalid Username or PIN');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setStaffUser(null);
    localStorage.removeItem('matoshree_staff_session');
  };

  // Staff Login Screen
  if (!staffUser) {
    return (
      <div className="min-h-screen bg-[#faf7f2] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white border border-stone-200 rounded-3xl shadow-xl overflow-hidden">
          <div className="p-6 bg-[#231712] text-white text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center font-black text-xl mx-auto">
              M
            </div>
            <h1 className="font-black text-lg">Hotel Matoshree</h1>
            <p className="text-xs text-amber-300 font-bold">{t.staffPortal.loginTitle}</p>
            <p className="text-[11px] text-stone-300">{t.staffPortal.loginSub}</p>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4 text-xs">
            <div className="flex justify-center gap-1 bg-stone-100 p-1 rounded-xl">
              {LANGUAGES.map((l) => (
                <button
                  type="button"
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition ${
                    lang === l.code ? 'bg-orange-600 text-white' : 'text-stone-600'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {loginError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold text-center">
                {loginError}
              </div>
            )}

            <div>
              <label className="font-bold text-stone-700 block mb-1">{t.portal.username}</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="chef / waiter / mobile"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
                required
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">{t.portal.pin}</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="PIN (e.g. 1234)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              {t.portal.loginBtn}
            </button>

            <div className="pt-2 border-t border-stone-100 text-[11px] text-stone-500 text-center space-y-1">
              <div>Default logins: <span className="font-mono font-bold text-stone-700">chef / 1234</span> or <span className="font-mono font-bold text-stone-700">waiter / 1234</span></div>
              {onGoHome && (
                <button type="button" onClick={onGoHome} className="text-orange-700 font-bold hover:underline">
                  ← Back to Portal Selection
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    );
  }

  const activeOrders = orders.filter(o => o.status !== 'served');
  const activeBillsList = Object.values(bills);

  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-900 pb-10">
      {/* Top Staff Mobile Header */}
      <header className="sticky top-0 z-30 bg-[#231712] text-white shadow-md">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center font-black shrink-0">
              <UserCheck className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm truncate">{staffUser.name} ({staffUser.role})</div>
              <div className="text-[10px] text-emerald-300 font-semibold flex items-center gap-1">
                <RefreshCw className="w-2.5 h-2.5 animate-spin" style={{ animationDuration: '4s' }} />
                Hotel Matoshree • {t.staffPortal.title}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex bg-black/30 p-0.5 rounded-lg border border-white/10">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  className={`px-2 py-1 rounded text-[10px] font-bold ${
                    lang === l.code ? 'bg-amber-500 text-stone-950' : 'text-stone-300'
                  }`}
                >
                  {l.short}
                </button>
              ))}
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-white/10 hover:bg-rose-500/30 text-white"
              title={t.portal.logout}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="max-w-3xl mx-auto px-4 pb-2.5 grid grid-cols-2 gap-2 text-xs font-bold">
          <button
            onClick={() => setActiveSubTab('orders')}
            className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition ${
              activeSubTab === 'orders' ? 'bg-amber-500 text-stone-950' : 'bg-white/10 text-stone-200'
            }`}
          >
            <ChefHat className="w-4 h-4" />
            <span>{t.staffPortal.pendingTab} ({activeOrders.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('bills')}
            className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition ${
              activeSubTab === 'bills' ? 'bg-amber-500 text-stone-950' : 'bg-white/10 text-stone-200'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>{t.staffPortal.billsTab} ({activeBillsList.length})</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 space-y-4">
        {activeSubTab === 'orders' ? (
          activeOrders.length === 0 ? (
            <div className="pune-card p-12 text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500" />
              <p className="text-sm font-bold text-stone-700">{t.staffPortal.noOrders}</p>
            </div>
          ) : (
            activeOrders.map((order) => (
              <div
                key={order.id}
                className={`bg-white rounded-2xl border-2 overflow-hidden shadow-sm ${
                  order.status === 'pending'
                    ? 'border-amber-400 ring-2 ring-amber-100'
                    : order.status === 'ready'
                      ? 'border-emerald-400'
                      : 'border-orange-300'
                }`}
              >
                <div className="p-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-base text-stone-900">{order.ticketNumber}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        order.status === 'pending'
                          ? 'bg-amber-100 text-amber-800 border-amber-300'
                          : order.status === 'ready'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-orange-100 text-orange-800 border-orange-300'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="text-xs text-stone-500 mt-1 flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      <span>{order.createdAt} • {order.guestName}</span>
                    </div>
                    {order.confirmedBy && (
                      <div className="text-[11px] font-bold text-emerald-700 mt-0.5">
                        {t.staffPortal.confirmedBy}: {order.confirmedBy}
                      </div>
                    )}
                  </div>

                  <span className="px-3 py-1.5 rounded-xl bg-[#231712] text-amber-300 text-xs font-black flex items-center gap-1 shrink-0">
                    <Utensils className="w-3.5 h-3.5" />
                    {order.tableNumber ? `Table ${order.tableNumber}` : 'Parcel'}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-2 text-sm">
                      <div className="flex items-start gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-orange-100 text-orange-800 font-black text-xs flex items-center justify-center shrink-0">
                          {it.qty}×
                        </span>
                        <div>
                          <div className="font-extrabold text-stone-900">{it.name}</div>
                          {it.specialInstructions && (
                            <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded mt-0.5 inline-block">
                              Note: {it.specialInstructions}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="font-bold text-stone-600 text-xs">₹{it.price * it.qty}</span>
                    </div>
                  ))}
                </div>

                {/* Big Staff Action Button */}
                <div className="p-3 bg-stone-50 border-t border-stone-200">
                  {order.status === 'pending' && (
                    <button
                      onClick={() =>
                        onAdvanceOrderStatus(
                          order.id,
                          'confirmed',
                          staffUser.name,
                          t.staffPortal.confirmedMsgDefault
                        )
                      }
                      className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-sm transition"
                    >
                      <Check className="w-5 h-5" />
                      {t.staffPortal.confirmOrder}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {order.status === 'confirmed' && (
                    <button
                      onClick={() => onAdvanceOrderStatus(order.id, 'preparing', staffUser.name)}
                      className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-sm flex items-center justify-center gap-2 transition"
                    >
                      <Flame className="w-5 h-5" />
                      {t.staffPortal.markPreparing}
                    </button>
                  )}

                  {order.status === 'preparing' && (
                    <button
                      onClick={() => onAdvanceOrderStatus(order.id, 'ready', staffUser.name)}
                      className="w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-black text-sm flex items-center justify-center gap-2 transition"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      {t.staffPortal.markReady}
                    </button>
                  )}

                  {order.status === 'ready' && (
                    <button
                      onClick={() => onAdvanceOrderStatus(order.id, 'served', staffUser.name)}
                      className="w-full py-3.5 rounded-xl bg-[#231712] hover:bg-stone-800 text-amber-300 font-black text-sm flex items-center justify-center gap-2 transition"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      {t.staffPortal.markServed}
                    </button>
                  )}
                </div>
              </div>
            ))
          )
        ) : (
          /* Staff Table Bills View (exact same bill shown to Customer & Admin) */
          <div className="space-y-3">
            {activeBillsList.length === 0 ? (
              <div className="pune-card p-12 text-center text-sm text-stone-500">
                {t.billing.noBills}
              </div>
            ) : (
              activeBillsList.map((bill) => (
                <div key={bill.billId} className="pune-card p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                    <div>
                      <div className="font-black text-sm text-stone-900">
                        {bill.tableNumber ? `Table ${bill.tableNumber}` : 'Parcel'} • {bill.billNumber}
                      </div>
                      <div className="text-xs text-stone-500">{bill.guestName}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-black text-orange-700">₹{bill.total}</div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        bill.status === 'settled' || bill.status === 'paid'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : bill.status === 'bill_requested'
                            ? 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse'
                            : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}>
                        {bill.status === 'settled'
                          ? t.billing.settledBadge
                          : bill.status === 'paid'
                            ? t.billing.paidBadge
                            : bill.status === 'bill_requested'
                              ? t.billing.requestedBadge
                              : t.billing.activeBadge}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1 text-xs">
                    {(bill.items || []).map((it) => (
                      <div key={it.id} className="flex justify-between text-stone-700">
                        <span>{it.description}</span>
                        <span className="font-bold">₹{it.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}

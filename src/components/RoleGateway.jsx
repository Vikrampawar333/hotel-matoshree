import React, { useState } from 'react';
import {
  ShieldCheck,
  Smartphone,
  QrCode,
  ArrowRight,
  KeyRound,
  UtensilsCrossed,
  PlayCircle
} from 'lucide-react';
import { api } from '../utils/apiClient';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGES } from '../i18n/translations';

export default function RoleGateway({ onAdminSuccess, onSelectStaffPortal, onSelectCustomerTable, onSelectVideoGuide }) {
  const { lang, setLang, t } = useLanguage();
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [username, setUsername] = useState('admin');
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);
    try {
      const res = await api.adminLogin(username, pin);
      if (res?.ok) {
        onAdminSuccess();
      }
    } catch (err) {
      setLoginError(err.message || 'Invalid Admin ID or Password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-900 flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl space-y-6">
        {/* Top Brand + Language Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#231712] text-white p-6 rounded-3xl shadow-xl">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center font-black text-2xl shadow-lg">
              M
            </div>
            <div>
              <h1 className="font-black text-xl sm:text-2xl tracking-tight">Hotel Matoshree</h1>
              <p className="text-xs text-amber-300 font-semibold">{t.portal.subtitle}</p>
            </div>
          </div>

          <div className="flex bg-black/30 p-1 rounded-xl border border-white/10">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  lang === l.code ? 'bg-amber-500 text-stone-950' : 'text-stone-300 hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* 1. Admin Card */}
          <div className="pune-card-elevated p-6 flex flex-col justify-between space-y-5 border-2 border-orange-200">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-700 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="font-black text-lg text-stone-900">{t.portal.adminCard}</h2>
              <p className="text-xs text-stone-600 leading-relaxed">{t.portal.adminDesc}</p>
            </div>

            {!showAdminLogin ? (
              <button
                onClick={() => setShowAdminLogin(true)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition"
              >
                <KeyRound className="w-4 h-4" />
                {t.portal.openAdmin}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <form onSubmit={handleAdminSubmit} className="space-y-2.5 text-xs pt-2 border-t border-stone-100">
                {loginError && (
                  <div className="p-2 rounded-lg bg-rose-50 text-rose-700 font-bold text-center">
                    {loginError}
                  </div>
                )}
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Admin ID (admin)"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900"
                  required
                />
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Password (matoshree123)"
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900"
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-extrabold transition"
                >
                  {t.portal.loginBtn}
                </button>
                <div className="text-[10px] text-stone-400 text-center">
                  ID: <span className="font-mono font-bold text-stone-600">admin</span> • Pass: <span className="font-mono font-bold text-stone-600">matoshree123</span>
                </div>
              </form>
            )}
          </div>

          {/* 2. Staff Mobile Card */}
          <div className="pune-card p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center">
                <Smartphone className="w-6 h-6" />
              </div>
              <h2 className="font-black text-lg text-stone-900">{t.portal.staffCard}</h2>
              <p className="text-xs text-stone-600 leading-relaxed">{t.portal.staffDesc}</p>
            </div>

            <button
              onClick={onSelectStaffPortal}
              className="w-full py-3 rounded-xl bg-[#231712] hover:bg-stone-800 text-amber-300 font-extrabold text-xs flex items-center justify-center gap-2 transition"
            >
              <Smartphone className="w-4 h-4" />
              {t.portal.openStaff}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 3. Customer Table QR Card */}
          <div className="pune-card p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <QrCode className="w-6 h-6" />
              </div>
              <h2 className="font-black text-lg text-stone-900">{t.portal.customerCard}</h2>
              <p className="text-xs text-stone-600 leading-relaxed">{t.portal.customerDesc}</p>
            </div>

            <button
              onClick={() => onSelectCustomerTable('T-01')}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 transition"
            >
              <UtensilsCrossed className="w-4 h-4" />
              {t.portal.openCustomer}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hindi Working Video Guide Banner */}
        {onSelectVideoGuide && (
          <div className="pune-card p-5 bg-gradient-to-r from-[#231712] to-[#3a241b] text-white border-none flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-amber-300 border border-orange-400/30 flex items-center justify-center shrink-0">
                <PlayCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm sm:text-base text-white">{t.videoGuide.title}</h3>
                <p className="text-xs text-stone-300 mt-0.5">{t.videoGuide.subtitle}</p>
              </div>
            </div>
            <button
              onClick={onSelectVideoGuide}
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs flex items-center gap-2 shadow-md transition shrink-0"
            >
              <PlayCircle className="w-4 h-4" />
              {t.videoGuide.watchBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

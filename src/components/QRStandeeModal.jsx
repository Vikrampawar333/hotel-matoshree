import React, { useState, useEffect } from 'react';
import {
  QrCode,
  X,
  Printer,
  Smartphone,
  Wifi,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Globe,
  ShieldCheck
} from 'lucide-react';
import { QRCodeSVG } from '../utils/qrHelper';
import { useLanguage } from '../i18n/LanguageContext';

export default function QRStandeeModal({
  isOpen,
  onClose,
  tables = [],
  initialTableNumber = null,
  initialMode = 'table',
  lanIp = '127.0.0.1'
}) {
  const { t } = useLanguage();
  const [selectedEntity, setSelectedEntity] = useState(
    tables.find(tb => tb.number === initialTableNumber) || tables[0] || { id: 't1', number: 'T-01', zone: 'Main Dining Hall', seats: 4 }
  );
  const [copied, setCopied] = useState(false);
  const [qrTab, setQrTab] = useState(initialMode); // 'table' | 'staff'

  const defaultHost =
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
      ? window.location.hostname
      : lanIp || '127.0.0.1';

  const [hostIp, setHostIp] = useState(defaultHost);

  useEffect(() => {
    if (initialTableNumber) {
      const found = tables.find(tb => tb.number === initialTableNumber);
      if (found) setSelectedEntity(found);
    }
  }, [initialTableNumber, tables]);

  useEffect(() => {
    if (initialMode) setQrTab(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
      lanIp &&
      lanIp !== '127.0.0.1'
    ) {
      setHostIp(lanIp);
    }
  }, [lanIp]);

  if (!isOpen) return null;

  const isCloudHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const port = typeof window !== 'undefined' ? window.location.port : '3000';
  const portSuffix = port ? `:${port}` : (isCloudHttps ? '' : ':3000');
  const tableNumber = selectedEntity?.number || 'T-01';
  const tableZone = selectedEntity?.zone || 'Main Dining Hall';

  const baseOrigin = isCloudHttps ? window.location.origin : `http://${hostIp}${portSuffix}`;
  const tableMenuUrl = `${baseOrigin}/?table=${tableNumber}`;
  const staffMobileUrl = `${baseOrigin}/?role=staff`;
  const activeUrl = qrTab === 'table' ? tableMenuUrl : staffMobileUrl;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(activeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm">
      <div className="w-full max-w-4xl bg-white border border-stone-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 bg-[#231712] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-amber-300 flex items-center justify-center border border-orange-400/30">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base">{t.qr.title}</h3>
              <p className="text-xs text-stone-300">{t.qr.subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs & Print Button */}
        <div className="flex flex-wrap items-center justify-between px-6 py-3 border-b border-stone-200 bg-stone-50 gap-3">
          <div className="flex bg-stone-200/70 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setQrTab('table')}
              className={`px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                qrTab === 'table' ? 'bg-white text-orange-700 shadow-sm' : 'text-stone-600'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              {t.qr.tableTab}
            </button>
            <button
              onClick={() => setQrTab('staff')}
              className={`px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                qrTab === 'staff' ? 'bg-white text-orange-700 shadow-sm' : 'text-stone-600'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.qr.staffTab}
            </button>
          </div>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-[#231712] hover:bg-stone-800 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.qr.printStandee}
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="md:col-span-5 space-y-4">
            {qrTab === 'table' ? (
              <>
                <label className="text-xs font-extrabold text-stone-600 uppercase tracking-wider block">
                  {t.qr.selectTable} ({tables.length})
                </label>
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {tables.map((item) => {
                    const isSelected = selectedEntity?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setSelectedEntity(item)}
                        className={`w-full p-3 rounded-xl border text-left transition flex items-center justify-between ${
                          isSelected
                            ? 'bg-orange-50 border-orange-400 text-stone-900 shadow-sm'
                            : 'bg-white border-stone-200 hover:border-stone-300 text-stone-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-xs ${
                            isSelected ? 'bg-orange-600 text-white' : 'bg-stone-100 text-stone-700'
                          }`}>
                            {item.number}
                          </div>
                          <div>
                            <div className="font-bold text-sm">{item.number}</div>
                            <div className="text-[11px] text-stone-500">{item.zone} • {item.seats} Seats</div>
                          </div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-orange-600" />}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 space-y-2 text-xs text-stone-700">
                <div className="font-extrabold text-orange-900 flex items-center gap-2 text-sm">
                  <ShieldCheck className="w-4 h-4 text-orange-600" />
                  {t.tables.staffMobileBanner}
                </div>
                <p className="leading-relaxed">{t.tables.staffMobileDesc}</p>
                <p className="text-[11px] text-stone-500">
                  Staff scan this QR on their mobile phone and log in using the Username & PIN created in Admin → Staff & Salary.
                </p>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-stone-700 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-teal-600" />
                  {t.qr.hostIpLabel}
                </span>
                <span className="text-[10px] font-mono text-stone-500">Port {port}</span>
              </div>
              <input
                type="text"
                value={hostIp}
                onChange={(e) => setHostIp(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono text-stone-900 focus:outline-none focus:border-orange-500"
              />
              <p className="text-[11px] text-stone-500 leading-tight">{t.qr.hostIpHint}</p>
            </div>
          </div>

          {/* Right Column: Printable QR Standee Card */}
          <div className="md:col-span-7 flex flex-col items-center justify-center bg-[#faf7f2] rounded-2xl border border-stone-200 p-6">
            <div className="w-[300px] bg-white border-2 border-orange-300 rounded-3xl p-6 text-center shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-600 via-amber-500 to-teal-600" />

              <div className="mb-3 pt-1">
                <div className="w-10 h-10 rounded-xl bg-[#231712] text-amber-300 font-black text-lg mx-auto flex items-center justify-center">
                  M
                </div>
                <h4 className="font-black text-stone-900 text-base mt-2">
                  Hotel Matoshree
                </h4>
                <p className="text-[10px] text-orange-700 font-bold uppercase tracking-wider">
                  {qrTab === 'table' ? 'Digital Menu & Services' : 'Staff Mobile Portal'}
                </p>
              </div>

              <div className="my-2 py-1 px-4 rounded-full bg-orange-50 border border-orange-200 inline-block">
                <span className="text-xs font-black text-orange-800 tracking-wider">
                  {qrTab === 'table' ? `TABLE ${tableNumber} • ${tableZone}` : 'STAFF LOGIN'}
                </span>
              </div>

              <div className="my-4 flex justify-center">
                <div className="p-3 bg-white rounded-2xl border-2 border-stone-200 shadow-sm">
                  <QRCodeSVG value={activeUrl} size={168} color="#1c1917" bgColor="#ffffff" />
                </div>
              </div>

              <div className="text-xs font-extrabold text-stone-900 flex items-center justify-center gap-1.5">
                <Smartphone className="w-4 h-4 text-orange-600" />
                {qrTab === 'table' ? t.qr.scanToOrder : t.qr.scanForStaff}
              </div>

              <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-center gap-1.5 text-[10px] text-stone-500">
                <Wifi className="w-3 h-3 text-teal-600" />
                <span>Wi-Fi: <strong className="text-stone-700">Hotel_Matoshree</strong></span>
              </div>
            </div>

            <div className="mt-4 w-full max-w-[320px] space-y-2">
              <div className="p-2.5 rounded-xl bg-white border border-stone-200 font-mono text-[11px] text-stone-700 truncate select-all">
                {activeUrl}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyLink}
                  className="flex-1 py-2 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? t.qr.copied : t.qr.copyLink}
                </button>
                <a
                  href={activeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t.qr.openMenu}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import {
  LayoutGrid,
  Users,
  Clock,
  Plus,
  CheckCircle2,
  Receipt,
  QrCode,
  Smartphone,
  ExternalLink,
  UtensilsCrossed,
  Trash2
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export default function TableFloorPlanView({
  tables,
  bills = {},
  onCreateTable,
  onDeleteTable,
  onSelectTableForOrder,
  onOpenBillForTable,
  onReserveTableModal,
  onOpenTableQR,
  onOpenStaffMobileQR,
  onOpenStaffView,
  lanIp = '127.0.0.1'
}) {
  const { t } = useLanguage();
  const [selectedZone, setSelectedZone] = useState('All');
  const [newTable, setNewTable] = useState({ number: '', zone: 'Main Dining Hall', seats: '4' });
  const [errorMsg, setErrorMsg] = useState('');

  const zones = ['All', 'Main Dining Hall', 'AC Family Hall', 'Garden Section', 'Terrace Dining'];

  const filteredTables = tables.filter(tbl =>
    selectedZone === 'All' || tbl.zone === selectedZone
  );

  const getTableRunningBill = (tableNumber) => {
    return Object.values(bills).find(
      b => b.tableNumber === tableNumber && b.status !== 'settled'
    );
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'occupied':
        return { label: t.tables.occupied, bg: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'reserved':
        return { label: t.tables.reserved, bg: 'bg-indigo-100 text-indigo-800 border-indigo-300' };
      default:
        return { label: t.tables.available, bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    }
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!newTable.number.trim()) return;
    try {
      await onCreateTable({
        number: newTable.number.trim().toUpperCase(),
        zone: newTable.zone,
        seats: parseInt(newTable.seats, 10) || 4
      });
      setNewTable({ number: '', zone: newTable.zone, seats: '4' });
    } catch (err) {
      setErrorMsg(err.message || 'Could not add table');
    }
  };

  const isCloudHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const port = typeof window !== 'undefined' ? window.location.port : '3000';
  const portSuffix = port ? `:${port}` : (isCloudHttps ? '' : ':3000');
  const host = typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
    ? window.location.hostname
    : (lanIp || '127.0.0.1');
  const staffMobileUrl = isCloudHttps
    ? `${window.location.origin}/?role=staff`
    : `http://${host}${portSuffix}/?role=staff`;

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-orange-100 text-orange-700">
              <LayoutGrid className="w-6 h-6" />
            </span>
            {t.tables.title}
          </h1>
          <p className="text-sm text-stone-500 mt-1">{t.tables.subtitle}</p>
        </div>

        <button
          onClick={onReserveTableModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          {t.topbar.reserveTable}
        </button>
      </div>

      {/* Add Table Form (Admin Creates Tables + Table Numbers) */}
      <form onSubmit={handleAddTable} className="pune-card p-4 flex flex-wrap items-end gap-3 text-xs">
        <div className="flex-1 min-w-[140px]">
          <label className="font-bold text-stone-600 block mb-1">{t.tables.addTableTitle}</label>
          <input
            type="text"
            value={newTable.number}
            onChange={(e) => setNewTable({ ...newTable, number: e.target.value })}
            placeholder={t.tables.tableNumPlaceholder}
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 font-bold uppercase focus:outline-none focus:border-orange-500"
            required
          />
        </div>
        <div className="min-w-[160px]">
          <label className="font-bold text-stone-600 block mb-1">Section</label>
          <select
            value={newTable.zone}
            onChange={(e) => setNewTable({ ...newTable, zone: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
          >
            {zones.filter(z => z !== 'All').map(z => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
        </div>
        <div className="w-24">
          <label className="font-bold text-stone-600 block mb-1">{t.tables.seatsPlaceholder}</label>
          <input
            type="number"
            min="1"
            max="20"
            value={newTable.seats}
            onChange={(e) => setNewTable({ ...newTable, seats: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-[#231712] hover:bg-stone-800 text-amber-300 font-bold flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          {t.tables.addTableBtn}
        </button>
        {errorMsg && <span className="text-rose-600 font-bold w-full">{errorMsg}</span>}
      </form>

      {/* Staff Mobile Panel Link & QR Banner */}
      <div className="pune-card p-4 bg-gradient-to-r from-[#231712] to-[#3a241b] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-none">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-orange-500/20 text-amber-300 border border-orange-400/30 shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-white">{t.tables.staffMobileBanner}</div>
            <div className="text-xs text-stone-300 mt-0.5">{t.tables.staffMobileDesc}</div>
            <div className="mt-1.5 inline-block px-2.5 py-1 rounded-lg bg-black/30 font-mono text-[11px] text-amber-300 select-all">
              {staffMobileUrl}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenStaffMobileQR}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-xs flex items-center gap-1.5 transition"
          >
            <QrCode className="w-4 h-4" />
            {t.qr.staffTab}
          </button>
          <button
            onClick={onOpenStaffView}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {t.tables.openStaffMobile}
          </button>
        </div>
      </div>

      {/* Zone Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-stone-200">
        {zones.map(zone => (
          <button
            key={zone}
            onClick={() => setSelectedZone(zone)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              selectedZone === zone
                ? 'bg-[#231712] text-amber-300 shadow-sm'
                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
            }`}
          >
            {zone === 'All' ? t.tables.allZones : zone}
          </button>
        ))}
      </div>

      {/* Table Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredTables.map(table => {
          const badge = getStatusBadge(table.status);
          const isOccupied = table.status === 'occupied';
          const runningBill = getTableRunningBill(table.number);
          const customerUrl = `/?table=${table.number}`;

          return (
            <div
              key={table.id}
              className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                isOccupied
                  ? 'bg-white border-amber-300 shadow-md ring-1 ring-amber-200'
                  : table.status === 'reserved'
                    ? 'bg-white border-indigo-200 shadow-sm'
                    : 'bg-white border-stone-200 hover:border-orange-300 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-sm border ${
                      isOccupied
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : table.status === 'reserved'
                          ? 'bg-indigo-100 text-indigo-900 border-indigo-300'
                          : 'bg-stone-100 text-stone-800 border-stone-200'
                    }`}>
                      {table.number}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-stone-800">{table.zone}</div>
                      <div className="text-[11px] text-stone-500 flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {table.seats} {t.tables.seats}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${badge.bg}`}>
                      {badge.label}
                    </span>
                    {!isOccupied && onDeleteTable && (
                      <button
                        onClick={() => onDeleteTable(table.id)}
                        className="p-1 rounded-lg text-stone-300 hover:text-rose-600 transition"
                        title="Delete Table"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 mb-4 min-h-[64px] flex flex-col justify-center">
                  {isOccupied ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-900 truncate">
                          {table.currentGuest || t.tables.guest}
                        </div>
                        <div className="text-[11px] text-amber-700 font-semibold flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          {table.elapsedMinutes} {t.tables.elapsed}
                        </div>
                      </div>
                      {runningBill && (
                        <div className="text-right shrink-0">
                          <div className="text-sm font-black text-orange-700">₹{runningBill.total}</div>
                          <div className="text-[10px] text-stone-500">{runningBill.items?.length || 0} items</div>
                        </div>
                      )}
                    </div>
                  ) : table.status === 'reserved' ? (
                    <div>
                      <div className="text-xs font-bold text-indigo-900 truncate">{table.currentGuest}</div>
                      <div className="text-[11px] text-indigo-600">{t.tables.reserved}</div>
                    </div>
                  ) : (
                    <div className="text-xs text-stone-500 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{t.tables.noGuest}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenTableQR(table)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold transition"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    {t.tables.tableQrBtn}
                  </button>
                  <a
                    href={customerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 text-xs font-bold transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {t.tables.openMobileMenu}
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onSelectTableForOrder(table)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition"
                  >
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                    {t.tables.orderAtCounter}
                  </button>
                  {isOccupied && (
                    <button
                      onClick={() => onOpenBillForTable(table)}
                      className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      {t.tables.viewBill}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

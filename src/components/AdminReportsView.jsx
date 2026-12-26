import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  IndianRupee,
  Receipt,
  Users,
  RefreshCw,
  UtensilsCrossed,
  CreditCard
} from 'lucide-react';
import { api } from '../utils/apiClient';
import { useLanguage } from '../i18n/LanguageContext';

export default function AdminReportsView({ orders = [], bills = {}, staffList = [] }) {
  const { t } = useLanguage();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getReportsSummary();
      setReport(data);
    } catch {
      // Fallback compute from local state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReport();
  }, [loadReport, orders.length, Object.keys(bills).length, staffList.length]);

  const rev = report?.revenue || {
    totalBilled: Object.values(bills).reduce((s, b) => s + (b.total || 0), 0),
    collected: 0,
    pending: 0,
    avgBillValue: 0,
    totalBills: Object.keys(bills).length,
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-orange-100 text-orange-700">
              <BarChart3 className="w-6 h-6" />
            </span>
            {t.adminReports.title}
          </h1>
          <p className="text-sm text-stone-500 mt-1">{t.adminReports.subtitle}</p>
        </div>

        <button
          onClick={loadReport}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 text-xs font-bold shadow-sm transition"
        >
          <RefreshCw className={`w-4 h-4 text-orange-600 ${loading ? 'animate-spin' : ''}`} />
          {t.adminReports.refresh}
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="pune-card p-5">
          <div className="text-xs font-bold text-stone-500 flex items-center gap-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-orange-600" />
            {t.adminReports.totalBilled}
          </div>
          <div className="text-2xl font-black text-stone-900 mt-1">₹{Math.round(rev.totalBilled).toLocaleString('en-IN')}</div>
        </div>
        <div className="pune-card p-5 bg-emerald-50/40 border-emerald-200">
          <div className="text-xs font-bold text-emerald-800">{t.adminReports.collected}</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">₹{Math.round(rev.collected).toLocaleString('en-IN')}</div>
        </div>
        <div className="pune-card p-5 bg-amber-50/40 border-amber-200">
          <div className="text-xs font-bold text-amber-800">{t.adminReports.pendingPay}</div>
          <div className="text-2xl font-black text-amber-700 mt-1">₹{Math.round(rev.pending).toLocaleString('en-IN')}</div>
        </div>
        <div className="pune-card p-5">
          <div className="text-xs font-bold text-stone-500 flex items-center gap-1.5">
            <Receipt className="w-3.5 h-3.5 text-teal-600" />
            {t.adminReports.totalOrders}
          </div>
          <div className="text-2xl font-black text-stone-900 mt-1">{report?.orders?.totalOrders ?? orders.length}</div>
        </div>
        <div className="pune-card p-5">
          <div className="text-xs font-bold text-stone-500 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-600" />
            {t.adminReports.staffPayroll}
          </div>
          <div className="text-2xl font-black text-stone-900 mt-1">
            ₹{Math.round(report?.staffSummary?.totalNetPayable ?? staffList.reduce((s, x) => s + (x.netSalary || 0), 0)).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Top Dishes */}
        <div className="pune-card p-5 space-y-3">
          <h2 className="font-extrabold text-sm text-stone-900 flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-orange-600" />
            {t.adminReports.topDishes}
          </h2>
          {(!report?.topDishes || report.topDishes.length === 0) ? (
            <p className="text-xs text-stone-400 py-6 text-center">No order data yet</p>
          ) : (
            <div className="space-y-2 text-xs">
              {report.topDishes.map((d) => (
                <div key={d.name} className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                  <div>
                    <div className="font-bold text-stone-900">{d.name}</div>
                    <div className="text-[11px] text-stone-500">{d.qty} ordered</div>
                  </div>
                  <span className="font-black text-orange-700">₹{d.revenue}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Table-wise Sales */}
        <div className="pune-card p-5 space-y-3">
          <h2 className="font-extrabold text-sm text-stone-900 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-teal-600" />
            {t.adminReports.tableSales}
          </h2>
          {(!report?.tableBreakdown || report.tableBreakdown.length === 0) ? (
            <p className="text-xs text-stone-400 py-6 text-center">No table bills yet</p>
          ) : (
            <div className="space-y-2 text-xs">
              {report.tableBreakdown.map((tb) => (
                <div key={tb.table} className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                  <div>
                    <div className="font-bold text-stone-900">{tb.table}</div>
                    <div className="text-[11px] text-stone-500">{tb.orders} bill(s)</div>
                  </div>
                  <span className="font-black text-stone-900">₹{tb.revenue}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment Mode Split */}
        <div className="pune-card p-5 space-y-3">
          <h2 className="font-extrabold text-sm text-stone-900 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            {t.adminReports.paymentSplit}
          </h2>
          {(!report?.paymentModes || report.paymentModes.length === 0) ? (
            <p className="text-xs text-stone-400 py-6 text-center">No payments recorded yet</p>
          ) : (
            <div className="space-y-2 text-xs">
              {report.paymentModes.map((pm) => (
                <div key={pm.method} className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                  <span className="font-bold text-stone-900">{pm.method}</span>
                  <span className="font-black text-emerald-700">₹{pm.amount}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

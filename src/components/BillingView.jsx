import React, { useState, useEffect } from 'react';
import {
  Receipt,
  CreditCard,
  Printer,
  CheckCircle,
  User,
  Percent,
  QrCode,
  Banknote,
  UtensilsCrossed
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export default function BillingView({
  bills,
  focusedTableNumber = null,
  onRecordPayment,
  onApplyDiscount,
  onSettleBill
}) {
  const { t } = useLanguage();
  const billList = Object.values(bills);
  const [selectedBillId, setSelectedBillId] = useState(billList[0]?.billId || null);

  // If user clicked "View Bill" from a specific table, auto-select its active bill
  useEffect(() => {
    if (focusedTableNumber) {
      const match = billList.find(
        b => b.tableNumber === focusedTableNumber && b.status !== 'settled'
      );
      if (match) setSelectedBillId(match.billId);
    }
  }, [focusedTableNumber, billList.length]);

  // Keep selection valid as new bills arrive
  useEffect(() => {
    if ((!selectedBillId || !bills[selectedBillId]) && billList.length > 0) {
      setSelectedBillId(billList[0].billId);
    }
  }, [billList.length, selectedBillId, bills]);

  const activeBill = (selectedBillId && bills[selectedBillId]) || billList[0];

  const totalCharges = activeBill ? activeBill.total : 0;
  const totalPaid = activeBill?.payments ? activeBill.payments.reduce((sum, p) => sum + p.amount, 0) : 0;
  const balanceDue = Math.max(0, Math.round((totalCharges - totalPaid) * 100) / 100);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-orange-100 text-orange-700">
              <Receipt className="w-6 h-6" />
            </span>
            {t.billing.title}
          </h1>
          <p className="text-sm text-stone-500 mt-1">{t.billing.subtitle}</p>
        </div>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 text-xs font-bold shadow-sm transition"
        >
          <Printer className="w-4 h-4 text-orange-600" />
          {t.billing.printReceipt}
        </button>
      </div>

      {billList.length === 0 ? (
        <div className="pune-card p-14 text-center space-y-2">
          <Receipt className="w-12 h-12 mx-auto text-stone-300" />
          <p className="text-sm font-bold text-stone-600">{t.billing.noBills}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Bills List */}
          <div className="space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
              {t.billing.activeBills} ({billList.length})
            </div>

            {billList.map(bill => {
              const isSelected = activeBill?.billId === bill.billId;
              const paid = bill.payments ? bill.payments.reduce((s, p) => s + p.amount, 0) : 0;
              const due = Math.max(0, bill.total - paid);
              const isSettled = bill.status === 'settled';
              const isPaid = bill.status === 'paid' || due === 0;

              return (
                <div
                  key={bill.billId}
                  onClick={() => setSelectedBillId(bill.billId)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-white border-orange-500 shadow-md ring-1 ring-orange-200'
                      : 'bg-white border-stone-200 hover:border-orange-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-extrabold text-sm text-stone-900">
                      {bill.tableNumber ? `Table ${bill.tableNumber}` : 'Parcel'} • {bill.billNumber}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      isSettled
                        ? 'bg-stone-100 text-stone-700 border-stone-300'
                        : isPaid
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                    }`}>
                      {isSettled ? t.billing.settledBadge : isPaid ? t.billing.paidBadge : t.billing.activeBadge}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-stone-600">
                    <span className="flex items-center gap-1 font-medium">
                      <User className="w-3.5 h-3.5 text-stone-400" />
                      {bill.guestName || 'Guest'}
                    </span>
                    <span className="font-black text-stone-900 text-sm">₹{bill.total}</span>
                  </div>

                  <div className="text-[11px] text-stone-500 mt-1 line-clamp-1">
                    {(bill.items || []).map(i => i.description).join(', ')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Detailed Invoice */}
          <div className="lg:col-span-2">
            {!activeBill ? (
              <div className="pune-card p-12 text-center text-stone-400 text-sm">
                {t.billing.selectBill}
              </div>
            ) : (
              <div className="pune-card-elevated p-6 space-y-6">
                {/* Invoice Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-4">
                  <div>
                    <div className="text-xs font-bold text-orange-700 uppercase tracking-wider">
                      Hotel Matoshree
                    </div>
                    <h2 className="text-xl font-black text-stone-900 mt-0.5">{activeBill.billNumber}</h2>
                    <div className="text-xs text-stone-500 mt-1">
                      {t.billing.gstin} • CGST (2.5%) + SGST (2.5%)
                    </div>
                  </div>

                  <div className="text-right text-xs">
                    <div className="font-bold text-stone-900">{activeBill.guestName}</div>
                    <div className="text-stone-500">{activeBill.guestPhone || '+91 —'}</div>
                    <div className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#231712] text-amber-300 font-bold">
                      <UtensilsCrossed className="w-3 h-3" />
                      {activeBill.tableNumber ? `Table ${activeBill.tableNumber}` : 'Parcel'}
                    </div>
                  </div>
                </div>

                {/* Line Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 text-stone-500 uppercase text-[11px]">
                        <th className="text-left py-2 font-bold">{t.billing.itemDesc}</th>
                        <th className="text-center py-2 font-bold">{t.billing.qty}</th>
                        <th className="text-right py-2 font-bold">{t.billing.rate}</th>
                        <th className="text-right py-2 font-bold">{t.billing.amount}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {(activeBill.items || []).map((item) => (
                        <tr key={item.id}>
                          <td className="py-2.5 font-semibold text-stone-900">{item.description}</td>
                          <td className="py-2.5 text-center text-stone-600">{item.qty}</td>
                          <td className="py-2.5 text-right text-stone-600">₹{item.rate}</td>
                          <td className="py-2.5 text-right font-bold text-stone-900">₹{item.amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Summary Breakdown */}
                <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-2 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>{t.pos.subtotal}</span>
                    <span className="font-bold text-stone-900">₹{activeBill.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>CGST (2.5%) + SGST (2.5%)</span>
                    <span className="font-bold text-stone-900">₹{activeBill.tax}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>{t.pos.serviceCharge}</span>
                    <span className="font-bold text-stone-900">₹{activeBill.serviceCharge}</span>
                  </div>
                  {activeBill.discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>{t.billing.discount}</span>
                      <span>-₹{activeBill.discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-black text-stone-900 pt-2 border-t border-stone-200">
                    <span>{t.pos.totalPayable}</span>
                    <span className="text-orange-700">₹{activeBill.total}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-stone-500">
                    <span>Balance Due</span>
                    <span className={balanceDue > 0 ? 'text-rose-600' : 'text-emerald-600'}>₹{balanceDue}</span>
                  </div>
                </div>

                {/* Settlement Actions */}
                {balanceDue > 0 ? (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => onApplyDiscount(activeBill.billId, (activeBill.discount || 0) + 50)}
                      className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
                    >
                      <Percent className="w-3.5 h-3.5 text-orange-600" />
                      {t.billing.applyDiscount}
                    </button>
                    <button
                      onClick={() => onRecordPayment(activeBill.billId, balanceDue, 'UPI / QR')}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition"
                    >
                      <QrCode className="w-4 h-4" />
                      {t.billing.recordUpi} (₹{balanceDue})
                    </button>
                    <button
                      onClick={() => onRecordPayment(activeBill.billId, balanceDue, 'Cash')}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
                    >
                      <Banknote className="w-4 h-4" />
                      {t.billing.recordCash}
                    </button>
                    <button
                      onClick={() => onRecordPayment(activeBill.billId, balanceDue, 'Card')}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold transition"
                    >
                      <CreditCard className="w-4 h-4" />
                      {t.billing.recordCard}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold">
                      <CheckCircle className="w-5 h-5 text-emerald-600" />
                      {t.billing.paidBadge}
                    </div>
                    {activeBill.status !== 'settled' && (
                      <button
                        onClick={() => onSettleBill(activeBill.billId)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
                      >
                        {t.billing.clearTable}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

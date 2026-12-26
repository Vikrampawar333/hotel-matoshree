import React, { useState } from 'react';
import {
  Users,
  Plus,
  Trash2,
  CheckCircle2,
  IndianRupee,
  KeyRound,
  Phone,
  Briefcase
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export default function AdminStaffView({
  staffList = [],
  onCreateStaff,
  onUpdateStaff,
  onPaySalary,
  onDeleteStaff
}) {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    name: '',
    role: 'Waiter',
    phone: '',
    username: '',
    pin: '1234',
    monthlySalary: '15000'
  });
  const [errorMsg, setErrorMsg] = useState('');

  const handleAddStaff = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!form.name.trim() || !form.username.trim() || !form.pin.trim()) return;
    try {
      await onCreateStaff({
        name: form.name.trim(),
        role: form.role,
        phone: form.phone.trim(),
        username: form.username.trim().toLowerCase(),
        pin: form.pin.trim(),
        monthlySalary: parseFloat(form.monthlySalary) || 12000
      });
      setForm({
        name: '',
        role: 'Waiter',
        phone: '',
        username: '',
        pin: '1234',
        monthlySalary: '15000'
      });
    } catch (err) {
      setErrorMsg(err.message || 'Could not create staff');
    }
  };

  const totalPayroll = staffList.reduce((sum, s) => sum + (s.netSalary || 0), 0);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-orange-100 text-orange-700">
              <Users className="w-6 h-6" />
            </span>
            {t.adminStaff.title}
          </h1>
          <p className="text-sm text-stone-500 mt-1">{t.adminStaff.subtitle}</p>
        </div>

        <div className="pune-card px-4 py-2.5 flex items-center gap-2 text-xs">
          <IndianRupee className="w-4 h-4 text-orange-600" />
          <span className="text-stone-500 font-semibold">{t.adminStaff.netSalary}:</span>
          <strong className="text-base font-black text-stone-900">₹{Math.round(totalPayroll).toLocaleString('en-IN')}</strong>
        </div>
      </div>

      {/* Add New Staff Form */}
      <form onSubmit={handleAddStaff} className="pune-card-elevated p-5 space-y-4">
        <h2 className="font-extrabold text-sm text-stone-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-orange-600" />
          {t.adminStaff.addStaff}
        </h2>

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
          <div>
            <label className="font-bold text-stone-600 block mb-1">{t.adminStaff.name}</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Mahesh Kale"
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
              required
            />
          </div>
          <div>
            <label className="font-bold text-stone-600 block mb-1">{t.adminStaff.role}</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
            >
              <option value="Chef">Chef</option>
              <option value="Waiter">Waiter</option>
              <option value="Captain">Captain</option>
              <option value="Kitchen Helper">Kitchen Helper</option>
              <option value="Cashier">Cashier</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-stone-600 block mb-1">{t.adminStaff.phone}</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="9822012345"
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
              required
            />
          </div>
          <div>
            <label className="font-bold text-stone-600 block mb-1">{t.adminStaff.username}</label>
            <input
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="mahesh"
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
              required
            />
          </div>
          <div>
            <label className="font-bold text-stone-600 block mb-1">{t.adminStaff.pin}</label>
            <input
              type="text"
              value={form.pin}
              onChange={(e) => setForm({ ...form, pin: e.target.value })}
              placeholder="1234"
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
              required
            />
          </div>
          <div>
            <label className="font-bold text-stone-600 block mb-1">{t.adminStaff.monthlySalary}</label>
            <input
              type="number"
              min="0"
              value={form.monthlySalary}
              onChange={(e) => setForm({ ...form, monthlySalary: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
              required
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            {t.adminStaff.createBtn}
          </button>
        </div>
      </form>

      {/* Staff Salary & Login Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {staffList.map((s) => (
          <div key={s.id} className="pune-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-black text-base text-stone-900">{s.name}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-700 border border-stone-200 inline-flex items-center gap-1">
                    <Briefcase className="w-3 h-3 text-orange-600" />
                    {s.role}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 mt-1">
                  <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {s.phone}</span>
                  <span className="flex items-center gap-1 font-mono bg-stone-100 px-2 py-0.5 rounded text-stone-800">
                    <KeyRound className="w-3 h-3 text-teal-600" /> {s.username} / PIN: {s.pin}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  s.salaryPaid
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : 'bg-amber-100 text-amber-800 border-amber-200'
                }`}>
                  {s.salaryPaid ? t.adminStaff.paidBadge : t.adminStaff.unpaidBadge}
                </span>
                <button
                  onClick={() => onDeleteStaff(s.id)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Salary Counter Inputs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-stone-50 p-3 rounded-xl border border-stone-200 text-xs">
              <div>
                <label className="text-[10px] font-bold text-stone-500 block mb-1">{t.adminStaff.daysPresent}</label>
                <input
                  type="number"
                  min="0"
                  max="31"
                  value={s.daysPresent}
                  onChange={(e) => onUpdateStaff(s.id, { daysPresent: parseInt(e.target.value, 10) || 0, salaryPaid: false })}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 font-bold text-stone-900"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-stone-500 block mb-1">{t.adminStaff.halfDays}</label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={s.halfDays}
                  onChange={(e) => onUpdateStaff(s.id, { halfDays: parseInt(e.target.value, 10) || 0, salaryPaid: false })}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 font-bold text-stone-900"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-stone-500 block mb-1">{t.adminStaff.bonus}</label>
                <input
                  type="number"
                  min="0"
                  value={s.bonus}
                  onChange={(e) => onUpdateStaff(s.id, { bonus: parseFloat(e.target.value) || 0, salaryPaid: false })}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 font-bold text-emerald-700"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-stone-500 block mb-1">{t.adminStaff.advance}</label>
                <input
                  type="number"
                  min="0"
                  value={s.advanceDeduction}
                  onChange={(e) => onUpdateStaff(s.id, { advanceDeduction: parseFloat(e.target.value) || 0, salaryPaid: false })}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 font-bold text-rose-700"
                />
              </div>
            </div>

            {/* Salary Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-xs">
                <span className="text-stone-500">Base: ₹{s.monthlySalary?.toLocaleString('en-IN')}/mo • </span>
                <span className="font-bold text-stone-700">{t.adminStaff.netSalary}: </span>
                <strong className="text-base font-black text-orange-700">₹{Math.round(s.netSalary || 0).toLocaleString('en-IN')}</strong>
              </div>

              {!s.salaryPaid ? (
                <button
                  onClick={() => onPaySalary(s.id)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {t.adminStaff.paySalary}
                </button>
              ) : (
                <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Paid {s.lastPaidDate || ''}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

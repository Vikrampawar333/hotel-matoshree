import React, { useState } from 'react';
import {
  UtensilsCrossed,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  BellRing
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export default function AdminMenuView({
  menuItems = [],
  onCreateMenuItem,
  onToggleAvailability,
  onDeleteMenuItem
}) {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    itemType: 'menu',
    name: '',
    category: 'Maharashtrian Specials',
    price: '',
    prepTime: '10',
    dietary: 'veg',
    description: ''
  });
  const [filterType, setFilterType] = useState('all'); // 'all' | 'menu' | 'service'
  const [saving, setSaving] = useState(false);

  const categories = [
    'Maharashtrian Specials',
    'Thali & Mains',
    'Starters',
    'Beverages & Desserts',
    'Table Services'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.price === '') return;
    setSaving(true);
    try {
      await onCreateMenuItem({
        name: form.name.trim(),
        category: form.itemType === 'service' ? 'Table Services' : form.category,
        itemType: form.itemType,
        price: parseFloat(form.price) || 0,
        prepTime: parseInt(form.prepTime, 10) || 10,
        dietary: form.itemType === 'service' ? 'service' : form.dietary,
        description: form.description.trim(),
        isAvailable: true
      });
      setForm({
        itemType: 'menu',
        name: '',
        category: 'Maharashtrian Specials',
        price: '',
        prepTime: '10',
        dietary: 'veg',
        description: ''
      });
    } finally {
      setSaving(false);
    }
  };

  const visibleItems = menuItems.filter(m =>
    filterType === 'all' ? true : (m.itemType || 'menu') === filterType
  );

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-orange-100 text-orange-700">
            <UtensilsCrossed className="w-6 h-6" />
          </span>
          {t.adminMenu.title}
        </h1>
        <p className="text-sm text-stone-500 mt-1">{t.adminMenu.subtitle}</p>
      </div>

      {/* Add Dish or Table Service Form */}
      <form onSubmit={handleSubmit} className="pune-card-elevated p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-extrabold text-sm text-stone-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-orange-600" />
            {t.adminMenu.addTitle}
          </h2>
          <div className="flex bg-stone-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setForm({ ...form, itemType: 'menu', category: 'Maharashtrian Specials' })}
              className={`px-3 py-1.5 rounded-lg transition ${
                form.itemType === 'menu' ? 'bg-white text-orange-700 shadow-sm' : 'text-stone-600'
              }`}
            >
              {t.adminMenu.typeMenu}
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, itemType: 'service', category: 'Table Services', prepTime: '2' })}
              className={`px-3 py-1.5 rounded-lg transition ${
                form.itemType === 'service' ? 'bg-white text-teal-700 shadow-sm' : 'text-stone-600'
              }`}
            >
              {t.adminMenu.typeService}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div className="lg:col-span-2">
            <label className="font-bold text-stone-600 block mb-1">{t.adminMenu.nameLabel}</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={form.itemType === 'service' ? 'e.g. Hot Water / Extra Towel' : 'e.g. Butter Chicken & Roti'}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
              required
            />
          </div>

          {form.itemType === 'menu' && (
            <div>
              <label className="font-bold text-stone-600 block mb-1">{t.adminMenu.categoryLabel}</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
              >
                {categories.filter(c => c !== 'Table Services').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="font-bold text-stone-600 block mb-1">{t.adminMenu.priceLabel}</label>
            <input
              type="number"
              min="0"
              step="1"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="180"
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
              required
            />
          </div>

          {form.itemType === 'menu' && (
            <div>
              <label className="font-bold text-stone-600 block mb-1">{t.adminMenu.dietaryLabel}</label>
              <select
                value={form.dietary}
                onChange={(e) => setForm({ ...form, dietary: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
              >
                <option value="veg">Pure Veg</option>
                <option value="non-veg">Non-Veg</option>
                <option value="beverage">Beverage / Dessert</option>
              </select>
            </div>
          )}

          <div>
            <label className="font-bold text-stone-600 block mb-1">{t.adminMenu.prepLabel}</label>
            <input
              type="number"
              min="1"
              value={form.prepTime}
              onChange={(e) => setForm({ ...form, prepTime: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1 text-xs">
            <label className="font-bold text-stone-600 block mb-1">{t.adminMenu.descLabel}</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short description shown to customers..."
              className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            {t.adminMenu.addBtn}
          </button>
        </div>
      </form>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 text-xs font-bold">
        {[
          { id: 'all', label: `All (${menuItems.length})` },
          { id: 'menu', label: `${t.customer.foodMenuTab} (${menuItems.filter(m => (m.itemType || 'menu') === 'menu').length})` },
          { id: 'service', label: `${t.customer.servicesTab} (${menuItems.filter(m => m.itemType === 'service').length})` },
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilterType(f.id)}
            className={`px-3.5 py-2 rounded-xl transition ${
              filterType === f.id ? 'bg-[#231712] text-amber-300' : 'bg-white text-stone-600 border border-stone-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Menu & Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleItems.map((item) => {
          const isService = item.itemType === 'service';
          const isAvail = item.isAvailable !== false;
          return (
            <div key={item.id} className={`pune-card p-4 flex flex-col justify-between space-y-3 ${!isAvail ? 'opacity-65 bg-stone-50' : ''}`}>
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    isService
                      ? 'bg-teal-50 text-teal-800 border-teal-200'
                      : item.dietary === 'non-veg'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}>
                    {isService ? (
                      <span className="inline-flex items-center gap-1"><BellRing className="w-2.5 h-2.5" /> SERVICE</span>
                    ) : item.category}
                  </span>
                  <span className="font-black text-base text-orange-700">
                    {item.price > 0 ? `₹${item.price}` : 'FREE'}
                  </span>
                </div>
                <h3 className="font-extrabold text-sm text-stone-900">{item.name}</h3>
                {item.description && (
                  <p className="text-[11px] text-stone-500 mt-1 line-clamp-2">{item.description}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-100">
                <button
                  onClick={() => onToggleAvailability(item.id, !isAvail)}
                  className={`flex-1 py-1.5 px-3 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 transition ${
                    isAvail
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  {isAvail ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  {isAvail ? t.adminMenu.available : t.adminMenu.unavailable}
                </button>
                <button
                  onClick={() => onDeleteMenuItem(item.id)}
                  className="p-2 rounded-xl bg-stone-100 hover:bg-rose-100 text-stone-500 hover:text-rose-700 transition"
                  title={t.adminMenu.deleteBtn}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

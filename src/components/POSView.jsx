import React, { useState, useEffect } from 'react';
import {
  UtensilsCrossed,
  Clock,
  Plus,
  Minus,
  Trash2,
  Search,
  ShoppingBag,
  Send,
  User,
  Phone,
  Flame,
  Leaf,
  QrCode
} from 'lucide-react';
import { soundFX } from '../utils/audio';
import { useLanguage } from '../i18n/LanguageContext';

export default function POSView({
  tables,
  menuItems,
  initialTable = null,
  onPlaceOrder,
  onOpenTableQR
}) {
  const { t } = useLanguage();
  const [selectedTable, setSelectedTable] = useState(initialTable || tables[0]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [dietFilter, setDietFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);

  const [orderType, setOrderType] = useState('dine-in');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');

  useEffect(() => {
    if (initialTable) setSelectedTable(initialTable);
  }, [initialTable]);

  const categories = ['All', ...Array.from(new Set(menuItems.map(m => m.category)))];

  const filteredMenu = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesDiet = dietFilter === 'all' ||
      (dietFilter === 'veg' ? (item.dietary === 'veg' || item.dietary === 'beverage') : item.dietary === 'non-veg');
    const matchesSearch = searchQuery === '' ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesDiet && matchesSearch;
  });

  const addToCart = (item) => {
    soundFX.playScanBeep();
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1, instructions: '' }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = i.qty + delta;
        return newQty > 0 ? { ...i, qty: newQty } : null;
      }
      return i;
    }).filter(Boolean));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const updateNote = (id, instructions) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, instructions } : i));
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const tax = Math.round(cartSubtotal * 0.05 * 100) / 100;
  const serviceCharge = orderType === 'dine-in' ? Math.round(cartSubtotal * 0.05 * 100) / 100 : 0.0;
  const cartTotal = Math.round((cartSubtotal + tax + serviceCharge) * 100) / 100;

  const handleFireOrder = async () => {
    if (cart.length === 0) return;
    soundFX.playOrderChime();

    const customerName = guestName.trim()
      ? guestName.trim()
      : (orderType === 'dine-in' && selectedTable ? `Table ${selectedTable.number} Guest` : 'Counter Parcel');

    const newOrder = {
      type: orderType,
      tableNumber: orderType === 'dine-in' && selectedTable ? selectedTable.number : null,
      guestName: customerName,
      guestPhone: guestPhone.trim() || null,
      items: cart.map(i => ({
        id: i.id,
        name: i.name,
        qty: i.qty,
        price: i.price,
        specialInstructions: i.instructions || ''
      })),
      total: cartTotal,
      tax,
      serviceCharge,
      source: 'pos_counter'
    };

    await onPlaceOrder(newOrder, orderType === 'dine-in' ? selectedTable?.id : null);
    setCart([]);
    setGuestName('');
    setGuestPhone('');
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-orange-100 text-orange-700">
              <UtensilsCrossed className="w-6 h-6" />
            </span>
            {t.pos.title}
          </h1>
          <p className="text-sm text-stone-500 mt-1">{t.pos.subtitle}</p>
        </div>

        <button
          onClick={() => onOpenTableQR(selectedTable)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold text-xs shadow-sm transition"
        >
          <QrCode className="w-4 h-4 text-teal-600" />
          <span>{t.topbar.qrStandees}</span>
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Menu Browser */}
        <div className="lg:col-span-8 space-y-4">
          <div className="pune-card p-3 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.pos.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200 text-xs font-bold">
              <button
                onClick={() => setDietFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition ${dietFilter === 'all' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500'}`}
              >
                {t.pos.allItems}
              </button>
              <button
                onClick={() => setDietFilter('veg')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition ${dietFilter === 'veg' ? 'bg-emerald-600 text-white shadow-sm' : 'text-stone-600'}`}
              >
                <Leaf className="w-3 h-3" />
                {t.pos.vegOnly}
              </button>
              <button
                onClick={() => setDietFilter('non-veg')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition ${dietFilter === 'non-veg' ? 'bg-rose-600 text-white shadow-sm' : 'text-stone-600'}`}
              >
                <Flame className="w-3 h-3" />
                {t.pos.nonVeg}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-[#231712] text-amber-300 shadow-sm'
                    : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
                }`}
              >
                {cat === 'All' ? t.pos.allCategories : cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {filteredMenu.map((item) => {
              const isVeg = item.dietary === 'veg' || item.dietary === 'beverage';
              return (
                <div
                  key={item.id}
                  onClick={() => addToCart(item)}
                  className="pune-card p-4 cursor-pointer hover:border-orange-400 hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                        isVeg ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                        {isVeg ? 'VEG' : 'NON-VEG'}
                      </span>
                      <span className="text-[11px] font-semibold text-stone-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {item.prepTime} {t.pos.prepMin}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-sm text-stone-900 group-hover:text-orange-700 transition">
                      {item.name}
                    </h3>
                    <p className="text-[11px] text-stone-500 mt-1 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100">
                    <span className="text-base font-black text-stone-900">₹{item.price}</span>
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded-xl bg-orange-50 group-hover:bg-orange-600 text-orange-700 group-hover:text-white text-xs font-bold flex items-center gap-1 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {t.pos.addToOrder}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Current KOT Cart */}
        <div className="lg:col-span-4 pune-card-elevated p-5 space-y-4 sticky top-24">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h2 className="font-extrabold text-base text-stone-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-orange-600" />
              {t.pos.currentKot}
            </h2>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800">
              {cart.reduce((s, i) => s + i.qty, 0)} items
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 bg-stone-100 p-1 rounded-xl text-xs font-bold">
            {[
              { id: 'dine-in', label: t.pos.dineIn },
              { id: 'takeaway', label: t.pos.takeaway }
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setOrderType(mode.id)}
                className={`py-1.5 px-2 rounded-lg transition truncate ${
                  orderType === mode.id ? 'bg-white text-orange-700 shadow-sm' : 'text-stone-500'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 text-xs">
            {orderType === 'dine-in' && (
              <div>
                <label className="font-bold text-stone-600 block mb-1">{t.pos.selectTable}</label>
                <select
                  value={selectedTable?.id || ''}
                  onChange={(e) => setSelectedTable(tables.find(tb => tb.id === e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 font-semibold focus:outline-none focus:border-orange-500"
                >
                  {tables.map((tb) => (
                    <option key={tb.id} value={tb.id}>
                      {tb.number} • {tb.zone} ({tb.status})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <User className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={t.pos.guestName}
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
                />
              </div>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder={t.pos.guestPhone}
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2.5 pr-1">
            {cart.length === 0 ? (
              <div className="text-center py-8 px-4 rounded-xl bg-stone-50 border border-dashed border-stone-200 text-xs text-stone-400">
                {t.pos.emptyCart}
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-stone-900 truncate">{item.name}</div>
                      <div className="text-[11px] font-semibold text-orange-700">₹{item.price * item.qty}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateQty(item.id, -1)}
                        className="w-6 h-6 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-100"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-extrabold w-4 text-center">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.id, 1)}
                        className="w-6 h-6 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:bg-stone-100"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="w-6 h-6 rounded-lg text-rose-500 hover:bg-rose-50 flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={item.instructions}
                    onChange={(e) => updateNote(item.id, e.target.value)}
                    placeholder={t.pos.specialNote}
                    className="w-full px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-[11px] text-stone-700 focus:outline-none focus:border-orange-400"
                  />
                </div>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-stone-200 space-y-1.5 text-xs">
            <div className="flex justify-between text-stone-500">
              <span>{t.pos.subtotal}</span>
              <span className="font-semibold text-stone-800">₹{cartSubtotal}</span>
            </div>
            <div className="flex justify-between text-stone-500">
              <span>{t.pos.gst}</span>
              <span className="font-semibold text-stone-800">₹{tax}</span>
            </div>
            {orderType === 'dine-in' && (
              <div className="flex justify-between text-stone-500">
                <span>{t.pos.serviceCharge}</span>
                <span className="font-semibold text-stone-800">₹{serviceCharge}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-black text-stone-900 pt-2 border-t border-stone-100">
              <span>{t.pos.totalPayable}</span>
              <span className="text-orange-700">₹{cartTotal}</span>
            </div>
          </div>

          <button
            onClick={handleFireOrder}
            disabled={cart.length === 0}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 disabled:opacity-40 text-white font-extrabold text-sm shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 transition"
          >
            <Send className="w-4 h-4" />
            {t.pos.fireKot} • ₹{cartTotal}
          </button>
        </div>
      </div>
    </div>
  );
}

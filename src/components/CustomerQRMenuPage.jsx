import React, { useState } from 'react';
import {
  UtensilsCrossed,
  Clock,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  Search,
  Leaf,
  Receipt,
  X,
  Send,
  BellRing,
  QrCode,
  Banknote,
  CreditCard
} from 'lucide-react';
import { soundFX } from '../utils/audio';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGES } from '../i18n/translations';

export default function CustomerQRMenuPage({
  tableNumber,
  tables = [],
  menuItems = [],
  orders = [],
  bills = {},
  onPlaceOrder,
  onRequestFinalBill,
  onCustomerPayBill,
  onGoHome = null
}) {
  const { lang, setLang, t } = useLanguage();
  const [sectionTab, setSectionTab] = useState('menu'); // 'menu' | 'service'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFinalBillOpen, setIsFinalBillOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialNote, setSpecialNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paymentDoneBill, setPaymentDoneBill] = useState(null);

  const tableObj = tables.find(tb => tb.number === tableNumber);
  const tableZone = tableObj?.zone || 'Main Dining Hall';

  // Active running bill & active orders for THIS table
  const activeTableBill = Object.values(bills).find(
    b => b.tableNumber === tableNumber && (b.status === 'active' || b.status === 'bill_requested' || b.status === 'paid')
  );
  const tableOrders = activeTableBill
    ? orders.filter(o => o.billId === activeTableBill.billId)
    : orders.filter(o => o.tableNumber === tableNumber && o.status !== 'served');

  const availableItems = menuItems.filter(item => item.isAvailable !== false);
  const menuList = availableItems.filter(item => (item.itemType || 'menu') === sectionTab);

  const categories = sectionTab === 'menu'
    ? ['All', ...Array.from(new Set(menuList.map(m => m.category)))]
    : ['All'];

  const filteredItems = menuList.filter(item => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesVeg = !vegOnly || item.dietary === 'veg' || item.dietary === 'beverage' || item.dietary === 'service';
    const matchesSearch = searchQuery === '' ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesVeg && matchesSearch;
  });

  const getCartQty = (id) => cart.find(i => i.id === id)?.qty || 0;

  const updateCart = (item, delta) => {
    soundFX.playScanBeep();
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (!existing && delta > 0) return [...prev, { ...item, qty: 1 }];
      if (!existing) return prev;
      const newQty = existing.qty + delta;
      if (newQty <= 0) return prev.filter(i => i.id !== item.id);
      return prev.map(i => i.id === item.id ? { ...i, qty: newQty } : i);
    });
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(cartSubtotal * 0.05 * 100) / 100;
  const serviceCharge = Math.round(cartSubtotal * 0.05 * 100) / 100;
  const cartTotal = Math.round((cartSubtotal + tax + serviceCharge) * 100) / 100;
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  const handleSubmitOrder = async (e) => {
    e?.preventDefault();
    if (cart.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      soundFX.playOrderChime();
      setPaymentDoneBill(null);
      const orderPayload = {
        type: 'dine-in',
        tableNumber,
        guestName: guestName.trim() || `Table ${tableNumber} Guest`,
        guestPhone: guestPhone.trim() || null,
        items: cart.map(i => ({
          id: i.id,
          name: i.name,
          qty: i.qty,
          price: i.price,
          specialInstructions: specialNote.trim() || ''
        })),
        total: cartTotal,
        tax,
        serviceCharge,
      };
      await onPlaceOrder(orderPayload);
      setCart([]);
      setSpecialNote('');
      setIsCartOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenFinalBill = async () => {
    if (activeTableBill && activeTableBill.status === 'active' && onRequestFinalBill) {
      await onRequestFinalBill(activeTableBill.billId);
    }
    setIsFinalBillOpen(true);
  };

  const handlePayNow = async (method) => {
    if (!activeTableBill || paying) return;
    setPaying(true);
    try {
      const paid = await onCustomerPayBill(activeTableBill.billId, activeTableBill.total, method);
      setPaymentDoneBill(paid || activeTableBill);
      setIsFinalBillOpen(false);
    } finally {
      setPaying(false);
    }
  };

  const getOrderStatusUI = (ord) => {
    switch (ord.status) {
      case 'pending':
        return { text: t.customer.statusPending, cls: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'confirmed':
        return { text: t.customer.statusConfirmed, cls: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'preparing':
        return { text: t.customer.statusPreparing, cls: 'bg-orange-100 text-orange-800 border-orange-300 animate-pulse' };
      case 'ready':
        return { text: t.customer.statusReady, cls: 'bg-teal-100 text-teal-800 border-teal-300' };
      default:
        return { text: t.customer.statusServed, cls: 'bg-stone-100 text-stone-700 border-stone-300' };
    }
  };

  const hasConfirmedOrder = tableOrders.some(o => o.status === 'confirmed' || o.status === 'preparing');

  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-900 pb-32">
      {/* Top Hotel Matoshree & Table Banner */}
      <header className="sticky top-0 z-30 bg-[#231712] text-white shadow-lg">
        <div className="max-w-xl mx-auto px-4 py-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center font-black text-white shrink-0">
                M
              </div>
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-amber-300 font-bold">
                  {t.customer.welcomeTitle}
                </div>
                <h1 className="font-extrabold text-sm truncate">Hotel Matoshree</h1>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center bg-black/30 p-0.5 rounded-lg border border-white/10">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => setLang(l.code)}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold transition ${
                      lang === l.code ? 'bg-amber-500 text-stone-950' : 'text-stone-300'
                    }`}
                  >
                    {l.short}
                  </button>
                ))}
              </div>
              {onGoHome && (
                <button
                  onClick={onGoHome}
                  className="p-1.5 rounded-lg bg-white/10 text-white text-[10px]"
                  title="Exit"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 bg-white/10 rounded-xl px-3 py-2 text-xs">
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4 text-amber-400" />
              <span>
                {t.customer.orderingFor}: <strong className="text-amber-300 font-black">{tableNumber}</strong>
                <span className="text-stone-300 ml-1.5 text-[11px]">({tableZone})</span>
              </span>
            </div>
            {activeTableBill && (
              <button
                onClick={handleOpenFinalBill}
                className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-[11px] flex items-center gap-1 transition"
              >
                <Receipt className="w-3.5 h-3.5" />
                {t.customer.viewFinalBill} (₹{activeTableBill.total})
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-4">
        {/* Payment Completed Receipt Banner */}
        {paymentDoneBill && !activeTableBill && (
          <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-5 text-center space-y-2 shadow-sm">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="font-black text-base text-emerald-950">{t.customer.paymentDoneTitle}</h2>
            <p className="text-xs text-emerald-800">{t.customer.paymentDoneSub}</p>
            <div className="text-sm font-black text-emerald-900 pt-1">
              {paymentDoneBill.billNumber} • Paid ₹{paymentDoneBill.total}
            </div>
          </div>
        )}

        {/* Staff Confirmation Message Banner ("Order confirmed! It will arrive shortly, please wait a moment") */}
        {hasConfirmedOrder && (
          <div className="bg-emerald-600 text-white rounded-2xl p-4 shadow-md flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed font-bold">
              {t.customer.confirmedBanner}
            </div>
          </div>
        )}

        {/* Live Orders & Running Bill Card (Repeat Order Loop Supported) */}
        {tableOrders.length > 0 && (
          <div className="bg-white border border-orange-200 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-sm text-stone-900">{t.customer.orderSentTitle}</h2>
                <p className="text-[11px] text-stone-500">{t.customer.orderSentSub}</p>
              </div>
              {activeTableBill && (
                <button
                  onClick={handleOpenFinalBill}
                  className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  ₹{activeTableBill.total}
                </button>
              )}
            </div>

            <div className="space-y-2">
              {tableOrders.map((ord) => {
                const badge = getOrderStatusUI(ord);
                return (
                  <div key={ord.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-stone-900">{ord.ticketNumber}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.cls}`}>
                        {badge.text}
                      </span>
                    </div>
                    <div className="text-stone-600 text-[11px]">
                      {ord.items.map(i => `${i.qty}× ${i.name}`).join(', ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Food vs Table Services Switch */}
        <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl border border-stone-200 text-xs font-bold shadow-sm">
          <button
            onClick={() => { setSectionTab('menu'); setSelectedCategory('All'); }}
            className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition ${
              sectionTab === 'menu' ? 'bg-[#231712] text-amber-300 shadow-sm' : 'text-stone-600'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            {t.customer.foodMenuTab}
          </button>
          <button
            onClick={() => { setSectionTab('service'); setSelectedCategory('All'); }}
            className={`py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition ${
              sectionTab === 'service' ? 'bg-teal-600 text-white shadow-sm' : 'text-stone-600'
            }`}
          >
            <BellRing className="w-4 h-4" />
            {t.customer.servicesTab}
          </button>
        </div>

        {/* Search & Pure Veg */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.pos.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-stone-200 text-xs text-stone-900 focus:outline-none focus:border-orange-500"
            />
          </div>
          {sectionTab === 'menu' && (
            <button
              onClick={() => setVegOnly(!vegOnly)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition shrink-0 ${
                vegOnly ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-stone-700 border-stone-200'
              }`}
            >
              <Leaf className="w-3.5 h-3.5" />
              {t.pos.vegOnly}
            </button>
          )}
        </div>

        {/* Category Pills */}
        {sectionTab === 'menu' && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-[#231712] text-amber-300 shadow-sm'
                    : 'bg-white text-stone-600 border border-stone-200'
                }`}
              >
                {cat === 'All' ? t.pos.allCategories : cat}
              </button>
            ))}
          </div>
        )}

        {/* Menu / Services Items List */}
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const qty = getCartQty(item.id);
            const isService = item.itemType === 'service';
            const isVeg = item.dietary === 'veg' || item.dietary === 'beverage';
            return (
              <div key={item.id} className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm flex items-start justify-between gap-3">
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {isService ? (
                      <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                        SERVICE
                      </span>
                    ) : (
                      <span className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
                        isVeg ? 'border-emerald-600' : 'border-rose-600'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                      </span>
                    )}
                    <span className="text-[10px] text-stone-400 font-semibold flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {item.prepTime} {t.pos.prepMin}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-sm text-stone-900">{item.name}</h3>
                  {item.description && (
                    <p className="text-[11px] text-stone-500 leading-relaxed">{item.description}</p>
                  )}
                  <div className="font-black text-sm text-orange-700 pt-1">
                    {item.price > 0 ? `₹${item.price}` : 'FREE'}
                  </div>
                </div>

                <div className="shrink-0 self-center">
                  {qty === 0 ? (
                    <button
                      onClick={() => updateCart(item, 1)}
                      className="px-4 py-2 rounded-xl bg-orange-50 hover:bg-orange-600 text-orange-700 hover:text-white border border-orange-200 text-xs font-extrabold transition"
                    >
                      + {t.customer.add}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 bg-orange-600 text-white rounded-xl px-2 py-1.5 shadow-sm">
                      <button onClick={() => updateCart(item, -1)} className="p-0.5">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-black w-4 text-center">{qty}</span>
                      <button onClick={() => updateCart(item, 1)} className="p-0.5">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Bottom Cart / View Bill Bar */}
      {(cartCount > 0 || activeTableBill) && (
        <div className="fixed bottom-4 left-0 right-0 z-40 px-4">
          <div className="max-w-xl mx-auto flex gap-2">
            {cartCount > 0 && (
              <button
                onClick={() => setIsCartOpen(true)}
                className="flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xl flex items-center justify-between font-extrabold text-sm"
              >
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5" />
                  <span>{cartCount} items • ₹{cartTotal}</span>
                </div>
                <span>{t.customer.viewCart} →</span>
              </button>
            )}
            {activeTableBill && cartCount === 0 && (
              <button
                onClick={handleOpenFinalBill}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#231712] text-amber-300 shadow-xl flex items-center justify-between font-extrabold text-sm"
              >
                <div className="flex items-center gap-2">
                  <Receipt className="w-5 h-5" />
                  <span>{t.customer.currentBillTitle}: ₹{activeTableBill.total}</span>
                </div>
                <span>{t.customer.viewFinalBill} →</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Order Checkout Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h3 className="font-black text-base text-stone-900">{t.pos.currentKot}</h3>
                <p className="text-xs text-orange-700 font-bold">
                  {t.customer.orderingFor}: {tableNumber} ({tableZone})
                </p>
              </div>
              <button onClick={() => setIsCartOpen(false)} className="p-1.5 rounded-lg bg-stone-100 text-stone-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-52 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                  <div>
                    <div className="text-xs font-bold text-stone-900">{item.name}</div>
                    <div className="text-[11px] font-semibold text-orange-700">₹{item.price * item.qty}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateCart(item, -1)} className="w-7 h-7 rounded-lg bg-white border border-stone-200 flex items-center justify-center">
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-black w-4 text-center">{item.qty}</span>
                    <button onClick={() => updateCart(item, 1)} className="w-7 h-7 rounded-lg bg-white border border-stone-200 flex items-center justify-center">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmitOrder} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={t.customer.yourName}
                  className="px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
                />
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder={t.customer.yourPhone}
                  className="px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
                />
              </div>

              <input
                type="text"
                value={specialNote}
                onChange={(e) => setSpecialNote(e.target.value)}
                placeholder={t.customer.notePlaceholder}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:border-orange-500"
              />

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                <div className="flex justify-between text-stone-600">
                  <span>{t.pos.subtotal}</span>
                  <span>₹{cartSubtotal}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>{t.pos.gst}</span>
                  <span>₹{tax}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>{t.pos.serviceCharge}</span>
                  <span>₹{serviceCharge}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-stone-900 pt-1 border-t border-stone-200">
                  <span>{t.pos.totalPayable}</span>
                  <span className="text-orange-700">₹{cartTotal}</span>
                </div>
                <div className="text-[10px] text-stone-500 pt-1">{t.customer.taxNote}</div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {t.customer.placeOrder} • ₹{cartTotal}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Customer Final Bill & Self-Payment Modal */}
      {isFinalBillOpen && activeTableBill && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <div className="text-[11px] font-bold text-orange-700 uppercase">Hotel Matoshree</div>
                <h3 className="font-black text-lg text-stone-900">
                  {t.customer.currentBillTitle} ({activeTableBill.billNumber})
                </h3>
                <p className="text-xs text-stone-500">Table {tableNumber} • {activeTableBill.guestName}</p>
              </div>
              <button onClick={() => setIsFinalBillOpen(false)} className="p-1.5 rounded-lg bg-stone-100 text-stone-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs max-h-56 overflow-y-auto">
              {(activeTableBill.items || []).map((item) => (
                <div key={item.id} className="flex justify-between py-1.5 border-b border-stone-100">
                  <span className="font-semibold text-stone-800">{item.description}</span>
                  <span className="font-bold text-stone-900">₹{item.amount}</span>
                </div>
              ))}
            </div>

            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-1.5 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>{t.pos.subtotal}</span>
                <span>₹{activeTableBill.subtotal}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>{t.pos.gst}</span>
                <span>₹{activeTableBill.tax}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>{t.pos.serviceCharge}</span>
                <span>₹{activeTableBill.serviceCharge}</span>
              </div>
              {activeTableBill.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>{t.billing.discount}</span>
                  <span>-₹{activeTableBill.discount}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-stone-900 pt-2 border-t border-stone-200">
                <span>{t.pos.totalPayable}</span>
                <span className="text-orange-700">₹{activeTableBill.total}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold text-stone-700">{t.customer.payNow}:</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold">
                <button
                  disabled={paying}
                  onClick={() => handlePayNow('UPI / GPay / PhonePe')}
                  className="py-3 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white flex items-center justify-center gap-1.5 transition"
                >
                  <QrCode className="w-4 h-4" />
                  UPI / QR
                </button>
                <button
                  disabled={paying}
                  onClick={() => handlePayNow('Card')}
                  className="py-3 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white flex items-center justify-center gap-1.5 transition"
                >
                  <CreditCard className="w-4 h-4" />
                  Card
                </button>
                <button
                  disabled={paying}
                  onClick={() => handlePayNow('Cash')}
                  className="py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-1.5 transition"
                >
                  <Banknote className="w-4 h-4" />
                  Cash
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

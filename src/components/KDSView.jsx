import React from 'react';
import {
  ChefHat,
  Clock,
  CheckCircle2,
  Flame,
  Utensils,
  Check,
  ArrowRight,
  Volume2
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export default function KDSView({ orders, onAdvanceOrderStatus }) {
  const { t } = useLanguage();
  const activeOrders = orders.filter(o => o.status !== 'served');

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-300">{t.kds.pending}</span>;
      case 'confirmed':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-teal-100 text-teal-800 border border-teal-300">Confirmed</span>;
      case 'preparing':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-orange-100 text-orange-800 border border-orange-300 animate-pulse">{t.kds.preparing}</span>;
      case 'ready':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">{t.kds.ready}</span>;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-stone-900 flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-orange-100 text-orange-700">
              <ChefHat className="w-6 h-6" />
            </span>
            {t.kds.title}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">{t.kds.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
            {t.kds.soundOn}
          </span>
          <span className="text-xs px-3.5 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 font-semibold flex items-center gap-2 shadow-sm">
            <Flame className="w-4 h-4 text-orange-600" />
            {t.kds.allStations}: <strong className="text-stone-900 font-extrabold">{activeOrders.length}</strong>
          </span>
        </div>
      </div>

      {activeOrders.length === 0 ? (
        <div className="pune-card p-12 sm:p-16 text-center text-stone-500">
          <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald-500" />
          <h3 className="text-base sm:text-lg font-extrabold text-stone-800">{t.kds.noTickets}</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {activeOrders.map(order => (
            <div
              key={order.id}
              className={`rounded-2xl border bg-white flex flex-col justify-between overflow-hidden shadow-sm transition-all ${
                order.status === 'ready'
                  ? 'border-emerald-400 ring-2 ring-emerald-100'
                  : order.status === 'pending'
                    ? 'border-amber-400 ring-2 ring-amber-100'
                    : 'border-orange-300 ring-1 ring-orange-100'
              }`}
            >
              <div>
                <div className="p-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-stone-900 text-base">{order.ticketNumber}</span>
                      {getStatusBadge(order.status)}
                    </div>
                    <div className="text-xs text-stone-500 mt-1 flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-stone-400" />
                      <span>{order.createdAt} • {order.guestName}</span>
                    </div>
                    {order.confirmedBy && (
                      <div className="text-[11px] font-bold text-emerald-700 mt-0.5">
                        Confirmed by {order.confirmedBy}
                      </div>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <span className="px-3 py-1.5 rounded-xl bg-[#231712] text-amber-300 text-xs font-black flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5" />
                      {order.tableNumber ? `${t.kds.table} ${order.tableNumber}` : t.kds.parcel}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-2.5">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-2 pb-2 border-b border-stone-100 last:border-0 last:pb-0">
                      <div className="flex items-start gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-orange-100 text-orange-800 font-black text-xs flex items-center justify-center shrink-0">
                          {item.qty}×
                        </span>
                        <div>
                          <div className="text-sm font-extrabold text-stone-900">{item.name}</div>
                          {item.specialInstructions && (
                            <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded mt-1 inline-block">
                              Note: {item.specialInstructions}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-stone-50 border-t border-stone-200 flex items-center gap-2">
                {order.status === 'pending' && (
                  <button
                    onClick={() =>
                      onAdvanceOrderStatus(
                        order.id,
                        'confirmed',
                        'Admin Counter',
                        t.staffPortal.confirmedMsgDefault
                      )
                    }
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 transition"
                  >
                    <Check className="w-4 h-4" />
                    {t.staffPortal.confirmOrder}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {order.status === 'confirmed' && (
                  <button
                    onClick={() => onAdvanceOrderStatus(order.id, 'preparing')}
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black flex items-center justify-center gap-1.5 transition"
                  >
                    <Flame className="w-4 h-4" />
                    {t.staffPortal.markPreparing}
                  </button>
                )}

                {order.status === 'preparing' && (
                  <button
                    onClick={() => onAdvanceOrderStatus(order.id, 'ready')}
                    className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-black flex items-center justify-center gap-1.5 transition"
                  >
                    <Check className="w-4 h-4" />
                    {t.kds.markReady}
                  </button>
                )}

                {order.status === 'ready' && (
                  <button
                    onClick={() => onAdvanceOrderStatus(order.id, 'served')}
                    className="w-full py-3 rounded-xl bg-[#231712] hover:bg-stone-800 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {t.kds.markServed}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

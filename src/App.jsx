import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/Navbar';
import POSView from './components/POSView';
import TableFloorPlanView from './components/TableFloorPlanView';
import KDSView from './components/KDSView';
import BillingView from './components/BillingView';
import AdminMenuView from './components/AdminMenuView';
import AdminStaffView from './components/AdminStaffView';
import AdminReportsView from './components/AdminReportsView';
import VideoGuideView from './components/VideoGuideView';
import QRStandeeModal from './components/QRStandeeModal';
import CustomerQRMenuPage from './components/CustomerQRMenuPage';
import StaffMobilePortal from './components/StaffMobilePortal';
import RoleGateway from './components/RoleGateway';
import { api } from './utils/apiClient';
import { soundFX } from './utils/audio';
import { useLanguage } from './i18n/LanguageContext';

import {
  initialRestaurantConfig,
  initialTables,
  initialMenuItems,
  initialOrders,
  initialBills
} from './data/initialData';

export default function App() {
  const { t } = useLanguage();

  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const qrTableParam = urlParams?.get('table') || null;
  const roleParam = urlParams?.get('role') || null;
  const viewParam = urlParams?.get('view') || null;

  // Determine portal mode:
  // 'customer' (?table=T-01), 'staff' (?role=staff or ?view=kds), 'video' (?view=video), 'admin' (logged in), or 'gateway'
  const [portalMode, setPortalMode] = useState(() => {
    if (qrTableParam) return 'customer';
    if (roleParam === 'staff' || viewParam === 'kds') return 'staff';
    if (viewParam === 'video') return 'video';
    if (roleParam === 'admin' || viewParam === 'billing' || viewParam === 'pos') {
      if (typeof window !== 'undefined' && localStorage.getItem('matoshree_admin_session') === '1') {
        return 'admin';
      }
      return 'gateway';
    }
    if (typeof window !== 'undefined' && localStorage.getItem('matoshree_admin_session') === '1') {
      return 'admin';
    }
    return 'gateway';
  });

  const [customerTable, setCustomerTable] = useState(qrTableParam || 'T-01');
  const [activeTab, setActiveTab] = useState(
    viewParam && ['overview', 'menu', 'tables', 'staff', 'billing', 'reports', 'pos', 'video'].includes(viewParam)
      ? viewParam
      : 'overview'
  );

  // Master Hotel Matoshree State (synced live every 2s)
  const [restaurantConfig, setRestaurantConfig] = useState(initialRestaurantConfig);
  const [tables, setTables] = useState(initialTables);
  const [menuItems, setMenuItems] = useState(initialMenuItems);
  const [orders, setOrders] = useState(initialOrders);
  const [bills, setBills] = useState(initialBills);
  const [staffList, setStaffList] = useState([]);
  const [lanIp, setLanIp] = useState('127.0.0.1');

  const [focusedBillingTable, setFocusedBillingTable] = useState(null);
  const [posInitialTable, setPosInitialTable] = useState(null);

  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [reservationForm, setReservationForm] = useState({ guestName: '', guestPhone: '', partySize: 4, time: '20:00' });
  const [qrModalState, setQrModalState] = useState({ open: false, tableNumber: 'T-01', mode: 'table' });
  const [liveOrderToast, setLiveOrderToast] = useState(null);

  const prevOrderIdsRef = useRef(new Set());
  const initialLoadDoneRef = useRef(false);

  const syncFromBackend = useCallback(async () => {
    try {
      const data = await api.getSyncState();
      if (!data) return;

      if (data.tables) setTables(data.tables);
      if (data.bills) setBills(data.bills);
      if (data.menuItems) setMenuItems(data.menuItems);
      if (data.staff) setStaffList(data.staff);

      if (data.orders) {
        if (initialLoadDoneRef.current && portalMode !== 'customer') {
          const newOrders = data.orders.filter(o => !prevOrderIdsRef.current.has(o.id));
          if (newOrders.length > 0) {
            const latest = newOrders[0];
            soundFX.playOrderChime();
            setLiveOrderToast({
              id: Date.now(),
              title: latest.tableNumber ? `Table ${latest.tableNumber} Order Received!` : 'New Parcel Order Received!',
              subtitle: `${latest.ticketNumber} • ${latest.guestName} • ₹${latest.total}`,
              items: (latest.items || []).map(i => `${i.qty}× ${i.name}`).join(', ')
            });
            setTimeout(() => setLiveOrderToast(null), 6000);
          }
        }
        prevOrderIdsRef.current = new Set(data.orders.map(o => o.id));
        initialLoadDoneRef.current = true;
        setOrders(data.orders);
      }
    } catch {
      // keep existing state
    }
  }, [portalMode]);

  useEffect(() => {
    syncFromBackend();

    api.getNetworkInfo().then(info => {
      if (info?.lanIp) setLanIp(info.lanIp);
    }).catch(() => {});

    api.getDashboardStats().then(data => {
      if (data?.restaurantName) {
        setRestaurantConfig(prev => ({ ...prev, name: data.restaurantName }));
      }
    }).catch(() => {});

    const interval = setInterval(syncFromBackend, 2000);
    return () => clearInterval(interval);
  }, [syncFromBackend]);

  // KPIs
  const totalTables = tables.length;
  const occupiedTables = tables.filter(tb => tb.status === 'occupied').length;
  const pendingKdsOrders = orders.filter(o => o.status !== 'served').length;
  const totalSales = Object.values(bills).reduce((sum, b) => sum + (b.total || 0), 0);

  // Order Handlers
  const handlePlaceOrder = async (newOrder) => {
    const savedOrder = await api.createOrder(newOrder);
    prevOrderIdsRef.current.add(savedOrder.id);
    await syncFromBackend();
    return savedOrder;
  };

  const handleAdvanceOrderStatus = async (orderId, nextStatus, confirmedBy = null, staffMessage = null) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: nextStatus } : o));
    await api.updateKdsStatus(orderId, nextStatus, confirmedBy, staffMessage);
    await syncFromBackend();
  };

  // Billing Handlers
  const handleRequestFinalBill = async (billId) => {
    await api.requestFinalBill(billId);
    await syncFromBackend();
  };

  const handleCustomerPayBill = async (billId, amount, method) => {
    const paidBill = await api.customerPayBill(billId, { amount, method });
    await syncFromBackend();
    return paidBill;
  };

  const handleRecordPayment = async (billId, amount, method) => {
    await api.recordPayment(billId, { amount, method });
    await syncFromBackend();
  };

  const handleApplyDiscount = async (billId, discountAmount) => {
    await api.applyDiscount(billId, { discountAmount });
    await syncFromBackend();
  };

  const handleSettleBill = async (billId) => {
    await api.settleBill(billId);
    await syncFromBackend();
  };

  // Admin: Tables CRUD
  const handleCreateTable = async (tableData) => {
    await api.createTable(tableData);
    await syncFromBackend();
  };

  const handleDeleteTable = async (tableId) => {
    await api.deleteTable(tableId);
    await syncFromBackend();
  };

  // Admin: Menu & Services CRUD
  const handleCreateMenuItem = async (data) => {
    await api.createMenuItem(data);
    await syncFromBackend();
  };

  const handleToggleAvailability = async (itemId, isAvailable) => {
    await api.updateMenuItem(itemId, { isAvailable });
    await syncFromBackend();
  };

  const handleDeleteMenuItem = async (itemId) => {
    await api.deleteMenuItem(itemId);
    await syncFromBackend();
  };

  // Admin: Staff & Salary CRUD
  const handleCreateStaff = async (data) => {
    await api.createStaff(data);
    await syncFromBackend();
  };

  const handleUpdateStaff = async (staffId, data) => {
    await api.updateStaff(staffId, data);
    await syncFromBackend();
  };

  const handlePaySalary = async (staffId) => {
    await api.payStaffSalary(staffId);
    await syncFromBackend();
  };

  const handleDeleteStaff = async (staffId) => {
    await api.deleteStaff(staffId);
    await syncFromBackend();
  };

  // Table Reservation
  const handleConfirmReservation = async (e) => {
    e.preventDefault();
    await api.reserveTable({
      guestName: reservationForm.guestName,
      guestPhone: reservationForm.guestPhone,
      partySize: parseInt(reservationForm.partySize, 10) || 4,
      time: reservationForm.time
    });
    await syncFromBackend();
    setIsReserveModalOpen(false);
    setReservationForm({ guestName: '', guestPhone: '', partySize: 4, time: '20:00' });
  };

  // 1. CUSTOMER PORTAL (?table=T-01)
  if (portalMode === 'customer') {
    return (
      <CustomerQRMenuPage
        tableNumber={customerTable}
        tables={tables}
        menuItems={menuItems}
        orders={orders}
        bills={bills}
        onPlaceOrder={handlePlaceOrder}
        onRequestFinalBill={handleRequestFinalBill}
        onCustomerPayBill={handleCustomerPayBill}
        onGoHome={!qrTableParam ? () => setPortalMode('gateway') : null}
      />
    );
  }

  // 2. STAFF MOBILE PORTAL (?role=staff)
  if (portalMode === 'staff') {
    return (
      <StaffMobilePortal
        orders={orders}
        bills={bills}
        onAdvanceOrderStatus={handleAdvanceOrderStatus}
        onGoHome={!roleParam ? () => setPortalMode('gateway') : null}
      />
    );
  }

  // 3. VIDEO GUIDE PORTAL (?view=video or from Gateway)
  if (portalMode === 'video') {
    return (
      <div className="min-h-screen bg-[#faf7f2] text-stone-900">
        <VideoGuideView onBack={() => setPortalMode('gateway')} />
      </div>
    );
  }

  // 4. ROLE GATEWAY / LOGIN PORTAL
  if (portalMode === 'gateway') {
    return (
      <RoleGateway
        onAdminSuccess={() => {
          localStorage.setItem('matoshree_admin_session', '1');
          setPortalMode('admin');
        }}
        onSelectStaffPortal={() => setPortalMode('staff')}
        onSelectCustomerTable={(tblNum) => {
          setCustomerTable(tblNum);
          setPortalMode('customer');
        }}
        onSelectVideoGuide={() => setPortalMode('video')}
      />
    );
  }

  // 4. ADMIN FULL CONTROL PANEL
  return (
    <div className="min-h-screen bg-[#faf7f2] text-stone-900 flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        stats={{
          restaurantName: restaurantConfig.name,
          totalTables,
          occupiedTables,
          pendingKdsOrders,
          staffCount: staffList.length,
          totalSales: Math.round(totalSales)
        }}
        onQuickOrder={() => setActiveTab('pos')}
        onOpenQRStandee={() => setQrModalState({ open: true, tableNumber: tables[0]?.number || 'T-01', mode: 'table' })}
        onOpenReserveTable={() => setIsReserveModalOpen(true)}
        onLogout={() => {
          localStorage.removeItem('matoshree_admin_session');
          setPortalMode('gateway');
        }}
      />

      <main className="flex-1 lg:pl-64 pb-12">
        {activeTab === 'overview' && (
          <KDSView
            orders={orders}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
          />
        )}

        {activeTab === 'menu' && (
          <AdminMenuView
            menuItems={menuItems}
            onCreateMenuItem={handleCreateMenuItem}
            onToggleAvailability={handleToggleAvailability}
            onDeleteMenuItem={handleDeleteMenuItem}
          />
        )}

        {activeTab === 'tables' && (
          <TableFloorPlanView
            tables={tables}
            bills={bills}
            lanIp={lanIp}
            onCreateTable={handleCreateTable}
            onDeleteTable={handleDeleteTable}
            onSelectTableForOrder={(table) => {
              setPosInitialTable(table);
              setActiveTab('pos');
            }}
            onOpenBillForTable={(table) => {
              setFocusedBillingTable(table.number);
              setActiveTab('billing');
            }}
            onReserveTableModal={() => setIsReserveModalOpen(true)}
            onOpenTableQR={(table) =>
              setQrModalState({ open: true, tableNumber: table.number, mode: 'table' })
            }
            onOpenStaffMobileQR={() =>
              setQrModalState({ open: true, tableNumber: tables[0]?.number || 'T-01', mode: 'staff' })
            }
            onOpenStaffView={() => setPortalMode('staff')}
          />
        )}

        {activeTab === 'staff' && (
          <AdminStaffView
            staffList={staffList}
            onCreateStaff={handleCreateStaff}
            onUpdateStaff={handleUpdateStaff}
            onPaySalary={handlePaySalary}
            onDeleteStaff={handleDeleteStaff}
          />
        )}

        {activeTab === 'billing' && (
          <BillingView
            bills={bills}
            focusedTableNumber={focusedBillingTable}
            onRecordPayment={handleRecordPayment}
            onApplyDiscount={handleApplyDiscount}
            onSettleBill={handleSettleBill}
          />
        )}

        {activeTab === 'reports' && (
          <AdminReportsView
            orders={orders}
            bills={bills}
            staffList={staffList}
          />
        )}

        {activeTab === 'pos' && (
          <POSView
            tables={tables}
            menuItems={menuItems.filter(m => m.isAvailable !== false)}
            initialTable={posInitialTable}
            onPlaceOrder={handlePlaceOrder}
            onOpenTableQR={(tbl) =>
              setQrModalState({ open: true, tableNumber: tbl?.number || 'T-01', mode: 'table' })
            }
          />
        )}

        {activeTab === 'video' && (
          <VideoGuideView />
        )}
      </main>

      {/* Live Incoming Order Toast */}
      {liveOrderToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-white border-2 border-orange-500 rounded-2xl p-4 shadow-2xl flex items-start justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="font-black text-stone-900 text-sm flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping"></span>
              {liveOrderToast.title}
            </div>
            <div className="text-orange-700 font-bold">{liveOrderToast.subtitle}</div>
            <div className="text-stone-500 text-[11px] line-clamp-1">{liveOrderToast.items}</div>
          </div>
          <div className="flex flex-col gap-1">
            <button
              onClick={() => {
                setActiveTab('overview');
                setLiveOrderToast(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold text-[10px] whitespace-nowrap transition"
            >
              Orders →
            </button>
            <button
              onClick={() => setLiveOrderToast(null)}
              className="text-[10px] text-stone-400 hover:text-stone-600 text-center"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Table Reservation Modal */}
      {isReserveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-white border border-stone-200 shadow-2xl space-y-4">
            <h3 className="text-lg font-black text-stone-900 flex items-center gap-2">
              <span>📅</span> {t.modals.reserveTitle}
            </h3>

            <form onSubmit={handleConfirmReservation} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-stone-700 block mb-1">{t.modals.guestName}:</label>
                <input
                  type="text"
                  placeholder="Guest Name"
                  value={reservationForm.guestName}
                  onChange={(e) => setReservationForm({ ...reservationForm, guestName: e.target.value })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">{t.modals.phone}:</label>
                <input
                  type="text"
                  placeholder="+91 98220 12345"
                  value={reservationForm.guestPhone}
                  onChange={(e) => setReservationForm({ ...reservationForm, guestPhone: e.target.value })}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">{t.modals.partySize}:</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={reservationForm.partySize}
                    onChange={(e) => setReservationForm({ ...reservationForm, partySize: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-700 block mb-1">{t.modals.time}:</label>
                  <input
                    type="time"
                    value={reservationForm.time}
                    onChange={(e) => setReservationForm({ ...reservationForm, time: e.target.value })}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-orange-500"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsReserveModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold transition"
                >
                  {t.modals.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold shadow-md shadow-orange-600/20 transition"
                >
                  {t.modals.confirmReserve}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table QR & Staff Mobile QR Standee Modal */}
      <QRStandeeModal
        isOpen={qrModalState.open}
        onClose={() => setQrModalState(prev => ({ ...prev, open: false }))}
        tables={tables}
        initialTableNumber={qrModalState.tableNumber}
        initialMode={qrModalState.mode}
        lanIp={lanIp}
      />
    </div>
  );
}

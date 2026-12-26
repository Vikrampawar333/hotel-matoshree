// Hotel Matoshree API Client

const API_BASE = '/api';

async function request(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || 'API Request Failed');
    }
    return await res.json();
  } catch (err) {
    console.warn(`[Hotel Matoshree API Error] ${endpoint}:`, err.message);
    throw err;
  }
}

export const api = {
  // Auth
  adminLogin: (username, pin) => request('/auth/admin-login', { method: 'POST', body: JSON.stringify({ username, pin }) }),
  staffLogin: (username, pin) => request('/auth/staff-login', { method: 'POST', body: JSON.stringify({ username, pin }) }),

  // Network & Live Multi-Device Sync
  getNetworkInfo: () => request('/network-info'),
  getSyncState: () => request('/sync'),

  // Tables & QR
  getTables: () => request('/tables'),
  createTable: (data) => request('/tables', { method: 'POST', body: JSON.stringify(data) }),
  deleteTable: (tableId) => request(`/tables/${tableId}`, { method: 'DELETE' }),
  updateTable: (tableId, data) => request(`/tables/${tableId}`, { method: 'PATCH', body: JSON.stringify(data) }),
  reserveTable: (reservationData) => request('/tables/reserve', { method: 'POST', body: JSON.stringify(reservationData) }),

  // Menu & Services (Admin Builder)
  getMenuItems: () => request('/menu'),
  createMenuItem: (data) => request('/menu', { method: 'POST', body: JSON.stringify(data) }),
  updateMenuItem: (itemId, data) => request(`/menu/${itemId}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteMenuItem: (itemId) => request(`/menu/${itemId}`, { method: 'DELETE' }),

  // Staff & Salary Management
  getStaff: () => request('/staff'),
  createStaff: (data) => request('/staff', { method: 'POST', body: JSON.stringify(data) }),
  updateStaff: (staffId, data) => request(`/staff/${staffId}`, { method: 'PATCH', body: JSON.stringify(data) }),
  payStaffSalary: (staffId) => request(`/staff/${staffId}/pay-salary`, { method: 'POST' }),
  deleteStaff: (staffId) => request(`/staff/${staffId}`, { method: 'DELETE' }),

  // Orders & Staff KDS
  getOrders: () => request('/pos/orders'),
  createOrder: (orderData) => request('/pos/orders', { method: 'POST', body: JSON.stringify(orderData) }),
  updateKdsStatus: (orderId, status, confirmedBy = null, staffMessage = null) =>
    request(`/kds/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, confirmedBy, staffMessage })
    }),

  // Billing Counter & Customer Self-Pay
  getBills: () => request('/bills'),
  requestFinalBill: (billId) => request(`/bills/${billId}/request-bill`, { method: 'POST' }),
  customerPayBill: (billId, paymentData) => request(`/bills/${billId}/customer-pay`, { method: 'POST', body: JSON.stringify(paymentData) }),
  recordPayment: (billId, paymentData) => request(`/bills/${billId}/payment`, { method: 'POST', body: JSON.stringify(paymentData) }),
  applyDiscount: (billId, discountData) => request(`/bills/${billId}/discount`, { method: 'POST', body: JSON.stringify(discountData) }),
  settleBill: (billId) => request(`/bills/${billId}/settle`, { method: 'POST' }),

  // Reports & Stats
  getReportsSummary: () => request('/reports/summary'),
  getDashboardStats: () => request('/dashboard/stats')
};

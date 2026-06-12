// Data layer: uses the real API when VITE_API_URL is configured,
// otherwise falls back to an in-browser demo store (localStorage)
// so the deployed frontend works standalone.

const API_URL: string = (import.meta as any).env?.VITE_API_URL || "";

export const isDemoMode = !API_URL;

// ---------- Demo store ----------
const DEMO_KEY = "erp-demo-data";

const demoSeed: Record<string, any[]> = {
  employees: [
    { id: 1, empCode: "EMP001", name: "Ravi Kumar", email: "ravi@erp.com", department: "Engineering", designation: "Senior Engineer", branch: "Bangalore", status: "ACTIVE" },
    { id: 2, empCode: "EMP002", name: "Priya Sharma", email: "priya@erp.com", department: "HR", designation: "HR Manager", branch: "Bangalore", status: "ACTIVE" },
    { id: 3, empCode: "EMP003", name: "Arjun Mehta", email: "arjun@erp.com", department: "Finance", designation: "Accountant", branch: "Pune", status: "ACTIVE" },
    { id: 4, empCode: "EMP004", name: "Sneha Reddy", email: "sneha@erp.com", department: "Sales", designation: "Sales Lead", branch: "Hyderabad", status: "ON LEAVE" },
  ],
  leaves: [
    { id: 1, employeeName: "Ravi Kumar", type: "CASUAL", fromDate: "2026-06-15", toDate: "2026-06-16", reason: "Family function", status: "PENDING" },
    { id: 2, employeeName: "Sneha Reddy", type: "SICK", fromDate: "2026-06-10", toDate: "2026-06-12", reason: "Fever", status: "APPROVED" },
  ],
  inventory: [
    { id: 1, sku: "SKU-1001", name: "Dell Latitude 5440", category: "Laptops", warehouse: "BLR-WH1", quantity: 25, unitPrice: 78000 },
    { id: 2, sku: "SKU-1002", name: "Logitech MX Keys", category: "Peripherals", warehouse: "BLR-WH1", quantity: 60, unitPrice: 9500 },
    { id: 3, sku: "SKU-1003", name: "HP LaserJet Pro", category: "Printers", warehouse: "PUN-WH1", quantity: 8, unitPrice: 32000 },
  ],
  "purchase-orders": [
    { id: 1, poNumber: "PO-2026-001", vendor: "TechSupply Pvt Ltd", item: "Dell Latitude 5440", quantity: 10, amount: 780000, status: "PENDING" },
    { id: 2, poNumber: "PO-2026-002", vendor: "OfficeMart", item: "Ergonomic Chairs", quantity: 30, amount: 360000, status: "APPROVED" },
  ],
  assets: [
    { id: 1, assetTag: "AST-0001", name: "MacBook Pro 14", category: "Laptop", status: "ALLOCATED", assignedTo: "Ravi Kumar", value: 195000 },
    { id: 2, assetTag: "AST-0002", name: "iPhone 15", category: "Mobile", status: "AVAILABLE", assignedTo: "", value: 80000 },
  ],
  visitors: [
    { id: 1, name: "Mohan Das", company: "Acme Corp", host: "Priya Sharma", purpose: "Vendor Meeting", passNumber: "V-1001", checkInAt: "2026-06-12 10:05", checkOutAt: "" },
  ],
};

function loadDemo(): Record<string, any[]> {
  const raw = localStorage.getItem(DEMO_KEY);
  if (raw) return JSON.parse(raw);
  localStorage.setItem(DEMO_KEY, JSON.stringify(demoSeed));
  return JSON.parse(JSON.stringify(demoSeed));
}

function saveDemo(data: Record<string, any[]>) {
  localStorage.setItem(DEMO_KEY, JSON.stringify(data));
}

// ---------- Auth ----------
export function getToken() {
  return localStorage.getItem("erp-token") || "";
}

export async function login(email: string, password: string) {
  if (isDemoMode) {
    if (email === "admin@erp.com" && password === "Admin@123") {
      localStorage.setItem("erp-token", "demo-token");
      localStorage.setItem("erp-user", JSON.stringify({ name: "System Admin", role: "ADMIN", email }));
      return { ok: true };
    }
    return { ok: false, error: "Invalid credentials (demo: admin@erp.com / Admin@123)" };
  }
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) return { ok: false, error: "Invalid credentials" };
  const data = await res.json();
  localStorage.setItem("erp-token", data.token);
  localStorage.setItem("erp-user", JSON.stringify(data.user));
  return { ok: true };
}

export function logout() {
  localStorage.removeItem("erp-token");
  localStorage.removeItem("erp-user");
}

export function currentUser() {
  const raw = localStorage.getItem("erp-user");
  return raw ? JSON.parse(raw) : null;
}

// ---------- CRUD ----------
async function apiFetch(path: string, init?: RequestInit) {
  const res = await fetch(`${API_URL}/api/${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}`, ...(init?.headers || {}) },
  });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error((await res.json()).error || res.statusText);
  return res.json();
}

export async function list(resource: string): Promise<any[]> {
  if (isDemoMode) return loadDemo()[resource] || [];
  return apiFetch(resource);
}

export async function create(resource: string, body: any) {
  if (isDemoMode) {
    const data = loadDemo();
    const rows = data[resource] || [];
    const id = rows.reduce((m, r) => Math.max(m, r.id), 0) + 1;
    rows.unshift({ id, ...body });
    data[resource] = rows;
    saveDemo(data);
    return;
  }
  await apiFetch(resource, { method: "POST", body: JSON.stringify(body) });
}

export async function update(resource: string, id: number, body: any) {
  if (isDemoMode) {
    const data = loadDemo();
    data[resource] = (data[resource] || []).map((r) => (r.id === id ? { ...r, ...body } : r));
    saveDemo(data);
    return;
  }
  await apiFetch(`${resource}/${id}`, { method: "PUT", body: JSON.stringify(body) });
}

export async function remove(resource: string, id: number) {
  if (isDemoMode) {
    const data = loadDemo();
    data[resource] = (data[resource] || []).filter((r) => r.id !== id);
    saveDemo(data);
    return;
  }
  await apiFetch(`${resource}/${id}`, { method: "DELETE" });
}

export async function dashboard() {
  if (isDemoMode) {
    const d = loadDemo();
    return {
      employees: d.employees.filter((e) => e.status === "ACTIVE").length,
      pendingLeaves: d.leaves.filter((l) => l.status === "PENDING").length,
      inventoryItems: d.inventory.length,
      openPOs: d["purchase-orders"].filter((p) => p.status === "PENDING").length,
      assets: d.assets.length,
      visitorsToday: d.visitors.length,
    };
  }
  return apiFetch("dashboard");
}

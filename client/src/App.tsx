import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate } from "react-router-dom";
import CrudPage from "./components/CrudPage";
import { login, logout, currentUser, dashboard, isDemoMode, getToken } from "./api/client";

function Login() {
  const [email, setEmail] = useState("admin@erp.com");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await login(email, password);
    if (r.ok) navigate("/");
    else setError(r.error || "Login failed");
  };

  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={submit}>
        <h1>🏢 Enterprise ERP</h1>
        <p className="muted">{isDemoMode ? "Demo mode — admin@erp.com / Admin@123" : "Sign in to continue"}</p>
        {error && <div className="error">{error}</div>}
        <label>Email<input value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn primary" type="submit">Sign In</button>
      </form>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  useEffect(() => { dashboard().then(setStats).catch(() => {}); }, []);
  const cards = stats ? [
    { label: "Active Employees", value: stats.employees, icon: "👥" },
    { label: "Pending Leaves", value: stats.pendingLeaves, icon: "🌴" },
    { label: "Inventory SKUs", value: stats.inventoryItems, icon: "📦" },
    { label: "Open Purchase Orders", value: stats.openPOs, icon: "🧾" },
    { label: "Tracked Assets", value: stats.assets, icon: "💻" },
    { label: "Visitors Today", value: stats.visitorsToday, icon: "🪪" },
  ] : [];
  return (
    <div>
      <div className="page-head"><h1>Dashboard</h1></div>
      <div className="stat-grid">
        {cards.map((c) => (
          <div className="card stat" key={c.label}>
            <div className="stat-icon">{c.icon}</div>
            <div><div className="stat-value">{c.value}</div><div className="muted">{c.label}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}

const nav = [
  { to: "/", label: "Dashboard", icon: "📊" },
  { to: "/employees", label: "Employees", icon: "👥" },
  { to: "/leaves", label: "Leave Management", icon: "🌴" },
  { to: "/inventory", label: "Inventory", icon: "📦" },
  { to: "/purchase-orders", label: "Procurement", icon: "🧾" },
  { to: "/assets", label: "Assets", icon: "💻" },
  { to: "/visitors", label: "Visitors", icon: "🪪" },
];

function Shell({ children }: { children: React.ReactNode }) {
  const user = currentUser();
  const navigate = useNavigate();
  if (!getToken()) return <Navigate to="/login" replace />;
  return (
    <div className="shell">
      <aside>
        <div className="logo">🏢 ERP</div>
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === "/"}>{n.icon} {n.label}</NavLink>
        ))}
        <div className="spacer" />
        <div className="user">
          <div>{user?.name}</div>
          <button className="btn small" onClick={() => { logout(); navigate("/login"); }}>Logout</button>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Shell><Dashboard /></Shell>} />
        <Route path="/employees" element={<Shell><CrudPage title="Employees" resource="employees" badgeKey="status" fields={[
          { key: "empCode", label: "Emp Code" }, { key: "name", label: "Name" }, { key: "email", label: "Email" },
          { key: "department", label: "Department" }, { key: "designation", label: "Designation" },
          { key: "branch", label: "Branch" },
          { key: "status", label: "Status", type: "select", options: ["ACTIVE", "ON LEAVE", "RESIGNED"] },
        ]} /></Shell>} />
        <Route path="/leaves" element={<Shell><CrudPage title="Leave Management" resource="leaves" badgeKey="status" fields={[
          { key: "employeeName", label: "Employee" },
          { key: "type", label: "Type", type: "select", options: ["CASUAL", "SICK", "EARNED"] },
          { key: "fromDate", label: "From", type: "date" }, { key: "toDate", label: "To", type: "date" },
          { key: "reason", label: "Reason" },
          { key: "status", label: "Status", type: "select", options: ["PENDING", "APPROVED", "REJECTED"] },
        ]} /></Shell>} />
        <Route path="/inventory" element={<Shell><CrudPage title="Inventory" resource="inventory" fields={[
          { key: "sku", label: "SKU" }, { key: "name", label: "Item" }, { key: "category", label: "Category" },
          { key: "warehouse", label: "Warehouse" }, { key: "quantity", label: "Qty", type: "number" },
          { key: "unitPrice", label: "Unit Price (₹)", type: "number" },
        ]} /></Shell>} />
        <Route path="/purchase-orders" element={<Shell><CrudPage title="Procurement" resource="purchase-orders" badgeKey="status" fields={[
          { key: "poNumber", label: "PO #" }, { key: "vendor", label: "Vendor" }, { key: "item", label: "Item" },
          { key: "quantity", label: "Qty", type: "number" }, { key: "amount", label: "Amount (₹)", type: "number" },
          { key: "status", label: "Status", type: "select", options: ["PENDING", "APPROVED", "RECEIVED", "REJECTED"] },
        ]} /></Shell>} />
        <Route path="/assets" element={<Shell><CrudPage title="Asset Management" resource="assets" badgeKey="status" fields={[
          { key: "assetTag", label: "Asset Tag" }, { key: "name", label: "Asset" }, { key: "category", label: "Category" },
          { key: "status", label: "Status", type: "select", options: ["AVAILABLE", "ALLOCATED", "MAINTENANCE", "RETIRED"] },
          { key: "assignedTo", label: "Assigned To" }, { key: "value", label: "Value (₹)", type: "number" },
        ]} /></Shell>} />
        <Route path="/visitors" element={<Shell><CrudPage title="Visitor Management" resource="visitors" fields={[
          { key: "passNumber", label: "Pass #" }, { key: "name", label: "Visitor" }, { key: "company", label: "Company" },
          { key: "host", label: "Host" }, { key: "purpose", label: "Purpose" },
          { key: "checkInAt", label: "Check-In" }, { key: "checkOutAt", label: "Check-Out" },
        ]} /></Shell>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

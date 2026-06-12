import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

dotenv.config();
const prisma = new PrismaClient();
const app = express();
const JWT_SECRET = process.env.JWT_SECRET || "erp-dev-secret";

app.use(cors());
app.use(express.json());

// ---------- Auth ----------
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "8h" });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

const auth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
};

// ---------- Generic CRUD factory ----------
const crud = (model, opts = {}) => {
  const r = express.Router();
  r.get("/", async (req, res) => {
    const rows = await prisma[model].findMany({ orderBy: { id: "desc" }, ...(opts.include ? { include: opts.include } : {}) });
    res.json(rows);
  });
  r.post("/", async (req, res) => {
    try {
      const row = await prisma[model].create({ data: req.body });
      res.status(201).json(row);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  r.put("/:id", async (req, res) => {
    try {
      const row = await prisma[model].update({ where: { id: Number(req.params.id) }, data: req.body });
      res.json(row);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  r.delete("/:id", async (req, res) => {
    try {
      await prisma[model].delete({ where: { id: Number(req.params.id) } });
      res.status(204).end();
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  return r;
};

app.use("/api/employees", auth, crud("employee"));
app.use("/api/leaves", auth, crud("leaveRequest", { include: { employee: true } }));
app.use("/api/inventory", auth, crud("inventoryItem"));
app.use("/api/purchase-orders", auth, crud("purchaseOrder"));
app.use("/api/assets", auth, crud("asset", { include: { employee: true } }));
app.use("/api/visitors", auth, crud("visitor"));

// ---------- Dashboard ----------
app.get("/api/dashboard", auth, async (_req, res) => {
  const [employees, pendingLeaves, inventoryItems, openPOs, assets, visitorsToday] = await Promise.all([
    prisma.employee.count({ where: { status: "ACTIVE" } }),
    prisma.leaveRequest.count({ where: { status: "PENDING" } }),
    prisma.inventoryItem.count(),
    prisma.purchaseOrder.count({ where: { status: "PENDING" } }),
    prisma.asset.count(),
    prisma.visitor.count({ where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } }),
  ]);
  res.json({ employees, pendingLeaves, inventoryItems, openPOs, assets, visitorsToday });
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`ERP API running on http://localhost:${PORT}`));

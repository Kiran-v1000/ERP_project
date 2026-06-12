import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin@123", 10);
  await prisma.user.upsert({
    where: { email: "admin@erp.com" },
    update: {},
    create: { email: "admin@erp.com", passwordHash, name: "System Admin", role: "ADMIN" },
  });

  const employees = [
    { empCode: "EMP001", name: "Ravi Kumar", email: "ravi@erp.com", department: "Engineering", designation: "Senior Engineer", branch: "Bangalore" },
    { empCode: "EMP002", name: "Priya Sharma", email: "priya@erp.com", department: "HR", designation: "HR Manager", branch: "Bangalore" },
    { empCode: "EMP003", name: "Arjun Mehta", email: "arjun@erp.com", department: "Finance", designation: "Accountant", branch: "Pune" },
    { empCode: "EMP004", name: "Sneha Reddy", email: "sneha@erp.com", department: "Sales", designation: "Sales Lead", branch: "Hyderabad" },
  ];
  for (const e of employees) {
    await prisma.employee.upsert({ where: { empCode: e.empCode }, update: {}, create: e });
  }

  const inventory = [
    { sku: "SKU-1001", name: "Dell Latitude 5440", category: "Laptops", warehouse: "BLR-WH1", quantity: 25, unitPrice: 78000 },
    { sku: "SKU-1002", name: "Logitech MX Keys", category: "Peripherals", warehouse: "BLR-WH1", quantity: 60, unitPrice: 9500 },
    { sku: "SKU-1003", name: "HP LaserJet Pro", category: "Printers", warehouse: "PUN-WH1", quantity: 8, unitPrice: 32000 },
  ];
  for (const i of inventory) {
    await prisma.inventoryItem.upsert({ where: { sku: i.sku }, update: {}, create: i });
  }

  await prisma.purchaseOrder.upsert({
    where: { poNumber: "PO-2026-001" },
    update: {},
    create: { poNumber: "PO-2026-001", vendor: "TechSupply Pvt Ltd", item: "Dell Latitude 5440", quantity: 10, amount: 780000, status: "PENDING" },
  });

  await prisma.asset.upsert({
    where: { assetTag: "AST-0001" },
    update: {},
    create: { assetTag: "AST-0001", name: "MacBook Pro 14", category: "Laptop", status: "ALLOCATED", employeeId: 1, value: 195000 },
  });

  console.log("Seed complete. Login: admin@erp.com / Admin@123");
}

main().finally(() => prisma.$disconnect());

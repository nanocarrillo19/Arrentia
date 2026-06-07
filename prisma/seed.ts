import { PrismaClient } from "@prisma/client";
import { addMonths } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  const prop1 = await prisma.property.create({
    data: { name: "Local Centro A", address: "Av. Juárez 123, Centro, CDMX", type: "local", description: "Local comercial planta baja, 45m²" },
  });
  const prop2 = await prisma.property.create({
    data: { name: "Bodega Industrial 1", address: "Blvd. Industrial 456, Naucalpan", type: "bodega", description: "Bodega 120m² con acceso de trailer" },
  });

  const tenant1 = await prisma.tenant.create({
    data: { firstName: "Carlos", lastName: "Mendoza", email: "carlos@ejemplo.com", phone: "+5215512345678", whatsapp: "+5215512345678", rfc: "MEMC850101AB1" },
  });
  const tenant2 = await prisma.tenant.create({
    data: { firstName: "Ana", lastName: "Rodríguez", email: "ana@negocio.com", phone: "+5215587654321", rfc: "ROAA900215XY2" },
  });

  const start1 = new Date("2024-01-01");
  const end1 = new Date("2025-12-31");
  const contract1 = await prisma.contract.create({
    data: {
      propertyId: prop1.id,
      tenantId: tenant1.id,
      startDate: start1,
      endDate: end1,
      monthlyRent: 15000,
      depositAmount: 30000,
      paymentDay: 5,
      currency: "MXN",
      status: "active",
    },
  });

  // Generate payments
  const payments1 = [];
  let d = new Date(2024, 0, 5);
  while (d <= end1) {
    payments1.push({ contractId: contract1.id, amount: 15000, dueDate: new Date(d), status: d < new Date() ? "paid" : "pending", paidDate: d < new Date() ? new Date(d) : null });
    d = addMonths(d, 1);
  }
  await prisma.payment.createMany({ data: payments1 });

  const start2 = new Date("2025-06-01");
  const end2 = new Date("2025-08-30");
  const contract2 = await prisma.contract.create({
    data: {
      propertyId: prop2.id,
      tenantId: tenant2.id,
      startDate: start2,
      endDate: end2,
      monthlyRent: 25000,
      depositAmount: 50000,
      paymentDay: 1,
      currency: "MXN",
      status: "active",
    },
  });

  await prisma.payment.createMany({
    data: [
      { contractId: contract2.id, amount: 25000, dueDate: new Date("2025-06-01"), status: "paid", paidDate: new Date("2025-06-01") },
      { contractId: contract2.id, amount: 25000, dueDate: new Date("2025-07-01"), status: "pending" },
      { contractId: contract2.id, amount: 25000, dueDate: new Date("2025-08-01"), status: "pending" },
    ],
  });

  console.log("✓ Datos de ejemplo creados");
}

main().catch(console.error).finally(() => prisma.$disconnect());

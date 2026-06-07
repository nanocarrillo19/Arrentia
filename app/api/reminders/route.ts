import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendWhatsApp, formatRentReminder, formatOwnerReminder, formatContractExpiryReminder } from "@/lib/whatsapp";
import { addDays, differenceInDays } from "date-fns";

export async function POST(req: Request) {
  const { type, contractId, paymentId } = await req.json();

  if (type === "payment" && paymentId) {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { contract: { include: { tenant: true, property: true } } },
    });
    if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });

    const { tenant, property } = payment.contract;
    const tenantPhone = tenant.whatsapp || tenant.phone;
    const ownerPhone = process.env.OWNER_WHATSAPP!;

    const tenantMsg = formatRentReminder(
      `${tenant.firstName} ${tenant.lastName}`,
      property.name,
      payment.amount,
      payment.dueDate,
      payment.contract.currency
    );

    const ownerMsg = formatOwnerReminder(
      `${tenant.firstName} ${tenant.lastName}`,
      property.name,
      payment.amount,
      payment.dueDate,
      payment.contract.currency
    );

    const [tenantResult, ownerResult] = await Promise.all([
      sendWhatsApp(tenantPhone, tenantMsg),
      sendWhatsApp(ownerPhone, ownerMsg),
    ]);

    await prisma.reminder.createMany({
      data: [
        { type: "payment", paymentId, sentTo: "tenant", phone: tenantPhone, message: tenantMsg, status: tenantResult.success ? "sent" : "failed" },
        { type: "payment", paymentId, sentTo: "owner", phone: ownerPhone, message: ownerMsg, status: ownerResult.success ? "sent" : "failed" },
      ],
    });

    return NextResponse.json({ ok: true, tenant: tenantResult, owner: ownerResult });
  }

  if (type === "contract_expiry" && contractId) {
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: { tenant: true, property: true },
    });
    if (!contract) return NextResponse.json({ error: "Contract not found" }, { status: 404 });

    const daysLeft = differenceInDays(contract.endDate, new Date());
    const tenantPhone = contract.tenant.whatsapp || contract.tenant.phone;
    const ownerPhone = process.env.OWNER_WHATSAPP!;

    const msg = formatContractExpiryReminder(
      `${contract.tenant.firstName} ${contract.tenant.lastName}`,
      contract.property.name,
      contract.endDate,
      daysLeft
    );

    const [tenantResult, ownerResult] = await Promise.all([
      sendWhatsApp(tenantPhone, msg),
      sendWhatsApp(ownerPhone, msg),
    ]);

    await prisma.reminder.createMany({
      data: [
        { type: "contract_expiry", contractId, sentTo: "tenant", phone: tenantPhone, message: msg, status: tenantResult.success ? "sent" : "failed" },
        { type: "contract_expiry", contractId, sentTo: "owner", phone: ownerPhone, message: msg, status: ownerResult.success ? "sent" : "failed" },
      ],
    });

    return NextResponse.json({ ok: true, tenant: tenantResult, owner: ownerResult });
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}

// Cron-style: send automatic reminders for upcoming payments and expiring contracts
export async function GET() {
  const today = new Date();
  const in5Days = addDays(today, 5);
  const in30Days = addDays(today, 30);

  // Payments due in 5 days
  const upcomingPayments = await prisma.payment.findMany({
    where: {
      status: "pending",
      dueDate: { gte: today, lte: in5Days },
    },
    include: { contract: { include: { tenant: true, property: true } } },
  });

  // Contracts expiring in 30 days
  const expiringContracts = await prisma.contract.findMany({
    where: {
      status: "active",
      endDate: { gte: today, lte: in30Days },
    },
    include: { tenant: true, property: true },
  });

  const results = { payments: 0, contracts: 0, errors: 0 };

  for (const payment of upcomingPayments) {
    try {
      const { tenant, property } = payment.contract;
      const tenantPhone = tenant.whatsapp || tenant.phone;
      const ownerPhone = process.env.OWNER_WHATSAPP!;

      const tenantMsg = formatRentReminder(`${tenant.firstName} ${tenant.lastName}`, property.name, payment.amount, payment.dueDate, payment.contract.currency);
      const ownerMsg = formatOwnerReminder(`${tenant.firstName} ${tenant.lastName}`, property.name, payment.amount, payment.dueDate, payment.contract.currency);

      await Promise.all([sendWhatsApp(tenantPhone, tenantMsg), sendWhatsApp(ownerPhone, ownerMsg)]);
      results.payments++;
    } catch {
      results.errors++;
    }
  }

  for (const contract of expiringContracts) {
    try {
      const daysLeft = differenceInDays(contract.endDate, today);
      const tenantPhone = contract.tenant.whatsapp || contract.tenant.phone;
      const ownerPhone = process.env.OWNER_WHATSAPP!;
      const msg = formatContractExpiryReminder(`${contract.tenant.firstName} ${contract.tenant.lastName}`, contract.property.name, contract.endDate, daysLeft);
      await Promise.all([sendWhatsApp(tenantPhone, msg), sendWhatsApp(ownerPhone, msg)]);
      results.contracts++;
    } catch {
      results.errors++;
    }
  }

  return NextResponse.json(results);
}

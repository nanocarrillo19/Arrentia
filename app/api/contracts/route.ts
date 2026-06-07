import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addMonths } from "date-fns";

export async function GET() {
  const contracts = await prisma.contract.findMany({
    include: { property: true, tenant: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(contracts);
}

export async function POST(req: Request) {
  const data = await req.json();
  const { propertyId, tenantId, startDate, endDate, monthlyRent, depositAmount, paymentDay, currency, notes } = data;

  const contract = await prisma.contract.create({
    data: {
      propertyId,
      tenantId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      monthlyRent: parseFloat(monthlyRent),
      depositAmount: parseFloat(depositAmount || 0),
      paymentDay: parseInt(paymentDay),
      currency: currency || "MXN",
      notes,
    },
  });

  // Generate monthly payments for the contract duration
  const start = new Date(startDate);
  const end = new Date(endDate);
  let current = new Date(start.getFullYear(), start.getMonth(), parseInt(paymentDay));
  if (current < start) current = addMonths(current, 1);

  const payments = [];
  while (current <= end) {
    payments.push({
      contractId: contract.id,
      amount: parseFloat(monthlyRent),
      dueDate: new Date(current),
      status: "pending",
    });
    current = addMonths(current, 1);
  }

  if (payments.length > 0) {
    await prisma.payment.createMany({ data: payments });
  }

  return NextResponse.json(contract, { status: 201 });
}

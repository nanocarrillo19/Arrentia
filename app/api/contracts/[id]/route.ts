import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const contract = await prisma.contract.findUnique({
    where: { id },
    include: {
      property: true,
      tenant: true,
      payments: { orderBy: { dueDate: "asc" } },
    },
  });
  if (!contract) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(contract);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await req.json();
  const contract = await prisma.contract.update({
    where: { id },
    data: {
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
      monthlyRent: data.monthlyRent ? parseFloat(data.monthlyRent) : undefined,
      depositAmount: data.depositAmount !== undefined ? parseFloat(data.depositAmount) : undefined,
      paymentDay: data.paymentDay ? parseInt(data.paymentDay) : undefined,
    },
  });
  return NextResponse.json(contract);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.payment.deleteMany({ where: { contractId: id } });
  await prisma.contract.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

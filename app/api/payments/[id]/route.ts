import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await req.json();
  const payment = await prisma.payment.update({
    where: { id },
    data: {
      status: data.status,
      paidDate: data.status === "paid" ? new Date() : null,
      notes: data.notes,
      amount: data.amount ? parseFloat(data.amount) : undefined,
    },
  });
  return NextResponse.json(payment);
}

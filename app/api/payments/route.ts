import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const contractId = searchParams.get("contractId");

  const payments = await prisma.payment.findMany({
    where: contractId ? { contractId } : undefined,
    include: { contract: { include: { property: true, tenant: true } } },
    orderBy: { dueDate: "asc" },
  });
  return NextResponse.json(payments);
}

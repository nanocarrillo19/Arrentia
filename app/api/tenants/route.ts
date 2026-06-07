import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const tenants = await prisma.tenant.findMany({
    include: {
      contracts: {
        include: { property: true },
        where: { status: "active" },
      },
    },
    orderBy: { lastName: "asc" },
  });
  return NextResponse.json(tenants);
}

export async function POST(req: Request) {
  const data = await req.json();
  const tenant = await prisma.tenant.create({ data });
  return NextResponse.json(tenant, { status: 201 });
}

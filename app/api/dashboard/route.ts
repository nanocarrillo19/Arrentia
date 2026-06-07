import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addDays, differenceInDays } from "date-fns";

export async function GET() {
  const today = new Date();
  const in7Days = addDays(today, 7);
  const in30Days = addDays(today, 30);
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  const [
    totalProperties,
    activeContracts,
    totalTenants,
    upcomingPayments,
    overduePayments,
    expiringContracts,
    monthlyIncome,
    pendingThisMonth,
  ] = await Promise.all([
    prisma.property.count(),
    prisma.contract.count({ where: { status: "active" } }),
    prisma.tenant.count(),
    prisma.payment.findMany({
      where: { status: "pending", dueDate: { gte: today, lte: in7Days } },
      include: { contract: { include: { tenant: true, property: true } } },
      orderBy: { dueDate: "asc" },
    }),
    prisma.payment.findMany({
      where: { status: { in: ["pending", "late"] }, dueDate: { lt: today } },
      include: { contract: { include: { tenant: true, property: true } } },
      orderBy: { dueDate: "asc" },
    }),
    prisma.contract.findMany({
      where: { status: "active", endDate: { gte: today, lte: in30Days } },
      include: { tenant: true, property: true },
      orderBy: { endDate: "asc" },
    }),
    prisma.payment.aggregate({
      where: { status: "paid", paidDate: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: { status: "pending", dueDate: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),
  ]);

  const expiringWithDays = expiringContracts.map((c) => ({
    ...c,
    daysLeft: differenceInDays(c.endDate, today),
  }));

  return NextResponse.json({
    stats: {
      totalProperties,
      activeContracts,
      totalTenants,
      monthlyIncome: monthlyIncome._sum.amount || 0,
      pendingThisMonth: pendingThisMonth._sum.amount || 0,
      overdueCount: overduePayments.length,
    },
    upcomingPayments,
    overduePayments,
    expiringContracts: expiringWithDays,
  });
}

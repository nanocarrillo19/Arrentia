"use client";
import { useEffect, useState } from "react";
import { Building2, Users, FileText, DollarSign, AlertTriangle, Clock, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Link from "next/link";

interface DashboardData {
  stats: {
    totalProperties: number;
    activeContracts: number;
    totalTenants: number;
    monthlyIncome: number;
    pendingThisMonth: number;
    overdueCount: number;
  };
  upcomingPayments: any[];
  overduePayments: any[];
  expiringContracts: any[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400">Cargando...</div>;
  if (!data) return null;

  const { stats } = data;

  const statCards = [
    { label: "Propiedades", value: stats.totalProperties, icon: Building2, color: "bg-blue-50 text-blue-600" },
    { label: "Contratos Activos", value: stats.activeContracts, icon: FileText, color: "bg-indigo-50 text-indigo-600" },
    { label: "Inquilinos", value: stats.totalTenants, icon: Users, color: "bg-purple-50 text-purple-600" },
    {
      label: "Cobrado este mes",
      value: `$${stats.monthlyIncome.toLocaleString("es-MX")}`,
      icon: TrendingUp,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Por cobrar (mes)",
      value: `$${stats.pendingThisMonth.toLocaleString("es-MX")}`,
      icon: DollarSign,
      color: "bg-yellow-50 text-yellow-600",
    },
    {
      label: "Pagos Vencidos",
      value: stats.overdueCount,
      icon: AlertTriangle,
      color: stats.overdueCount > 0 ? "bg-red-50 text-red-600" : "bg-slate-50 text-slate-400",
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-slate-500 mt-1">
          {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming Payments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              Cobros próximos (7 días)
            </h3>
            <Link href="/payments" className="text-sm text-indigo-600 hover:underline">Ver todos</Link>
          </div>
          {data.upcomingPayments.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">Sin cobros próximos</p>
          ) : (
            <div className="space-y-3">
              {data.upcomingPayments.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {p.contract.tenant.firstName} {p.contract.tenant.lastName}
                    </p>
                    <p className="text-xs text-slate-500">{p.contract.property.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900">${p.amount.toLocaleString("es-MX")}</p>
                    <p className="text-xs text-slate-500">{format(new Date(p.dueDate), "dd/MM/yyyy")}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Overdue Payments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Pagos vencidos
            </h3>
          </div>
          {data.overduePayments.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">Sin pagos vencidos ✓</p>
          ) : (
            <div className="space-y-3">
              {data.overduePayments.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {p.contract.tenant.firstName} {p.contract.tenant.lastName}
                    </p>
                    <p className="text-xs text-slate-500">{p.contract.property.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-600">${p.amount.toLocaleString("es-MX")}</p>
                    <p className="text-xs text-red-400">{format(new Date(p.dueDate), "dd/MM/yyyy")}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expiring Contracts */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-orange-500" />
              Contratos por vencer (30 días)
            </h3>
            <Link href="/contracts" className="text-sm text-indigo-600 hover:underline">Ver todos</Link>
          </div>
          {data.expiringContracts.length === 0 ? (
            <p className="text-slate-400 text-sm py-4 text-center">Sin contratos por vencer ✓</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {data.expiringContracts.map((c: any) => (
                <div key={c.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{c.property.name}</p>
                    <p className="text-xs text-slate-600">{c.tenant.firstName} {c.tenant.lastName}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded-lg">
                      {c.daysLeft} días
                    </span>
                    <p className="text-xs text-slate-500 mt-1">{format(new Date(c.endDate), "dd/MM/yyyy")}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

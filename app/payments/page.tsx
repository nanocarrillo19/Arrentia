"use client";
import { useEffect, useState } from "react";
import { CreditCard, Check, AlertTriangle, Clock, Send, Filter } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface Payment {
  id: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: string;
  notes?: string;
  contract: {
    id: string;
    monthlyRent: number;
    currency: string;
    tenant: { id: string; firstName: string; lastName: string };
    property: { id: string; name: string };
  };
}

const STATUS_FILTER = ["all", "pending", "paid", "late"];

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filter, setFilter] = useState("all");
  const [sending, setSending] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/payments")
      .then((r) => r.json())
      .then(setPayments)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markPaid = async (id: string) => {
    await fetch(`/api/payments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "paid" }),
    });
    load();
  };

  const markPending = async (id: string) => {
    await fetch(`/api/payments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "pending" }),
    });
    load();
  };

  const sendReminder = async (paymentId: string) => {
    setSending(paymentId);
    await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "payment", paymentId }),
    });
    setSending(null);
    alert("Recordatorio de pago enviado por WhatsApp");
  };

  const filtered = payments.filter((p) => filter === "all" || p.status === filter);

  const summary = {
    pending: payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0),
    paid: payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0),
    late: payments.filter((p) => p.status === "late" || (p.status === "pending" && new Date(p.dueDate) < new Date())).length,
  };

  const statusIcon = (p: Payment) => {
    const overdue = p.status === "pending" && new Date(p.dueDate) < new Date();
    if (p.status === "paid") return <Check className="w-4 h-4 text-green-500" />;
    if (overdue || p.status === "late") return <AlertTriangle className="w-4 h-4 text-red-500" />;
    return <Clock className="w-4 h-4 text-yellow-500" />;
  };

  const statusBadge = (p: Payment) => {
    const overdue = p.status === "pending" && new Date(p.dueDate) < new Date();
    if (p.status === "paid") return <span className="badge-paid">Pagado</span>;
    if (overdue || p.status === "late") return <span className="badge-late">Vencido</span>;
    return <span className="badge-pending">Pendiente</span>;
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Pagos</h2>
        <p className="text-slate-500 mt-1">Control de pagos de renta</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card bg-yellow-50 border-yellow-100">
          <p className="text-sm text-yellow-700 font-medium">Por cobrar</p>
          <p className="text-2xl font-bold text-yellow-900 mt-1">${summary.pending.toLocaleString("es-MX")}</p>
        </div>
        <div className="card bg-green-50 border-green-100">
          <p className="text-sm text-green-700 font-medium">Cobrado</p>
          <p className="text-2xl font-bold text-green-900 mt-1">${summary.paid.toLocaleString("es-MX")}</p>
        </div>
        <div className="card bg-red-50 border-red-100">
          <p className="text-sm text-red-700 font-medium">Vencidos</p>
          <p className="text-2xl font-bold text-red-900 mt-1">{summary.late}</p>
        </div>
      </div>

      <div className="flex gap-2">
        {STATUS_FILTER.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${filter === f ? "bg-indigo-600 text-white" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}
          >
            {f === "all" ? "Todos" : f === "pending" ? "Pendientes" : f === "paid" ? "Pagados" : "Vencidos"}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Estado</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Propiedad / Inquilino</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Monto</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Fecha límite</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Pagado</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map((p) => {
              const overdue = p.status === "pending" && new Date(p.dueDate) < new Date();
              return (
                <tr key={p.id} className={`hover:bg-slate-50 transition-colors ${overdue ? "bg-red-50/30" : ""}`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {statusIcon(p)}
                      {statusBadge(p)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-900">{p.contract.property.name}</p>
                    <p className="text-xs text-slate-500">{p.contract.tenant.firstName} {p.contract.tenant.lastName}</p>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    ${p.amount.toLocaleString("es-MX")} <span className="text-xs font-normal text-slate-400">{p.contract.currency}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {format(new Date(p.dueDate), "dd MMM yyyy", { locale: es })}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {p.paidDate ? format(new Date(p.paidDate), "dd MMM yyyy", { locale: es }) : "—"}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 justify-end">
                      {p.status !== "paid" && (
                        <>
                          <button
                            className="p-1.5 hover:bg-green-50 rounded-lg"
                            title="Marcar como pagado"
                            onClick={() => markPaid(p.id)}
                          >
                            <Check className="w-4 h-4 text-green-500" />
                          </button>
                          <button
                            className="p-1.5 hover:bg-blue-50 rounded-lg"
                            title="Enviar recordatorio de pago por WhatsApp"
                            onClick={() => sendReminder(p.id)}
                            disabled={sending === p.id}
                          >
                            <Send className="w-4 h-4 text-blue-500" />
                          </button>
                        </>
                      )}
                      {p.status === "paid" && (
                        <button
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-xs text-slate-400"
                          title="Marcar como pendiente"
                          onClick={() => markPending(p.id)}
                        >
                          Deshacer
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Sin pagos en esta categoría</p>
          </div>
        )}
      </div>
    </div>
  );
}

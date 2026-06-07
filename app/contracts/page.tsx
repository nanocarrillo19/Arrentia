"use client";
import { useEffect, useState } from "react";
import { Plus, FileText, Upload, Pencil, Trash2, ExternalLink, Send } from "lucide-react";
import Modal from "@/components/Modal";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface Contract {
  id: string;
  propertyId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  depositAmount: number;
  paymentDay: number;
  currency: string;
  status: string;
  notes?: string;
  documentPath?: string;
  property: { id: string; name: string };
  tenant: { id: string; firstName: string; lastName: string };
}

const emptyForm = {
  propertyId: "",
  tenantId: "",
  startDate: "",
  endDate: "",
  monthlyRent: "",
  depositAmount: "",
  paymentDay: "1",
  currency: "MXN",
  notes: "",
};

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [tenants, setTenants] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Contract | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState<string | null>(null);
  const [sending, setSending] = useState<string | null>(null);

  const load = () => {
    Promise.all([
      fetch("/api/contracts").then((r) => r.json()),
      fetch("/api/properties").then((r) => r.json()),
      fetch("/api/tenants").then((r) => r.json()),
    ]).then(([c, p, t]) => { setContracts(c); setProperties(p); setTenants(t); });
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (c: Contract) => {
    setEditing(c);
    setForm({
      propertyId: c.propertyId,
      tenantId: c.tenantId,
      startDate: c.startDate.slice(0, 10),
      endDate: c.endDate.slice(0, 10),
      monthlyRent: c.monthlyRent.toString(),
      depositAmount: c.depositAmount.toString(),
      paymentDay: c.paymentDay.toString(),
      currency: c.currency,
      notes: c.notes || "",
    });
    setShowModal(true);
  };

  const save = async () => {
    const url = editing ? `/api/contracts/${editing.id}` : "/api/contracts";
    const method = editing ? "PUT" : "POST";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setShowModal(false);
    load();
  };

  const del = async (id: string) => {
    if (!confirm("¿Eliminar este contrato y sus pagos?")) return;
    await fetch(`/api/contracts/${id}`, { method: "DELETE" });
    load();
  };

  const uploadDoc = async (contractId: string, file: File) => {
    setUploading(contractId);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("contractId", contractId);
    await fetch("/api/upload", { method: "POST", body: fd });
    setUploading(null);
    load();
  };

  const sendReminder = async (contractId: string) => {
    setSending(contractId);
    await fetch("/api/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "contract_expiry", contractId }),
    });
    setSending(null);
    alert("Recordatorio de vencimiento enviado por WhatsApp");
  };

  const statusLabel = (s: string) => ({ active: "Activo", expired: "Vencido", terminated: "Terminado" }[s] || s);
  const statusClass = (s: string) => ({ active: "badge-active", expired: "badge-expired", terminated: "badge-expired" }[s] || "badge-pending");

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Contratos</h2>
          <p className="text-slate-500 mt-1">{contracts.length} contratos registrados</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
          <Plus className="w-4 h-4" /> Nuevo Contrato
        </button>
      </div>

      <div className="space-y-3">
        {contracts.map((c) => {
          const daysLeft = Math.ceil((new Date(c.endDate).getTime() - Date.now()) / 86400000);
          const expiringSoon = c.status === "active" && daysLeft <= 30 && daysLeft > 0;
          return (
            <div key={c.id} className={`card ${expiringSoon ? "border-orange-200 bg-orange-50/30" : ""}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-900">{c.property.name}</h3>
                      <span className={statusClass(c.status)}>{statusLabel(c.status)}</span>
                      {expiringSoon && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                          Vence en {daysLeft} días
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 mt-0.5">
                      {c.tenant.firstName} {c.tenant.lastName}
                    </p>
                    <div className="flex items-center gap-4 mt-2 flex-wrap text-sm text-slate-500">
                      <span>
                        <span className="font-medium text-slate-900">${c.monthlyRent.toLocaleString("es-MX")}</span> {c.currency}/mes
                      </span>
                      <span>Día de pago: {c.paymentDay}</span>
                      <span>{format(new Date(c.startDate), "dd/MM/yyyy")} – {format(new Date(c.endDate), "dd/MM/yyyy")}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {c.documentPath ? (
                    <a href={c.documentPath} target="_blank" rel="noopener noreferrer" className="p-1.5 hover:bg-slate-100 rounded-lg" title="Ver contrato">
                      <ExternalLink className="w-4 h-4 text-indigo-500" />
                    </a>
                  ) : (
                    <label className="p-1.5 hover:bg-slate-100 rounded-lg cursor-pointer" title="Subir contrato">
                      {uploading === c.id ? (
                        <span className="text-xs text-slate-400">...</span>
                      ) : (
                        <Upload className="w-4 h-4 text-slate-400" />
                      )}
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => e.target.files && uploadDoc(c.id, e.target.files[0])}
                      />
                    </label>
                  )}
                  {c.status === "active" && (
                    <button
                      className="p-1.5 hover:bg-green-50 rounded-lg"
                      title="Enviar recordatorio de vencimiento"
                      onClick={() => sendReminder(c.id)}
                      disabled={sending === c.id}
                    >
                      <Send className="w-4 h-4 text-green-500" />
                    </button>
                  )}
                  <button className="p-1.5 hover:bg-slate-100 rounded-lg" onClick={() => openEdit(c)}>
                    <Pencil className="w-4 h-4 text-slate-400" />
                  </button>
                  <button className="p-1.5 hover:bg-red-50 rounded-lg" onClick={() => del(c.id)}>
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              </div>
              {c.notes && <p className="mt-3 text-xs text-slate-400 ml-14">{c.notes}</p>}
            </div>
          );
        })}

        {contracts.length === 0 && (
          <div className="card text-center py-12 text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No hay contratos registrados</p>
            <button className="btn-primary mt-4" onClick={openCreate}>Crear primer contrato</button>
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? "Editar Contrato" : "Nuevo Contrato"}>
        <div className="space-y-4">
          <div>
            <label className="label">Propiedad</label>
            <select className="input" value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value })}>
              <option value="">Selecciona una propiedad...</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Inquilino</label>
            <select className="input" value={form.tenantId} onChange={(e) => setForm({ ...form, tenantId: e.target.value })}>
              <option value="">Selecciona un inquilino...</option>
              {tenants.map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Inicio del contrato</label>
              <input className="input" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <label className="label">Fin del contrato</label>
              <input className="input" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Renta mensual</label>
              <input className="input" type="number" value={form.monthlyRent} onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })} placeholder="10000" />
            </div>
            <div>
              <label className="label">Depósito</label>
              <input className="input" type="number" value={form.depositAmount} onChange={(e) => setForm({ ...form, depositAmount: e.target.value })} placeholder="0" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Día de pago (1-31)</label>
              <input className="input" type="number" min="1" max="31" value={form.paymentDay} onChange={(e) => setForm({ ...form, paymentDay: e.target.value })} />
            </div>
            <div>
              <label className="label">Moneda</label>
              <select className="input" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
                <option value="MXN">MXN (Pesos)</option>
                <option value="USD">USD (Dólares)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Notas</label>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button className="btn-secondary flex-1" onClick={() => setShowModal(false)}>Cancelar</button>
            <button className="btn-primary flex-1" onClick={save}>Guardar</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

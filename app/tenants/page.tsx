"use client";
import { useEffect, useState } from "react";
import { Plus, Users, Phone, Mail, FileText, Pencil, Trash2, Search } from "lucide-react";
import Modal from "@/components/Modal";
import Link from "next/link";

interface Tenant {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  whatsapp?: string;
  rfc?: string;
  address?: string;
  notes?: string;
  contracts: any[];
}

const emptyForm = { firstName: "", lastName: "", email: "", phone: "", whatsapp: "", rfc: "", address: "", notes: "" };

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Tenant | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = () => fetch("/api/tenants").then((r) => r.json()).then(setTenants);
  useEffect(() => { load(); }, []);

  const filtered = tenants.filter((t) => {
    const q = search.toLowerCase();
    return `${t.firstName} ${t.lastName} ${t.email} ${t.phone} ${t.rfc}`.toLowerCase().includes(q);
  });

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (t: Tenant) => {
    setEditing(t);
    setForm({ firstName: t.firstName, lastName: t.lastName, email: t.email || "", phone: t.phone, whatsapp: t.whatsapp || "", rfc: t.rfc || "", address: t.address || "", notes: t.notes || "" });
    setShowModal(true);
  };

  const save = async () => {
    const url = editing ? `/api/tenants/${editing.id}` : "/api/tenants";
    const method = editing ? "PUT" : "POST";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setShowModal(false);
    load();
  };

  const del = async (id: string) => {
    if (!confirm("¿Eliminar este inquilino?")) return;
    await fetch(`/api/tenants/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Inquilinos</h2>
          <p className="text-slate-500 mt-1">{tenants.length} inquilinos registrados</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
          <Plus className="w-4 h-4" /> Nuevo Inquilino
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          className="input pl-10"
          placeholder="Buscar por nombre, email, RFC, teléfono..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Inquilino</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Contacto</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">RFC</th>
              <th className="text-left px-6 py-3 font-medium text-slate-500">Contratos</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-indigo-700">
                        {t.firstName[0]}{t.lastName[0]}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{t.firstName} {t.lastName}</p>
                      {t.address && <p className="text-xs text-slate-400 truncate max-w-48">{t.address}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{t.phone}</span>
                    </div>
                    {t.email && (
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Mail className="w-3.5 h-3.5" />
                        <span className="truncate max-w-40">{t.email}</span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">{t.rfc || "—"}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t.contracts.length} activo{t.contracts.length !== 1 ? "s" : ""}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1 justify-end">
                    <button className="p-1.5 hover:bg-slate-100 rounded-lg" onClick={() => openEdit(t)}>
                      <Pencil className="w-4 h-4 text-slate-400" />
                    </button>
                    <button className="p-1.5 hover:bg-red-50 rounded-lg" onClick={() => del(t.id)}>
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>{search ? "Sin resultados" : "No hay inquilinos registrados"}</p>
            {!search && <button className="btn-primary mt-4" onClick={openCreate}>Agregar primer inquilino</button>}
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? "Editar Inquilino" : "Nuevo Inquilino"}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Nombre(s)</label>
              <input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div>
              <label className="label">Apellidos</label>
              <input className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Teléfono</label>
            <input className="input" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+521234567890" />
          </div>
          <div>
            <label className="label">WhatsApp (si es diferente)</label>
            <input className="input" type="tel" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="+521234567890" />
          </div>
          <div>
            <label className="label">Correo electrónico</label>
            <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">RFC</label>
            <input className="input" value={form.rfc} onChange={(e) => setForm({ ...form, rfc: e.target.value })} placeholder="XAXX010101000" />
          </div>
          <div>
            <label className="label">Dirección</label>
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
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

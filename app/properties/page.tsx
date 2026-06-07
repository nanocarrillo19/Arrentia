"use client";
import { useEffect, useState } from "react";
import { Plus, Building2, MapPin, Users, Pencil, Trash2 } from "lucide-react";
import Modal from "@/components/Modal";

interface Property {
  id: string;
  name: string;
  address: string;
  type: string;
  description?: string;
  contracts: any[];
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [form, setForm] = useState({ name: "", address: "", type: "local", description: "" });

  const load = () => fetch("/api/properties").then((r) => r.json()).then(setProperties);
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ name: "", address: "", type: "local", description: "" }); setShowModal(true); };
  const openEdit = (p: Property) => { setEditing(p); setForm({ name: p.name, address: p.address, type: p.type, description: p.description || "" }); setShowModal(true); };

  const save = async () => {
    const url = editing ? `/api/properties/${editing.id}` : "/api/properties";
    const method = editing ? "PUT" : "POST";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setShowModal(false);
    load();
  };

  const del = async (id: string) => {
    if (!confirm("¿Eliminar esta propiedad?")) return;
    await fetch(`/api/properties/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Propiedades</h2>
          <p className="text-slate-500 mt-1">Locales y bodegas registrados</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
          <Plus className="w-4 h-4" /> Nueva Propiedad
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties.map((p) => (
          <div key={p.id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                <Building2 className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="flex gap-1">
                <button className="p-1.5 hover:bg-slate-100 rounded-lg" onClick={() => openEdit(p)}>
                  <Pencil className="w-4 h-4 text-slate-400" />
                </button>
                <button className="p-1.5 hover:bg-red-50 rounded-lg" onClick={() => del(p.id)}>
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
            <h3 className="font-semibold text-slate-900">{p.name}</h3>
            <div className="flex items-center gap-1 mt-1 text-slate-500 text-sm">
              <MapPin className="w-3.5 h-3.5" />
              <span className="truncate">{p.address}</span>
            </div>
            <div className="flex items-center justify-between mt-4">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${p.type === "local" ? "bg-blue-50 text-blue-700" : "bg-purple-50 text-purple-700"}`}>
                {p.type === "local" ? "Local" : "Bodega"}
              </span>
              <div className="flex items-center gap-1 text-slate-500 text-sm">
                <Users className="w-3.5 h-3.5" />
                <span>{p.contracts.length} inquilino{p.contracts.length !== 1 ? "s" : ""}</span>
              </div>
            </div>
            {p.description && <p className="mt-3 text-xs text-slate-400 line-clamp-2">{p.description}</p>}
          </div>
        ))}

        {properties.length === 0 && (
          <div className="col-span-3 card text-center py-12 text-slate-400">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No hay propiedades registradas</p>
            <button className="btn-primary mt-4" onClick={openCreate}>Agregar primera propiedad</button>
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? "Editar Propiedad" : "Nueva Propiedad"}>
        <div className="space-y-4">
          <div>
            <label className="label">Nombre</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Local Centro, Bodega Norte..." />
          </div>
          <div>
            <label className="label">Dirección</label>
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Calle, número, colonia..." />
          </div>
          <div>
            <label className="label">Tipo</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="local">Local</option>
              <option value="bodega">Bodega</option>
            </select>
          </div>
          <div>
            <label className="label">Descripción (opcional)</label>
            <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Características, medidas, etc." />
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

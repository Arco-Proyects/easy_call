import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Modal from '../../components/ui/Modal';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const empty = { name: '', slug: '', logoUrl: '', primaryColor: '#2563EB', secondaryColor: '#10B981' };

export default function TenantsPage() {
  const [tenants, setTenants] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = () => api.get('/tenants').then((r) => setTenants(r.data));
  useEffect(() => { load(); }, []);

  function openNew() { setForm(empty); setEditId(null); setModal(true); }
  function openEdit(t) { setForm({ name: t.name, slug: t.slug, logoUrl: t.logoUrl || '', primaryColor: t.primaryColor, secondaryColor: t.secondaryColor }); setEditId(t.id); setModal(true); }

  async function save() {
    if (editId) await api.put(`/tenants/${editId}`, form);
    else await api.post('/tenants', form);
    setModal(false);
    load();
  }

  async function del(id) {
    if (!confirm('¿Eliminar tenant?')) return;
    await api.delete(`/tenants/${id}`);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tenants</h1>
        <button onClick={openNew} className="btn-primary"><Plus size={16} />Nuevo tenant</button>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>{['Nombre', 'Slug', 'Colores', 'Estado', ''].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tenants.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{t.name}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{t.slug}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-5 h-5 rounded-full border" style={{ backgroundColor: t.primaryColor }} title={t.primaryColor} />
                    <span className="w-5 h-5 rounded-full border" style={{ backgroundColor: t.secondaryColor }} title={t.secondaryColor} />
                  </div>
                </td>
                <td className="px-4 py-3"><span className={`badge ${t.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{t.isActive ? 'Activo' : 'Inactivo'}</span></td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEdit(t)} className="btn btn-secondary btn-sm"><Pencil size={13} /></button>
                    <button onClick={() => del(t.id)} className="btn btn-danger btn-sm"><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Editar tenant' : 'Nuevo tenant'}>
        <div className="space-y-4">
          {[['Nombre', 'name', 'text'], ['Slug', 'slug', 'text'], ['Logo URL', 'logoUrl', 'url']].map(([label, key, type]) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input type={type} className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
          <div className="flex gap-4">
            {[['Color primario', 'primaryColor'], ['Color secundario', 'secondaryColor']].map(([label, key]) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input type="color" className="h-10 w-20 rounded border border-gray-300 cursor-pointer" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModal(false)} className="btn btn-secondary">Cancelar</button>
            <button onClick={save} className="btn-primary">Guardar</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

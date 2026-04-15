import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Modal from '../../components/ui/Modal';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';

const BRANCH_ID = 'branch-central';
const empty = { name: '', icon: '📋', description: '', avgAttentionMinutes: 10, sortOrder: 0, sectorId: '', prefix: 'A' };

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = () => {
    api.get(`/services?branchId=${BRANCH_ID}`).then((r) => setServices(r.data));
    api.get(`/sectors?branchId=${BRANCH_ID}`).then((r) => setSectors(r.data));
  };
  useEffect(load, []);

  function openNew() { setForm(empty); setEditId(null); setModal(true); }
  function openEdit(s) {
    setForm({ name: s.name, icon: s.icon, description: s.description || '', avgAttentionMinutes: s.avgAttentionMinutes, sortOrder: s.sortOrder, sectorId: s.queue?.sectorId || '', prefix: s.queue?.prefix || 'A' });
    setEditId(s.id); setModal(true);
  }

  async function save() {
    if (editId) await api.put(`/services/${editId}`, { ...form, branchId: BRANCH_ID });
    else await api.post('/services', { ...form, branchId: BRANCH_ID });
    setModal(false); load();
  }

  async function del(id) { if (!confirm('¿Eliminar servicio?')) return; await api.delete(`/services/${id}`); load(); }
  async function toggle(s) { await api.put(`/services/${s.id}`, { isActive: !s.isActive }); load(); }

  const F = ({ label, k, type = 'text', ...props }) => (
    <div>
      <label className="label">{label}</label>
      <input type={type} className="input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: type === 'number' ? +e.target.value : e.target.value })} {...props} />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Servicios</h1>
        <button onClick={openNew} className="btn-primary"><Plus size={16} />Nuevo servicio</button>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>{['#', 'Servicio', 'Cola', 'Sector', 'T. promedio', 'Estado', ''].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {services.map((s) => (
              <tr key={s.id} className={`hover:bg-gray-50 ${!s.isActive ? 'opacity-50' : ''}`}>
                <td className="px-4 py-3 text-gray-400 text-sm">{s.sortOrder}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{s.icon}</span>
                    <span className="text-sm font-medium text-gray-900">{s.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{s.queue?.prefix}-…</td>
                <td className="px-4 py-3 text-sm text-gray-500">{s.queue?.sector?.name || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{s.avgAttentionMinutes} min</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggle(s)}>
                    {s.isActive ? <ToggleRight size={24} className="text-green-500" /> : <ToggleLeft size={24} className="text-gray-400" />}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEdit(s)} className="btn btn-secondary btn-sm"><Pencil size={13} /></button>
                    <button onClick={() => del(s.id)} className="btn btn-danger btn-sm"><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Editar servicio' : 'Nuevo servicio'}>
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="w-24">
              <label className="label">Ícono</label>
              <input className="input text-2xl text-center" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
            </div>
            <div className="flex-1"><F label="Nombre" k="name" /></div>
          </div>
          <F label="Descripción" k="description" />
          <div className="grid grid-cols-2 gap-4">
            <F label="Tiempo promedio (min)" k="avgAttentionMinutes" type="number" min={1} />
            <F label="Orden" k="sortOrder" type="number" min={0} />
          </div>
          <div>
            <label className="label">Sector</label>
            <select className="input" value={form.sectorId} onChange={(e) => setForm({ ...form, sectorId: e.target.value })}>
              <option value="">— Seleccionar —</option>
              {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Prefijo de cola (ej: C, P, L)</label>
            <input className="input w-24" maxLength={3} value={form.prefix} onChange={(e) => setForm({ ...form, prefix: e.target.value.toUpperCase() })} />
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

import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const empty = { name: '', address: '', phone: '', tenantId: '' };

export default function BranchesPage() {
  const { user } = useAuth();
  const [branches, setBranches] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = () => api.get('/branches').then((r) => setBranches(r.data));
  useEffect(() => {
    load();
    if (user.role === 'SUPERADMIN') api.get('/tenants').then((r) => setTenants(r.data));
  }, [user.role]);

  function openNew() { setForm({ ...empty, tenantId: user.role !== 'SUPERADMIN' ? user.tenantId : '' }); setEditId(null); setModal(true); }
  function openEdit(b) { setForm({ name: b.name, address: b.address || '', phone: b.phone || '', tenantId: b.tenantId }); setEditId(b.id); setModal(true); }

  async function save() {
    if (editId) await api.put(`/branches/${editId}`, form);
    else await api.post('/branches', form);
    setModal(false);
    load();
  }

  async function del(id) {
    if (!confirm('¿Eliminar sucursal?')) return;
    await api.delete(`/branches/${id}`);
    load();
  }

  const F = ({ label, k, type = 'text' }) => (
    <div>
      <label className="label">{label}</label>
      <input type={type} className="input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Sucursales</h1>
        <button onClick={openNew} className="btn-primary"><Plus size={16} />Nueva sucursal</button>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>{['Nombre', 'Tenant', 'Dirección', 'Teléfono', ''].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {branches.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium">{b.name}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{b.tenant?.name}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{b.address || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{b.phone || '—'}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEdit(b)} className="btn btn-secondary btn-sm"><Pencil size={13} /></button>
                    <button onClick={() => del(b.id)} className="btn btn-danger btn-sm"><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Editar sucursal' : 'Nueva sucursal'}>
        <div className="space-y-4">
          {user.role === 'SUPERADMIN' && (
            <div>
              <label className="label">Tenant</label>
              <select className="input" value={form.tenantId} onChange={(e) => setForm({ ...form, tenantId: e.target.value })}>
                <option value="">— Seleccionar —</option>
                {tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          )}
          <F label="Nombre" k="name" />
          <F label="Dirección" k="address" />
          <F label="Teléfono" k="phone" />
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModal(false)} className="btn btn-secondary">Cancelar</button>
            <button onClick={save} className="btn-primary">Guardar</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

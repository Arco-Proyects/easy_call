import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const ROLES = ['ADMIN', 'OPERATOR'];
const empty = { name: '', email: '', password: '', role: 'OPERATOR', tenantId: '' };

export default function UsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = () => api.get('/users').then((r) => setUsers(r.data));
  useEffect(() => {
    load();
    if (user.role === 'SUPERADMIN') api.get('/tenants').then((r) => setTenants(r.data));
  }, [user.role]);

  function openNew() { setForm({ ...empty, tenantId: user.role !== 'SUPERADMIN' ? user.tenantId : '' }); setEditId(null); setModal(true); }
  function openEdit(u) { setForm({ name: u.name, email: u.email, password: '', role: u.role, tenantId: u.tenantId || '' }); setEditId(u.id); setModal(true); }

  async function save() {
    const payload = { ...form };
    if (!payload.password) delete payload.password;
    if (editId) await api.put(`/users/${editId}`, payload);
    else await api.post('/users', payload);
    setModal(false); load();
  }

  async function del(id) { if (!confirm('¿Eliminar usuario?')) return; await api.delete(`/users/${id}`); load(); }

  const roleColors = { SUPERADMIN: 'bg-red-100 text-red-700', ADMIN: 'bg-blue-100 text-blue-700', OPERATOR: 'bg-gray-100 text-gray-600' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
        <button onClick={openNew} className="btn-primary"><Plus size={16} />Nuevo usuario</button>
      </div>

      <div className="card overflow-hidden p-0">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>{['Nombre', 'Email', 'Rol', 'Estado', ''].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-900">{u.name}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{u.email}</td>
                <td className="px-4 py-3"><span className={`badge ${roleColors[u.role]}`}>{u.role}</span></td>
                <td className="px-4 py-3"><span className={`badge ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{u.isActive ? 'Activo' : 'Inactivo'}</span></td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEdit(u)} className="btn btn-secondary btn-sm"><Pencil size={13} /></button>
                    <button onClick={() => del(u.id)} className="btn btn-danger btn-sm"><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Editar usuario' : 'Nuevo usuario'}>
        <div className="space-y-4">
          {user.role === 'SUPERADMIN' && (
            <div>
              <label className="label">Tenant</label>
              <select className="input" value={form.tenantId} onChange={(e) => setForm({ ...form, tenantId: e.target.value })}>
                <option value="">— Superadmin (sin tenant) —</option>
                {tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          )}
          {[['Nombre completo', 'name'], ['Email', 'email']].map(([label, key]) => (
            <div key={key}><label className="label">{label}</label><input className="input" type={key === 'email' ? 'email' : 'text'} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></div>
          ))}
          <div><label className="label">{editId ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña'}</label><input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <div>
            <label className="label">Rol</label>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {(user.role === 'SUPERADMIN' ? ['SUPERADMIN', ...ROLES] : ROLES).map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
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

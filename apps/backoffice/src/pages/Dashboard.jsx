import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import socket, { joinBranch } from '../lib/socket';
import { useAuth } from '../contexts/AuthContext';
import { Users, Clock, CheckCircle2, XCircle, Activity, RefreshCw } from 'lucide-react';

const BRANCH_ID = 'branch-central';

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const r = await api.get(`/dashboard?branchId=${BRANCH_ID}`);
      setData(r.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    joinBranch(BRANCH_ID);
    socket.on('queue:update', load);
    socket.on('ticket:called', load);
    const interval = setInterval(load, 30000);
    return () => {
      socket.off('queue:update', load);
      socket.off('ticket:called', load);
      clearInterval(interval);
    };
  }, [load]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  const t = data?.today;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Hoy, {new Date().toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <button onClick={load} className="btn btn-secondary btn-sm"><RefreshCw size={14} />Actualizar</button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Turnos hoy" value={t?.total} icon={Activity} color="bg-blue-500" />
        <StatCard label="En espera" value={t?.waiting} icon={Users} color="bg-amber-500" />
        <StatCard label="Atendidos" value={t?.done} icon={CheckCircle2} color="bg-green-500" />
        <StatCard label="Tiempo prom. espera" value={t?.avgWaitMinutes != null ? `${t.avgWaitMinutes} min` : '—'} icon={Clock} color="bg-purple-500" />
      </div>

      {/* Queue stats */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Estado de colas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.queueStats?.map((q) => (
            <div key={q.queueId} className="card">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{q.serviceIcon}</span>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{q.serviceName}</p>
                  <span className="text-xs text-gray-400">Cola {q.prefix}</span>
                </div>
              </div>
              <div className="flex gap-4 text-sm">
                <div className="text-center">
                  <p className="text-xl font-bold text-amber-600">{q.waiting}</p>
                  <p className="text-xs text-gray-500">En espera</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-blue-600">{q.attending}</p>
                  <p className="text-xs text-gray-500">Atendiendo</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-green-600">{q.doneToday}</p>
                  <p className="text-xs text-gray-500">Hoy</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent calls */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Últimos llamados</h2>
        <div className="card overflow-hidden p-0">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {['Turno', 'Servicio', 'Recurso', 'Prioridad', 'Hora'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data?.recentCalls?.map((call) => (
                <tr key={call.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-bold text-blue-600">{call.ticket?.code}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{call.ticket?.queue?.service?.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{call.resource?.name}</td>
                  <td className="px-4 py-3">
                    <span className="badge text-white text-xs" style={{ backgroundColor: call.ticket?.priorityLevel?.color }}>
                      {call.ticket?.priorityLevel?.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(call.calledAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
              {!data?.recentCalls?.length && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-400">No hay llamados hoy</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

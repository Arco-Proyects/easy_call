import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { LogOut, ExternalLink } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const branchId = 'branch-central';

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
          <div />
          <div className="flex items-center gap-3">
            <a
              href={`http://localhost:5174/?branchId=${branchId}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <ExternalLink size={14} />
              Ver kiosco
            </a>
            <a
              href={`http://localhost:5175/?branchId=${branchId}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <ExternalLink size={14} />
              Ver pantalla
            </a>
            <button onClick={logout} className="btn btn-secondary btn-sm">
              <LogOut size={14} />
              Salir
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ListOrdered, Building2, Layers, Settings2, Users, Wrench, Tags, Zap, MonitorPlay } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/queue', icon: ListOrdered, label: 'Gestión de colas' },
  { to: '/branches', icon: Building2, label: 'Sucursales', roles: ['SUPERADMIN', 'ADMIN'] },
  { to: '/sectors', icon: Layers, label: 'Sectores y recursos', roles: ['SUPERADMIN', 'ADMIN'] },
  { to: '/services', icon: Tags, label: 'Servicios', roles: ['SUPERADMIN', 'ADMIN'] },
  { to: '/priority', icon: Zap, label: 'Prioridades', roles: ['SUPERADMIN', 'ADMIN'] },
  { to: '/kiosk-config', icon: Settings2, label: 'Config. kiosco', roles: ['SUPERADMIN', 'ADMIN'] },
  { to: '/users', icon: Users, label: 'Usuarios', roles: ['SUPERADMIN', 'ADMIN'] },
  { to: '/tenants', icon: Wrench, label: 'Tenants', roles: ['SUPERADMIN'] },
];

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="w-64 bg-gray-900 min-h-screen flex flex-col">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-2xl">⚡</span>
          <div>
            <p className="text-white font-bold text-lg leading-none">QFLOW</p>
            <p className="text-gray-400 text-xs">Backoffice</p>
          </div>
        </div>
        {user?.tenant && (
          <p className="mt-2 text-gray-400 text-xs truncate">{user.tenant.name}</p>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map(({ to, icon: Icon, label, roles }) => {
          if (roles && !roles.includes(user?.role)) return null;
          return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          );
        })}
      </nav>

      {/* User info */}
      <div className="px-4 py-4 border-t border-gray-700">
        <p className="text-white text-sm font-medium truncate">{user?.name}</p>
        <p className="text-gray-400 text-xs truncate">{user?.email}</p>
        <span className="mt-1 inline-block badge bg-gray-700 text-gray-300">{user?.role}</span>
      </div>
    </aside>
  );
}

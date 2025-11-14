import React from 'react';
import {
  Home,
  Box,
  BarChart2,
  Clock,
  Bell,
  Leaf,
  Users,
  Settings,
} from 'lucide-react';

interface Props {
  mobileOpen: boolean;
  onClose: () => void;
}

const items = [
  { key: 'dashboard', label: 'Dashboard', icon: <Home className="w-5 h-5" /> },
  { key: 'inventory', label: 'Inventory', icon: <Box className="w-5 h-5" /> },
  { key: 'analytics', label: 'Analytics', icon: <BarChart2 className="w-5 h-5" /> },
  { key: 'predictions', label: 'Predictions', icon: <Clock className="w-5 h-5" /> },
  { key: 'alerts', label: 'Alerts', icon: <Bell className="w-5 h-5" /> },
  { key: 'sustainability', label: 'Sustainability', icon: <Leaf className="w-5 h-5" /> },
  { key: 'team', label: 'Team', icon: <Users className="w-5 h-5" /> },
  { key: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
];

export const Sidebar: React.FC<Props> = ({ mobileOpen, onClose }) => {
  const [active, setActive] = React.useState('dashboard');

  const MenuItem = ({ item }: { item: typeof items[0] }) => {
    const isActive = item.key === active;
    return (
      <button
        onClick={() => setActive(item.key)}
        className={`w-full text-left flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
          isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-100'
        }`}
      >
        <div className="flex-shrink-0">{item.icon}</div>
        <div className="flex-1">{item.label}</div>
      </button>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden ${mobileOpen ? 'block' : 'hidden'}`}
        onClick={onClose}
      />

      {/* Sidebar panel */}
      <aside
        className={`fixed z-40 inset-y-0 left-0 w-64 bg-white border-r border-gray-200 shadow-sm transform transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 md:sticky md:top-0 md:h-screen md:shadow-none overflow-y-auto`}
      >
        <div className="h-full flex flex-col p-4">
          <div className="flex items-center gap-3 px-2 py-3 mb-4">
            <div className="bg-blue-50 text-blue-600 rounded-full w-9 h-9 flex items-center justify-center font-bold">SP</div>
            <div>
              <div className="text-sm font-bold text-gray-800">Supply Predictor</div>
              <div className="text-xs text-gray-500">Welcome back</div>
            </div>
          </div>

          <nav className="space-y-1 mt-2">
            {items.map((it) => (
              <MenuItem key={it.key} item={it} />
            ))}
          </nav>

          <div className="mt-auto px-4">
            <hr className="my-4 border-gray-100" />
            <div className="text-xs text-gray-500">v1.0.0</div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

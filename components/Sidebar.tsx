import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Car, 
  Map as MapIcon, 
  Wrench, 
  Bell
} from 'lucide-react';

interface SidebarProps {
  activeView: 'drivers' | 'notifications';
  onChangeView: (view: 'drivers' | 'notifications') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, onChangeView }) => {
  return (
    <div className="h-full w-16 bg-white border-r border-gray-200 flex flex-col items-center py-6 justify-between z-20 shadow-sm">
      <div className="flex flex-col items-center gap-8 w-full">
        {/* Logo Placeholder */}
        <div className="w-8 h-8 bg-slate-900 rounded-md flex items-center justify-center text-white font-bold italic text-lg">
          T
        </div>

        {/* Menu Items */}
        <nav className="flex flex-col gap-6 w-full items-center">
          <NavItem icon={<LayoutDashboard size={20} />} />
          <NavItem 
            icon={<Car size={20} />} 
            active={activeView === 'drivers'} 
            onClick={() => onChangeView('drivers')}
          />
          <NavItem icon={<MapIcon size={20} />} />
          <NavItem icon={<Wrench size={20} />} />
          <NavItem icon={<Users size={20} />} />
          <NavItem 
            icon={<Bell size={20} />} 
            active={activeView === 'notifications'}
            onClick={() => onChangeView('notifications')}
            hasBadge
          />
        </nav>
      </div>

      <div className="flex flex-col items-center gap-6">
        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-medium cursor-pointer hover:bg-blue-700 transition-colors">
          JH
        </div>
      </div>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; active?: boolean; onClick?: () => void; hasBadge?: boolean }> = ({ icon, active, onClick, hasBadge }) => {
  return (
    <button 
      onClick={onClick}
      className={`p-2 rounded-xl transition-all duration-200 relative ${
        active 
          ? 'text-blue-600 bg-blue-50' 
          : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
      }`}
    >
      {icon}
      {hasBadge && <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white"></div>}
    </button>
  );
};

export default Sidebar;
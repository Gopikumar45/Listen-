import React from 'react';
import { View } from '../App';
import { HomeIcon } from './icons/HomeIcon';
import { ListIcon } from './icons/ListIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { ShoppingCartIcon } from './icons/ShoppingCartIcon';
import { DatabaseIcon } from './icons/DatabaseIcon';

interface BottomNavBarProps {
  view: View;
  setView: (view: View) => void;
  isAdmin: boolean;
}

const NavItem: React.FC<{
  label: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon: Icon, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-colors duration-200 focus:outline-none rounded-lg focus:bg-indigo-50 dark:focus:bg-indigo-500/10 ${
        isActive
          ? 'text-indigo-600 dark:text-indigo-400'
          : 'text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400'
      }`}
      aria-label={`Go to ${label}`}
      aria-current={isActive ? 'page' : undefined}
    >
      <Icon className="w-6 h-6" />
      <span className="text-xs font-bold">{label}</span>
    </button>
  );
};

const BottomNavBar: React.FC<BottomNavBarProps> = ({ view, setView, isAdmin }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'list', label: 'Tasks', icon: ListIcon },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { id: 'shop', label: 'Shop', icon: ShoppingCartIcon },
  ];

  if (isAdmin) {
    navItems.push({ id: 'admin', label: 'Admin', icon: DatabaseIcon });
  }

  return (
    <nav className="sticky bottom-0 left-0 right-0 z-20 h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800">
      <div className="flex justify-around items-stretch h-full max-w-2xl mx-auto">
        {navItems.map(item => (
          <NavItem
            key={item.id}
            label={item.label}
            icon={item.icon}
            isActive={view === item.id}
            onClick={() => setView(item.id as View)}
          />
        ))}
      </div>
    </nav>
  );
};

export default BottomNavBar;
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Building2, 
  MessageSquare, 
  HelpCircle, 
  Users, 
  Briefcase,
  Rocket,
  UserCog,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  permissions: any;
}

export function Sidebar({ isOpen, onToggle, permissions }: SidebarProps) {
  const location = useLocation();
  
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', show: permissions.viewDashboard, color: 'text-blue-500' },
    { icon: Building2, label: 'Properties', path: '/properties', show: permissions.viewProperties, color: 'text-indigo-500' },
    { icon: Rocket, label: 'Pre-Launch', path: '/pre-launch', show: permissions.viewPreLaunch, color: 'text-purple-500' },
    { icon: MessageSquare, label: 'Property Queries', path: '/property-queries', show: permissions.viewQueries, color: 'text-cyan-500' },
    { icon: HelpCircle, label: 'General Queries', path: '/general-queries', show: permissions.viewQueries, color: 'text-teal-500' },
    { icon: Briefcase, label: 'Brokers', path: '/brokers', show: permissions.viewBrokers, color: 'text-orange-500' },
    { icon: Users, label: 'Staff', path: '/staff', show: permissions.viewStaff, color: 'text-pink-500' },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm lg:hidden z-20 animate-fadeIn"
          onClick={onToggle}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-30
          w-72 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900
          border-r border-slate-700/50
          transform transition-all duration-300 ease-in-out
          ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Header */}
        <div className="relative flex items-center justify-between p-6 border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-xl font-bold text-white">ROM</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white">ROM</h1>
              <p className="text-xs text-slate-400">Management Portal</p>
            </div>
          </div>
          <button 
            onClick={onToggle}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-all duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Navigation */}
        <nav className="p-4 space-y-1.5 overflow-y-auto h-[calc(100vh-88px)] custom-scrollbar">
          {menuItems.filter(item => item.show).map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || 
                           (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  group relative flex items-center gap-3 px-4 py-3.5 rounded-xl 
                  transition-all duration-200 overflow-hidden
                  ${isActive 
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-500/20 scale-[1.02]' 
                    : 'text-slate-300 hover:bg-slate-800/50 hover:text-white hover:scale-[1.01]'
                  }
                `}
                style={{
                  animationDelay: `${index * 50}ms`
                }}
              >
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full" />
                )}
                
                {/* Icon */}
                <div className={`
                  flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center
                  transition-all duration-200
                  ${isActive 
                    ? 'bg-white/20' 
                    : 'bg-slate-700/30 group-hover:bg-slate-700/50'
                  }
                `}>
                  <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                </div>
                
                {/* Label */}
                <span className="flex-1 font-medium text-sm">{item.label}</span>
                
                {/* Arrow indicator */}
                <ChevronRight className={`
                  w-4 h-4 transition-all duration-200
                  ${isActive ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'}
                `} />
                
                {/* Hover effect */}
                {!isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-indigo-600/5 to-indigo-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                )}
              </Link>
            );
          })}
        </nav>
        
        {/* Bottom decoration */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600" />
      </aside>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(30, 41, 59, 0.3);
          border-radius: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.5);
          border-radius: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.7);
        }
      `}</style>
    </>
  );
}
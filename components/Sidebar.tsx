import React, { useState } from 'react';
import { LayoutDashboard, ShoppingBag, History, QrCode, Settings, LogOut, CheckSquare, Calendar as CalendarIcon, MessageSquare, GitBranch, Users } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  isOwner: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onLogout, isOwner }) => {
  const [hoveredButton, setHoveredButton] = useState<{ label: string; rect: DOMRect } | null>(null);

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'menu', icon: ShoppingBag, label: 'POS' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'members', icon: Users, label: 'Members' },
    { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
    { id: 'calendar', icon: CalendarIcon, label: 'Calendar' },
    { id: 'barcode', icon: QrCode, label: 'Barcode' },
    { id: 'chat', icon: MessageSquare, label: 'Team Chat' },
  ];

  if (isOwner) {
    menuItems.push({ id: 'branches', icon: GitBranch, label: 'Branches' });
  }

  // Common button style class generator
  const getButtonStyle = (isActive: boolean) => `
    relative w-12 h-12 flex items-center justify-center rounded-2xl transition-all duration-300 ease-out shrink-0
    ${isActive 
      ? 'bg-gray-100 text-gray-900 ring-2 ring-gray-200 shadow-sm' 
      : 'text-gray-400 hover:text-gray-800 hover:bg-gray-50'
    }
  `;

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>, label: string) => {
    setHoveredButton({
        label,
        rect: e.currentTarget.getBoundingClientRect()
    });
  };

  const handleMouseLeave = () => {
    setHoveredButton(null);
  };

  return (
    <>
    {/* Desktop Sidebar - Smart Premium Design */}
    <div className="
      hidden lg:flex fixed left-0 top-0 h-screen w-24 flex-col items-center py-8 z-50
      bg-white/90 backdrop-blur-2xl border-r border-gray-100 shadow-[2px_0_20px_rgba(0,0,0,0.02)]
    ">
      {/* Logo Area */}
      <div className="shrink-0 mb-8 group cursor-pointer relative">
        <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-gray-900/20 transition-all duration-500 group-hover:scale-105 group-hover:shadow-gray-900/40">
          D
        </div>
      </div>

      {/* Navigation - Scrollable Area */}
      {/* ENABLED SCROLLING (overflow-y-auto) for "nice jeno jawa jay" */}
      <div 
        className="flex-1 w-full flex flex-col items-center gap-5 overflow-y-auto no-scrollbar px-2 pb-4 pt-2"
        onScroll={() => setHoveredButton(null)} // Hide tooltip on scroll
      >
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              onMouseEnter={(e) => handleMouseEnter(e, item.label)}
              onMouseLeave={handleMouseLeave}
              className={`group ${getButtonStyle(isActive)}`}
            >
              {/* Icon */}
              <item.icon 
                size={22} 
                strokeWidth={isActive ? 2.5 : 2} 
                className={`transition-transform duration-300 ${!isActive && 'group-hover:scale-110'}`} 
              />
            </button>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="shrink-0 flex flex-col gap-4 mt-4 pt-6 border-t border-gray-100 w-full items-center">
         {/* Settings Button */}
         <button 
          onClick={() => setActiveTab('settings')}
          onMouseEnter={(e) => handleMouseEnter(e, 'Settings')}
          onMouseLeave={handleMouseLeave}
          className={`group ${getButtonStyle(activeTab === 'settings')}`}
         >
            <Settings size={22} strokeWidth={2} className="transition-transform duration-500 group-hover:rotate-90" />
         </button>
         
         {/* Logout Button */}
         <button 
            onClick={onLogout}
            onMouseEnter={(e) => handleMouseEnter(e, 'Logout')}
            onMouseLeave={handleMouseLeave}
            className="group relative w-12 h-12 flex items-center justify-center rounded-2xl text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all duration-300 shrink-0"
         >
            <LogOut size={22} strokeWidth={2} className="transition-transform duration-300 group-hover:-translate-x-1" />
         </button>
      </div>

      {/* Fixed Tooltip Layer (Outside scroll container to avoid clipping) */}
      {hoveredButton && (
          <div 
            className="fixed z-[100] px-3 py-1.5 bg-gray-900 text-white text-xs font-medium rounded-lg shadow-xl pointer-events-none whitespace-nowrap animate-in fade-in zoom-in duration-200"
            style={{
                top: hoveredButton.rect.top - 40,
                left: hoveredButton.rect.left + (hoveredButton.rect.width / 2),
                transform: 'translateX(-50%)'
            }}
          >
            {hoveredButton.label}
            {/* Tooltip Arrow */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>
          </div>
      )}
    </div>

    {/* Mobile Bottom Navigation - Smart Floating Dock */}
    <div className="lg:hidden fixed bottom-4 left-0 w-full z-50 px-4 pointer-events-none">
       <div className="
         bg-white/90 backdrop-blur-xl border border-white/40 shadow-[0_8px_32px_rgba(0,0,0,0.12)] 
         rounded-3xl flex items-center justify-between p-2 pointer-events-auto mx-auto max-w-sm
         overflow-x-auto no-scrollbar gap-1 ring-1 ring-gray-900/5
       ">
          {menuItems.map((item) => (
             <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`
                   relative min-w-[3rem] h-12 rounded-2xl transition-all duration-300 flex items-center justify-center shrink-0
                   ${activeTab === item.id
                      ? 'bg-gray-900 text-white shadow-lg shadow-gray-900/30 -translate-y-2 scale-110'
                      : 'text-gray-400 hover:text-gray-900 hover:bg-gray-50'
                   }
                `}
             >
                <item.icon size={20} strokeWidth={2.5} />
                {activeTab === item.id && (
                  <span className="absolute -bottom-6 text-[10px] font-bold text-gray-800 bg-white px-2 py-0.5 rounded-full shadow-sm animate-in fade-in slide-in-from-bottom-1">
                    {item.label}
                  </span>
                )}
             </button>
          ))}
          
           {/* Settings for Mobile */}
           <button
             onClick={() => setActiveTab('settings')}
             className={`
                 relative min-w-[3rem] h-12 rounded-2xl transition-all duration-300 flex items-center justify-center shrink-0
                 ${activeTab === 'settings'
                    ? 'bg-gray-900 text-white shadow-lg shadow-gray-900/30 -translate-y-2 scale-110'
                    : 'text-gray-400 hover:text-gray-900 hover:bg-gray-50'
                 }
              `}
           >
              <Settings size={20} strokeWidth={2.5} />
           </button>
       </div>
    </div>
    </>
  );
};

export default Sidebar;
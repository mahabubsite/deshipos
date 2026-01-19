import React, { useRef, useState } from 'react';
import { Search, Bell, ShoppingBag, ScanLine, User, Camera, MapPin, ChevronDown, Globe } from 'lucide-react';
import ScannerModal from './ScannerModal';
import ProfileModal from './ProfileModal';
import { Branch } from '../types';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onToggleCart: () => void;
  cartCount: number;
  onScan: (barcode: string) => void;
  notifications: number;
  currentBranch: Branch | null;
  onChangeBranch: (() => void) | null; // Null if not allowed
}

const Header: React.FC<HeaderProps> = ({ 
  searchQuery, 
  setSearchQuery, 
  onToggleCart, 
  cartCount,
  onScan,
  notifications,
  currentBranch,
  onChangeBranch
}) => {
  const scanInputRef = useRef<HTMLInputElement>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleScanSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onScan(e.currentTarget.value);
      e.currentTarget.value = '';
    }
  };

  return (
    <>
    <header className="sticky top-0 z-30 bg-[#F3F4F6] pt-4 pb-4 mb-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 w-full shadow-sm md:shadow-none">
      {/* Mobile Title & Cart Toggle */}
      <div className="flex items-center justify-between w-full md:w-auto md:hidden">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">D</div>
            <div>
                <h1 className="font-bold text-gray-800 text-lg">DeshiPos</h1>
                {currentBranch ? (
                    <p className="text-[10px] text-gray-500 flex items-center gap-1"><MapPin size={10}/> {currentBranch.name}</p>
                ) : (
                    <p className="text-[10px] text-gray-500 flex items-center gap-1"><Globe size={10}/> All Locations</p>
                )}
            </div>
          </div>
          
          <button 
            onClick={onToggleCart}
            className="p-3 bg-blue-600 text-white rounded-xl relative shadow-md"
          >
            <ShoppingBag size={20} />
            {cartCount > 0 && (
               <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#F3F4F6]">
                  {cartCount}
               </span>
            )}
          </button>
      </div>

      {/* Search & Scan */}
      <div className="flex-1 flex flex-col sm:flex-row gap-3 w-full md:max-w-2xl">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white rounded-xl text-sm font-medium placeholder-gray-400 text-gray-700 outline-none focus:ring-1 focus:ring-blue-500 border border-transparent shadow-sm"
          />
        </div>
        <div className="relative w-full sm:w-60 flex gap-2">
           <div className="relative flex-1">
              <ScanLine className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={20} />
              <input 
                  ref={scanInputRef}
                  type="text"
                  placeholder="Barcode..."
                  onKeyDown={handleScanSubmit}
                  className="w-full pl-12 pr-4 py-3 bg-white rounded-xl text-sm font-medium placeholder-gray-400 text-gray-700 outline-none focus:ring-1 focus:ring-blue-500 border border-blue-100 shadow-sm"
              />
           </div>
           <button 
              onClick={() => setIsScannerOpen(true)}
              className="px-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center"
              title="Open Camera"
            >
              <Camera size={20} />
           </button>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 md:gap-4 w-full md:w-auto justify-end md:ml-4">
        {/* Branch Display / Switcher */}
        {onChangeBranch ? (
            <button 
                onClick={onChangeBranch}
                className="hidden md:flex items-center gap-2 bg-white px-4 py-3 rounded-xl shadow-sm border border-gray-100 text-left hover:bg-gray-50 transition-colors group"
                title="Switch Branch"
            >
                <div>
                    <h3 className="text-sm font-bold text-gray-800 leading-none">
                        {currentBranch ? currentBranch.name : 'All Locations'}
                    </h3>
                    <p className="text-[10px] text-gray-500 mt-1 flex items-center gap-1 leading-none">
                        {currentBranch ? <><MapPin size={10}/> {currentBranch.location}</> : <><Globe size={10}/> Global View</>}
                    </p>
                </div>
                <ChevronDown size={14} className="text-gray-400 group-hover:text-blue-600" />
            </button>
        ) : (
            <div className="hidden md:block bg-gray-50 px-4 py-3 rounded-xl border border-gray-200 opacity-80 cursor-default">
                 <h3 className="text-sm font-bold text-gray-700 leading-none">
                    {currentBranch ? currentBranch.name : 'All Locations'}
                 </h3>
                 <p className="text-[10px] text-gray-500 mt-1 flex items-center gap-1 leading-none">
                    <MapPin size={10}/> Locked
                 </p>
            </div>
        )}

        <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <button className="bg-white p-3 rounded-xl shadow-sm text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors relative border border-gray-100">
                <Bell size={20} />
                {notifications > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                )}
            </button>

            <button 
                onClick={onToggleCart}
                className="lg:hidden bg-white p-3 rounded-xl shadow-sm text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors relative border border-gray-100"
            >
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                   <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                )}
            </button>
        </div>

        {/* User Profile */}
        <button onClick={() => setIsProfileOpen(true)} className="flex items-center gap-3 pl-3 md:pl-4 border-l border-gray-200 shrink-0 hover:opacity-80 transition-opacity">
            <div className="text-right hidden xl:block">
                <h3 className="text-sm font-bold text-gray-800">Profile</h3>
                <p className="text-xs text-gray-500">View Details</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden border-2 border-white shadow-sm shrink-0 flex items-center justify-center">
                <User className="text-gray-500" />
            </div>
        </button>
      </div>
    </header>
    
    {isScannerOpen && (
      <ScannerModal onClose={() => setIsScannerOpen(false)} onScan={onScan} />
    )}
    
    {isProfileOpen && (
      <ProfileModal onClose={() => setIsProfileOpen(false)} />
    )}
    </>
  );
};

export default Header;
import React from 'react';
import { MenuItem } from '../types';
import { Plus, Minus } from 'lucide-react';

interface MenuItemCardProps {
  item: MenuItem;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
}

const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, quantity, onAdd, onRemove }) => {
  return (
    <div className="bg-white p-4 rounded-3xl border border-gray-100 hover:border-blue-100 transition-colors flex flex-col h-full shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
      {/* Top Section: Image & Info */}
      <div className="flex gap-4 mb-4">
        {/* Image */}
        <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 bg-gray-100">
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        </div>
        
        {/* Title & Desc */}
        <div className="flex-1 py-1">
          <h3 className="font-bold text-gray-900 text-base leading-tight mb-2">{item.name}</h3>
          <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">{item.description}</p>
        </div>
      </div>
      
      {/* Bottom Section: Price & Controls */}
      <div className="flex items-end justify-between mt-auto">
        <span className="text-xl font-bold text-gray-900 mb-1">
            ৳{item.price.toFixed(0)}
        </span>
        
        {/* Counter */}
        <div className="flex items-center gap-3">
            {quantity > 0 ? (
               <>
                 <button 
                    onClick={onRemove}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                 >
                   <Minus size={16} />
                 </button>
                 <span className="text-base font-bold text-gray-900 w-4 text-center">
                     {quantity}
                 </span>
                 <button 
                    onClick={onAdd}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-blue-200 shadow-md"
                 >
                   <Plus size={16} />
                 </button>
               </>
            ) : (
               <button 
                onClick={onAdd}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors"
               >
                 <Plus size={18} />
               </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default MenuItemCard;
import React, { useState } from 'react';
import { CategoryItem } from '../types';
import { Plus, Edit2, Trash2, X, Check, Save as SaveIcon, RotateCcw } from 'lucide-react';
import { addDoc, collection, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

interface CategoryListProps {
  categories: CategoryItem[];
  selectedCategory: string;
  onSelectCategory: (name: string) => void;
}

const CategoryList: React.FC<CategoryListProps> = ({ categories, selectedCategory, onSelectCategory }) => {
  const [isManageMode, setIsManageMode] = useState(false);
  
  // Add State
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('🍔');

  // Edit State
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editIcon, setEditIcon] = useState('');

  const handleAddCategory = async () => {
      if (!newCatName) return;
      try {
          await addDoc(collection(db, 'categories'), {
              name: newCatName,
              icon: newCatIcon
          });
          setNewCatName('');
      } catch (e) {
          alert('Error adding category');
      }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
      if (confirm(`Delete category "${name}"?`)) {
          try {
              await deleteDoc(doc(db, 'categories', id));
              if (selectedCategory === name && categories.length > 0) {
                  const next = categories.find(c => c.id !== id);
                  if (next) onSelectCategory(next.name);
              }
          } catch (e) {
              alert('Error deleting category');
          }
      }
  };

  const startEdit = (cat: CategoryItem) => {
    setEditId(cat.id);
    setEditName(cat.name);
    setEditIcon(cat.icon);
  };

  const saveEdit = async () => {
    if (!editId || !editName) return;
    try {
        await updateDoc(doc(db, 'categories', editId), {
            name: editName,
            icon: editIcon
        });
        
        // If the currently selected category name changed, update selection
        const oldCat = categories.find(c => c.id === editId);
        if (oldCat && oldCat.name === selectedCategory) {
            onSelectCategory(editName);
        }

        setEditId(null);
    } catch (e) {
        alert('Error updating category');
    }
  };

  const cancelEdit = () => {
    setEditId(null);
  };

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-gray-700">Categories</h2>
          <button 
             onClick={() => { setIsManageMode(!isManageMode); setEditId(null); }}
             className={`text-xs font-medium flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors ${isManageMode ? 'bg-blue-100 text-blue-700' : 'text-blue-600 hover:bg-blue-50'}`}
          >
             {isManageMode ? <Check size={14}/> : <Edit2 size={14}/>}
             {isManageMode ? 'Done' : 'Manage'}
          </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.name;
          const isEditingThis = editId === cat.id;

          if (isEditingThis) {
             return (
                 <div key={cat.id} className="bg-white border-2 border-blue-500 rounded-2xl p-3 shadow-md animate-in fade-in zoom-in duration-200">
                    <div className="flex gap-2 mb-2">
                        <input 
                            value={editIcon} 
                            onChange={e => setEditIcon(e.target.value)} 
                            className="w-10 p-1 text-center border rounded bg-gray-50 text-lg focus:outline-blue-500"
                        />
                        <input 
                            value={editName} 
                            onChange={e => setEditName(e.target.value)} 
                            className="flex-1 p-1 px-2 border rounded bg-gray-50 text-sm font-bold focus:outline-blue-500"
                            placeholder="Name"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button onClick={saveEdit} className="flex-1 bg-blue-600 text-white py-1 rounded text-xs font-bold flex justify-center items-center gap-1 hover:bg-blue-700">
                            <SaveIcon size={12}/> Save
                        </button>
                        <button onClick={cancelEdit} className="px-3 bg-gray-100 text-gray-600 py-1 rounded text-xs font-bold hover:bg-gray-200">
                            <X size={12}/>
                        </button>
                    </div>
                 </div>
             )
          }

          return (
            <div key={cat.id} className="relative group">
                <button
                onClick={() => !isManageMode && onSelectCategory(cat.name)}
                disabled={isManageMode}
                className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 border text-left
                    ${isSelected && !isManageMode
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-200'
                    : 'bg-white text-gray-500 border-transparent hover:border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-md'
                    }
                    ${isManageMode ? 'opacity-60 cursor-default' : ''}
                `}
                >
                <span className="text-xl shrink-0 p-2 bg-white/10 rounded-lg">{cat.icon}</span>
                <div className="min-w-0">
                    <h3 className={`text-sm font-bold truncate ${isSelected && !isManageMode ? 'text-white' : 'text-gray-900'}`}>
                    {cat.name}
                    </h3>
                </div>
                </button>
                
                {isManageMode && (
                    <div className="absolute top-1 right-1 flex gap-1 animate-in fade-in">
                        <button 
                            onClick={(e) => { e.stopPropagation(); startEdit(cat); }}
                            className="bg-white border border-gray-200 text-blue-600 p-1.5 rounded-lg shadow-sm hover:bg-blue-50 hover:border-blue-300 z-10 transition-all"
                            title="Edit"
                        >
                            <Edit2 size={12} />
                        </button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat.id, cat.name); }}
                            className="bg-white border border-gray-200 text-red-500 p-1.5 rounded-lg shadow-sm hover:bg-red-50 hover:border-red-300 z-10 transition-all"
                            title="Delete"
                        >
                            <Trash2 size={12} />
                        </button>
                    </div>
                )}
            </div>
          );
        })}
        
        {/* Add Category Block */}
        {isManageMode && (
            <div className="bg-blue-50/50 border-2 border-dashed border-blue-200 rounded-2xl p-3 flex flex-col justify-center gap-2 animate-in fade-in">
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wide text-center">New Category</p>
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        placeholder="Icon" 
                        value={newCatIcon} 
                        onChange={e => setNewCatIcon(e.target.value)}
                        className="w-10 text-sm p-2 border border-blue-100 rounded-lg bg-white text-center focus:outline-blue-500"
                    />
                    <input 
                        type="text" 
                        placeholder="Name" 
                        value={newCatName} 
                        onChange={e => setNewCatName(e.target.value)}
                        className="flex-1 text-sm p-2 border border-blue-100 rounded-lg bg-white focus:outline-blue-500"
                        onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                    />
                </div>
                <button onClick={handleAddCategory} className="w-full bg-blue-600 text-white py-1.5 rounded-lg text-xs font-bold hover:bg-blue-700 flex items-center justify-center gap-1">
                    <Plus size={14}/> Add
                </button>
            </div>
        )}
      </div>
      
      {categories.length === 0 && !isManageMode && (
          <div className="text-center py-8 bg-white rounded-2xl border border-dashed border-gray-300">
              <p className="text-gray-400 mb-2">No categories found.</p>
              <button onClick={() => setIsManageMode(true)} className="text-blue-600 text-sm font-bold hover:underline">Create a Category</button>
          </div>
      )}
    </div>
  );
};

export default CategoryList;
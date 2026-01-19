import React, { useState } from 'react';
import { MenuItem, CategoryItem, Branch } from '../types';
import { QrCode, Printer, Plus, Save, Trash2, Search, CheckSquare, Square, MapPin } from 'lucide-react';
import { addDoc, deleteDoc, doc, collection } from 'firebase/firestore';
import { db } from '../firebase';

interface BarcodeManagerProps {
  items: MenuItem[];
  categories: CategoryItem[];
  selectedBranch: Branch | null;
}

const BarcodeManager: React.FC<BarcodeManagerProps> = ({ items, categories, selectedBranch }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  // Form State
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newBarcode, setNewBarcode] = useState('');
  const [newCategory, setNewCategory] = useState<string>('');

  const generateBarcode = () => {
    let unique = false;
    let code = '';
    while (!unique) {
      const random = Math.floor(100000 + Math.random() * 900000);
      code = `89${random}`;
      const exists = items.find(i => i.barcode === code);
      if (!exists) unique = true;
    }
    setNewBarcode(code);
  };

  const handleAddProduct = async () => {
    if (!newName || !newPrice || !newBarcode || !selectedBranch) return;
    
    const newItem = {
      name: newName,
      price: parseFloat(newPrice),
      barcode: newBarcode,
      description: newDesc || 'No description',
      category: newCategory || (categories[0]?.name || 'Uncategorized'),
      stock: 10,
      image: newImage || `https://picsum.photos/200/200?random=${items.length + 1}`,
      branchId: selectedBranch.id
    };

    try {
        await addDoc(collection(db, 'menu_items'), newItem);
        setShowAddForm(false);
        resetForm();
    } catch (e) {
        console.error("Error adding product: ", e);
        alert("Failed to add product.");
    }
  };

  const resetForm = () => {
    setNewName('');
    setNewPrice('');
    setNewDesc('');
    setNewImage('');
    setNewBarcode('');
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
          await deleteDoc(doc(db, 'menu_items', id));
          const newSelected = new Set(selectedItems);
          newSelected.delete(id);
          setSelectedItems(newSelected);
      } catch (e) {
          console.error("Error deleting product: ", e);
          alert("Failed to delete product.");
      }
    }
  };

  const toggleSelect = (id: string) => {
      const newSelected = new Set(selectedItems);
      if (newSelected.has(id)) {
          newSelected.delete(id);
      } else {
          newSelected.add(id);
      }
      setSelectedItems(newSelected);
  };

  // CSS for generating a fake barcode look
  const barcodeCss = `
    background-image: repeating-linear-gradient(
      to right,
      black 0px, black 2px,
      transparent 2px, transparent 4px,
      black 4px, black 6px,
      transparent 6px, transparent 7px,
      black 7px, black 9px,
      transparent 9px, transparent 11px,
      black 11px, black 15px,
      transparent 15px, transparent 17px
    );
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  `;

  const commonPrintStyles = `
    body { margin: 0; padding: 10px; font-family: sans-serif; }
    .page { width: 210mm; min-height: 297mm; margin: auto; page-break-after: always; }
    .product-header { text-align: center; font-size: 20px; font-weight: bold; margin-bottom: 10px; border-bottom: 2px solid #000; padding-bottom: 5px; }
    .barcode-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; }
    .label { text-align: center; border: 1px dashed #ccc; padding: 10px; border-radius: 5px; height: 100px; display: flex; flex-direction: column; justify-content: center; align-items: center; background: white; }
    .barcode-bar { height: 35px; width: 80%; margin: 5px auto; ${barcodeCss} }
    h1 { font-size: 14px; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; font-weight: bold; }
    p { font-size: 12px; color: #000; margin: 2px 0; font-family: monospace; }
  `;

  const handleBulkPrint = () => {
    if (selectedItems.size === 0) return;
    const itemsToPrint = items.filter(i => selectedItems.has(i.id));

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head><title>Bulk Barcode Print</title><style>${commonPrintStyles}</style></head>
          <body>
            ${itemsToPrint.map(item => `
                <div class="page">
                    <div class="product-header">${item.name} - ${item.barcode}</div>
                    <div class="barcode-grid">
                        ${Array(40).fill(null).map(() => `
                            <div class="label">
                                <h1>${item.name}</h1>
                                <div class="barcode-bar"></div>
                                <p>${item.barcode}</p>
                                <p>৳${item.price}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
            <script>window.onload = () => { window.print(); }</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const handlePrintBarcode = (item: MenuItem) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head><title>Print ${item.name}</title><style>${commonPrintStyles} body { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; } .label { width: 300px; border: 2px solid #000; } </style></head>
          <body>
            <div class="label">
              <h1>${item.name}</h1>
              <div class="barcode-bar"></div>
              <p>${item.barcode}</p>
              <p>Price: ৳${item.price}</p>
            </div>
            <script>window.onload = () => { window.print(); }</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const filteredItems = items.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.barcode.includes(searchTerm)
  );

  return (
    <div className="p-6 lg:p-8 w-full max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
         <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                Product Manager 
                {selectedBranch && <span className="text-sm font-normal bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1"><MapPin size={10}/> {selectedBranch.name}</span>}
            </h2>
            <p className="text-sm text-gray-500">Manage inventory for this branch</p>
         </div>
         <div className="flex gap-2">
            {selectedItems.size > 0 && (
                <button 
                    onClick={handleBulkPrint}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 animate-in fade-in"
                >
                    <Printer size={18} /> Print Selected ({selectedItems.size})
                </button>
            )}
            <button 
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
                <Plus size={18} /> Add Product
            </button>
         </div>
      </div>

      <div className="mb-6 relative max-w-md">
         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
         <input 
            type="text" 
            placeholder="Search by name or barcode..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
         />
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100 mb-8 animate-in fade-in slide-in-from-top-4">
           <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-800">Add New Product to {selectedBranch?.name}</h3>
              <button onClick={() => setShowAddForm(false)} className="text-gray-400 hover:text-red-500"><Plus size={20} className="rotate-45"/></button>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Product Name *</label>
                  <input type="text" value={newName} onChange={e => setNewName(e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg" placeholder="e.g. Special Burger"/>
              </div>
              <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Price (৳) *</label>
                  <input type="number" value={newPrice} onChange={e => setNewPrice(e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg" placeholder="0.00"/>
              </div>
              <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                  <input type="text" value={newDesc} onChange={e => setNewDesc(e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg" placeholder="Short description"/>
              </div>
              <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Image URL</label>
                  <input type="text" value={newImage} onChange={e => setNewImage(e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg" placeholder="https://..."/>
              </div>
              <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
                  <select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg">
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
              </div>
              <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Barcode *</label>
                  <div className="flex gap-2">
                      <input type="text" value={newBarcode} readOnly className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-500" placeholder="Generated Barcode"/>
                      <button onClick={generateBarcode} className="px-3 bg-gray-100 rounded-lg hover:bg-gray-200 text-gray-600 text-sm font-medium">Generate</button>
                  </div>
              </div>
           </div>
           <div className="flex justify-end">
              <button onClick={handleAddProduct} className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                 <Save size={18} /> Save Product
              </button>
           </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.slice().reverse().map((item) => {
            const isSelected = selectedItems.has(item.id);
            return (
                <div key={item.id} className={`
                    bg-white p-4 rounded-2xl shadow-sm border flex flex-col items-center text-center group transition-all relative
                    ${isSelected ? 'border-blue-500 ring-1 ring-blue-500 bg-blue-50/20' : 'border-gray-100 hover:border-blue-200'}
                `}>
                    <button 
                        onClick={() => toggleSelect(item.id)}
                        className="absolute top-2 left-2 text-gray-400 hover:text-blue-600 z-10"
                    >
                        {isSelected ? <CheckSquare size={20} className="text-blue-600 fill-blue-50" /> : <Square size={20} />}
                    </button>

                    <button 
                        onClick={() => handleDelete(item.id)}
                        className="absolute top-2 right-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    >
                        <Trash2 size={16} />
                    </button>

                    <div onClick={() => toggleSelect(item.id)} className="cursor-pointer w-full flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full overflow-hidden mb-3 border border-gray-100 bg-gray-50">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <h3 className="font-bold text-gray-800 text-sm mb-1">{item.name}</h3>
                        <p className="text-gray-500 text-xs mb-4">SKU: {item.id.slice(0,6)} • ৳{item.price}</p>
                        
                        <div className="bg-white p-2 border border-dashed border-gray-300 rounded mb-2 w-full flex flex-col items-center justify-center">
                            <div className="h-8 w-full" style={{
                                backgroundImage: `repeating-linear-gradient(to right, black 0px, black 2px, transparent 2px, transparent 4px, black 4px, black 6px, transparent 6px, transparent 7px, black 7px, black 9px, transparent 9px, transparent 11px, black 11px, black 15px, transparent 15px, transparent 17px)`
                            }}></div>
                            <span className="text-[10px] font-mono mt-1 tracking-widest">{item.barcode}</span>
                        </div>
                    </div>
                    
                    <button onClick={() => handlePrintBarcode(item)} className="text-blue-600 text-xs font-semibold hover:underline flex items-center gap-1 z-10">
                        <QrCode size={12} /> Print Barcode
                    </button>
                </div>
            );
        })}
      </div>
    </div>
  );
};

export default BarcodeManager;
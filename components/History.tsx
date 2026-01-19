import React, { useState } from 'react';
import { Order } from '../types';
import { FileText, Calendar, Clock, Filter, Download, Trash2, CheckSquare, Square } from 'lucide-react';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

interface HistoryProps {
  orders: Order[];
  onViewInvoice: (order: Order) => void;
}

const History: React.FC<HistoryProps> = ({ orders, onViewInvoice }) => {
  const [filterMethod, setFilterMethod] = useState('All');
  const [timeFilter, setTimeFilter] = useState('All Time');
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  
  const filteredOrders = orders.filter(order => {
      // Payment Method Filter
      const matchesMethod = filterMethod === 'All' || order.paymentMethod === filterMethod;
      
      // Time Filter
      const orderDate = new Date(order.timestamp);
      const now = new Date();
      let matchesTime = true;

      if (timeFilter === 'Today') {
          matchesTime = orderDate.toDateString() === now.toDateString();
      } else if (timeFilter === 'This Month') {
          matchesTime = orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
      } else if (timeFilter === 'This Year') {
          matchesTime = orderDate.getFullYear() === now.getFullYear();
      }

      return matchesMethod && matchesTime;
  });

  // Bulk Actions
  const handleSelectAll = () => {
      if (selectedOrders.size === filteredOrders.length) {
          setSelectedOrders(new Set());
      } else {
          setSelectedOrders(new Set(filteredOrders.map(o => o.id)));
      }
  };

  const handleSelectOrder = (id: string) => {
      const newSet = new Set(selectedOrders);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedOrders(newSet);
  };

  const handleDelete = async (id: string) => {
      if (!confirm('Are you sure you want to delete this order record?')) return;
      try {
          await deleteDoc(doc(db, 'orders', id));
          // Remove from selection if present
          if (selectedOrders.has(id)) {
              const newSet = new Set(selectedOrders);
              newSet.delete(id);
              setSelectedOrders(newSet);
          }
      } catch (error) {
          console.error("Error deleting order:", error);
          alert("Failed to delete order.");
      }
  };

  const handleBulkDelete = async () => {
      if (selectedOrders.size === 0) return;
      if (!confirm(`Are you sure you want to delete ${selectedOrders.size} selected orders?`)) return;

      try {
          // Process in parallel
          const deletePromises = Array.from(selectedOrders).map(id => deleteDoc(doc(db, 'orders', id)));
          await Promise.all(deletePromises);
          setSelectedOrders(new Set());
      } catch (error) {
          console.error("Error bulk deleting:", error);
          alert("Failed to delete some orders.");
      }
  };

  const handlePrintReport = () => {
      const printWindow = window.open('', '', 'width=800,height=600');
      if (printWindow) {
          printWindow.document.write(`
            <html>
              <head>
                <title>Sales Report</title>
                <style>
                  body { font-family: sans-serif; padding: 20px; }
                  table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                  th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                  th { background-color: #f2f2f2; }
                  .header { text-align: center; margin-bottom: 30px; }
                  .summary { margin-top: 20px; text-align: right; font-weight: bold; }
                </style>
              </head>
              <body>
                <div class="header">
                  <h1>Restoe Sales Report</h1>
                  <p>Date: ${new Date().toLocaleDateString()}</p>
                  <p>Filter: ${timeFilter} | Method: ${filterMethod}</p>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Date</th>
                      <th>Method</th>
                      <th>Items</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${filteredOrders.map(o => `
                      <tr>
                        <td>#${o.id.slice(0, 8)}</td>
                        <td>${o.timestamp.toLocaleString()}</td>
                        <td>${o.paymentMethod}</td>
                        <td>${o.items.length}</td>
                        <td>৳${o.total}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
                <div class="summary">
                   Total Revenue: ৳${filteredOrders.reduce((a, b) => a + b.total, 0)}
                </div>
              </body>
            </html>
          `);
          printWindow.document.close();
          printWindow.focus();
          printWindow.print();
          printWindow.close();
      }
  };

  return (
    <div className="p-6 lg:p-8 w-full max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Sales History</h2>
        <div className="flex gap-2 flex-wrap items-center">
            {/* Bulk Delete Action */}
            {selectedOrders.size > 0 && (
                <button 
                    onClick={handleBulkDelete}
                    className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 text-sm font-bold animate-in fade-in"
                >
                    <Trash2 size={16} /> Delete ({selectedOrders.size})
                </button>
            )}

            {/* Payment Filter */}
            <div className="relative">
                <select 
                    value={filterMethod}
                    onChange={(e) => setFilterMethod(e.target.value)}
                    className="appearance-none bg-white border border-gray-200 text-gray-700 py-2 pl-4 pr-8 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                >
                    <option value="All">All Methods</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="Paylater">Paylater</option>
                </select>
                <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>

            {/* Time Filter */}
            <div className="relative">
                <select 
                    value={timeFilter}
                    onChange={(e) => setTimeFilter(e.target.value)}
                    className="appearance-none bg-white border border-gray-200 text-gray-700 py-2 pl-4 pr-8 rounded-lg focus:outline-none focus:border-blue-500 text-sm"
                >
                    <option value="All Time">All Time</option>
                    <option value="Today">Today</option>
                    <option value="This Month">This Month</option>
                    <option value="This Year">This Year</option>
                </select>
                <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>

            <button 
                onClick={handlePrintReport}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
                <Download size={16} /> Report
            </button>
        </div>
      </div>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="p-4 w-12">
                    <button 
                        onClick={handleSelectAll}
                        className="text-gray-400 hover:text-blue-600 transition-colors"
                        title="Select All"
                    >
                        {filteredOrders.length > 0 && selectedOrders.size === filteredOrders.length ? (
                            <CheckSquare size={20} className="text-blue-600" />
                        ) : (
                            <Square size={20} />
                        )}
                    </button>
                </th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Order ID</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Date & Time</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Customer</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Method</th>
                <th className="p-4 font-semibold text-gray-600 text-sm">Amount</th>
                <th className="p-4 font-semibold text-gray-600 text-sm text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredOrders.slice().reverse().map((order) => {
                const isSelected = selectedOrders.has(order.id);
                return (
                    <tr key={order.id} className={`hover:bg-gray-50/50 transition-colors ${isSelected ? 'bg-blue-50/30' : ''}`}>
                    <td className="p-4">
                        <button 
                            onClick={() => handleSelectOrder(order.id)}
                            className="text-gray-400 hover:text-blue-600 transition-colors block"
                        >
                            {isSelected ? <CheckSquare size={20} className="text-blue-600" /> : <Square size={20} />}
                        </button>
                    </td>
                    <td className="p-4 font-medium text-gray-900">#{order.id.slice(0, 8)}</td>
                    <td className="p-4 text-gray-500 text-sm">
                        <div className="flex flex-col">
                            <span className="flex items-center gap-1"><Calendar size={12}/> {order.timestamp.toLocaleDateString()}</span>
                            <span className="flex items-center gap-1 text-xs text-gray-400"><Clock size={12}/> {order.timestamp.toLocaleTimeString()}</span>
                        </div>
                    </td>
                    <td className="p-4 text-gray-500 text-sm">{order.customerId ? `Member (${order.customerId})` : 'Guest'}</td>
                    <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium border
                        ${order.paymentMethod === 'Cash' ? 'bg-green-50 text-green-600 border-green-100' : 
                            order.paymentMethod === 'Card' ? 'bg-purple-50 text-purple-600 border-purple-100' : 
                            'bg-orange-50 text-orange-600 border-orange-100'}
                        `}>
                        {order.paymentMethod}
                        </span>
                    </td>
                    <td className="p-4 font-bold text-gray-900">৳{order.total}</td>
                    <td className="p-4">
                        <div className="flex justify-center gap-2">
                            <button 
                                onClick={() => onViewInvoice(order)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="View Receipt"
                            >
                                <FileText size={18} />
                            </button>
                            <button 
                                onClick={() => handleDelete(order.id)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete Order"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </td>
                    </tr>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                   <td colSpan={7} className="p-8 text-center text-gray-400">No history available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default History;
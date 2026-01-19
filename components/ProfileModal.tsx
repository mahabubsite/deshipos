import React, { useState } from 'react';
import { Customer } from '../types';
import { Search, Crown, Phone, User, Star, Trash2 } from 'lucide-react';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

interface MembersPageProps {
  customers: Customer[];
}

const MembersPage: React.FC<MembersPageProps> = ({ customers }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteMember = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete member "${name}"? This action cannot be undone.`)) {
        try {
            await deleteDoc(doc(db, 'customers', id));
        } catch (error) {
            console.error("Error deleting member:", error);
            alert("Failed to delete member.");
        }
    }
  };

  return (
    <div className="p-6 lg:p-8 w-full max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
         <div>
            <h2 className="text-2xl font-bold text-gray-800">Membership</h2>
            <p className="text-sm text-gray-500">Manage customers and loyalty points.</p>
         </div>

         <div className="relative w-full md:w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
             <input 
                type="text" 
                placeholder="Search member..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 text-sm shadow-sm"
             />
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCustomers.map(customer => {
              const isGold = customer.coins >= 500;
              const isSilver = customer.coins >= 100 && customer.coins < 500;
              
              return (
                  <div key={customer.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:border-blue-200 transition-all group relative overflow-hidden">
                      {/* Background Decoration */}
                      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full opacity-5 -translate-y-1/2 translate-x-1/2 ${isGold ? 'bg-yellow-500' : 'bg-blue-500'}`}></div>

                      {/* Delete Button */}
                      <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleDeleteMember(customer.id, customer.name)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Member"
                          >
                             <Trash2 size={18} />
                          </button>
                      </div>

                      <div className="flex items-start justify-between mb-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold ${
                              isGold ? 'bg-yellow-100 text-yellow-600' : 
                              isSilver ? 'bg-gray-100 text-gray-600' : 
                              'bg-blue-50 text-blue-600'
                          }`}>
                              {customer.name.charAt(0)}
                          </div>
                          {isGold && <Crown size={20} className="text-yellow-500 fill-yellow-500" />}
                      </div>

                      <h3 className="font-bold text-gray-800 text-lg mb-1 pr-6">{customer.name}</h3>
                      <div className="space-y-2 mb-4">
                          <p className="text-xs text-gray-500 flex items-center gap-2">
                             <span className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px] font-mono">#{customer.id}</span>
                          </p>
                          <p className="text-sm text-gray-500 flex items-center gap-2">
                             <Phone size={14} className="text-gray-400" /> {customer.phone}
                          </p>
                      </div>

                      <div className="pt-4 border-t border-gray-50 flex justify-between items-center">
                          <span className="text-xs font-medium text-gray-400">Loyalty Points</span>
                          <span className="font-bold text-lg text-blue-600 flex items-center gap-1">
                              <Star size={16} className="fill-blue-600 text-blue-600"/> {customer.coins}
                          </span>
                      </div>
                  </div>
              )
          })}
          
          {filteredCustomers.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400">
                  <User size={48} strokeWidth={1} className="mb-4 opacity-50" />
                  <p>No members found.</p>
              </div>
          )}
      </div>
    </div>
  );
};

export default MembersPage;
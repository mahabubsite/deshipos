import React, { useEffect, useState } from 'react';
import { Store, MapPin, Phone, ArrowRight, Globe } from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Branch } from '../types';

interface BranchSelectorProps {
  onSelectBranch: (branch: Branch | null) => void;
  userEmail: string;
  isOwner: boolean;
}

const BranchSelector: React.FC<BranchSelectorProps> = ({ onSelectBranch, userEmail, isOwner }) => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'branches'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Branch));
      setBranches(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
     return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
           <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
     );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
       <div className="max-w-4xl w-full">
           <div className="text-center mb-10">
               <h1 className="text-3xl font-bold text-gray-800 mb-2">Select Location</h1>
               <p className="text-gray-500">Logged in as <span className="text-blue-600 font-semibold">{userEmail}</span> ({isOwner ? 'Owner' : 'Manager'}).</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {/* Global View for Owner */}
               {isOwner && (
                   <button 
                      onClick={() => onSelectBranch(null)} // Null means All/Global
                      className="bg-gradient-to-br from-blue-600 to-blue-800 text-white p-6 rounded-2xl shadow-lg shadow-blue-200 hover:shadow-xl transition-all text-left group relative overflow-hidden"
                   >
                       <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                           <Globe size={24} className="text-white" />
                       </div>
                       <h3 className="text-xl font-bold mb-2">All Locations</h3>
                       <p className="text-blue-100 text-sm">View aggregated insights and reports from all branches.</p>
                   </button>
               )}

               {branches.map((branch) => (
                   <button 
                      key={branch.id}
                      onClick={() => onSelectBranch(branch)}
                      className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:border-blue-500 hover:shadow-md transition-all text-left group relative overflow-hidden"
                   >
                       <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                           <ArrowRight className="text-blue-500" />
                       </div>
                       <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                           <Store size={24} className="text-blue-600 group-hover:text-white transition-colors" />
                       </div>
                       <h3 className="text-xl font-bold text-gray-800 mb-2">{branch.name}</h3>
                       <div className="space-y-1 text-sm text-gray-500">
                           <div className="flex items-center gap-2">
                               <MapPin size={14} />
                               <span>{branch.location}</span>
                           </div>
                           <div className="flex items-center gap-2">
                               <Phone size={14} />
                               <span>{branch.phone}</span>
                           </div>
                       </div>
                   </button>
               ))}
           </div>
           
           {isOwner && branches.length === 0 && (
               <p className="text-center mt-8 text-gray-500">No branches found. Go to 'All Locations' then 'Branches' tab to create one.</p>
           )}
       </div>
    </div>
  );
};

export default BranchSelector;
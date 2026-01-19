import React, { useState, useEffect } from 'react';
import { Branch } from '../types';
import { Store, MapPin, Phone, Plus, UserPlus, Trash2, Mail } from 'lucide-react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

const BranchManagement: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  
  // New Branch Form
  const [newName, setNewName] = useState('');
  const [newLoc, setNewLoc] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [managerEmail, setManagerEmail] = useState('');

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'branches'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Branch));
      setBranches(data);
    });
    return () => unsubscribe();
  }, []);

  const handleAddBranch = async () => {
      if(!newName || !managerEmail) {
          alert("Branch Name and Manager Email are required.");
          return;
      }

      try {
          // 1. Create Branch
          const branchRef = await addDoc(collection(db, 'branches'), {
              name: newName,
              location: newLoc,
              phone: newPhone
          });

          // 2. Assign Manager Permission (Create/Update user doc)
          // We use the email as the ID for simple lookup during login
          await setDoc(doc(db, 'users', managerEmail), {
              email: managerEmail,
              role: 'manager',
              assignedBranchId: branchRef.id,
              name: 'Branch Manager', // Default name
          }, { merge: true });

          alert(`Branch created! IMPORTANT: Please ask the manager to Sign Up with "${managerEmail}" to access this branch.`);

          setShowAdd(false);
          setNewName('');
          setNewLoc('');
          setNewPhone('');
          setManagerEmail('');
      } catch(e) {
          console.error(e);
          alert('Error creating branch');
      }
  };

  const handleDelete = async (id: string) => {
      if(confirm('Delete this branch? Data associated with it might become inaccessible.')) {
          await deleteDoc(doc(db, 'branches', id));
      }
  };

  return (
    <div className="p-6 lg:p-8 w-full max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Branch Management</h2>
                <p className="text-gray-500 text-sm">Create branches and assign manager emails.</p>
            </div>
            <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-blue-700">
                <Plus size={18} /> Add Branch
            </button>
        </div>

        {showAdd && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100 mb-8 animate-in fade-in slide-in-from-top-4 max-w-2xl">
                <h3 className="font-bold text-gray-800 mb-4">New Branch Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input className="p-3 border rounded-xl" placeholder="Branch Name *" value={newName} onChange={e => setNewName(e.target.value)} />
                    <input className="p-3 border rounded-xl" placeholder="Location" value={newLoc} onChange={e => setNewLoc(e.target.value)} />
                    <input className="p-3 border rounded-xl" placeholder="Phone" value={newPhone} onChange={e => setNewPhone(e.target.value)} />
                    <div className="relative">
                        <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                        <input className="p-3 pl-10 border rounded-xl w-full border-blue-200 bg-blue-50" placeholder="Manager Email (Login ID) *" value={managerEmail} onChange={e => setManagerEmail(e.target.value)} />
                    </div>
                </div>
                <p className="text-xs text-orange-600 mb-4">Note: The manager must use this email to Sign Up/Log In. The system will automatically link them to this branch.</p>
                <div className="flex gap-2 justify-end">
                    <button onClick={() => setShowAdd(false)} className="px-4 py-2 text-gray-500 font-bold">Cancel</button>
                    <button onClick={handleAddBranch} className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold">Create & Assign</button>
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {branches.map(branch => (
                <div key={branch.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative group">
                    <button onClick={() => handleDelete(branch.id)} className="absolute top-4 right-4 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 size={18} />
                    </button>
                    <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-4 text-blue-600">
                        <Store size={24} />
                    </div>
                    <h3 className="font-bold text-lg text-gray-800">{branch.name}</h3>
                    <div className="space-y-2 mt-4 text-sm text-gray-500">
                        <div className="flex items-center gap-2"><MapPin size={14}/> {branch.location || 'No location'}</div>
                        <div className="flex items-center gap-2"><Phone size={14}/> {branch.phone || 'No phone'}</div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-50 flex items-center gap-2 text-xs font-bold text-green-600 bg-green-50 p-2 rounded-lg justify-center">
                        <UserPlus size={14} /> Managers Assigned
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};

export default BranchManagement;
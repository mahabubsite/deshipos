import React, { useState } from 'react';
import { Save, User, Store, CreditCard, Bell } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { AppSettings } from '../types';

interface SettingsPageProps {
    settings: AppSettings;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ settings: initialSettings }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState<AppSettings>(initialSettings);
  const [saving, setSaving] = useState(false);

  // Update local state when prop changes from Firestore update
  React.useEffect(() => {
      setSettings(initialSettings);
  }, [initialSettings]);

  const handleSave = async () => {
      setSaving(true);
      try {
          await setDoc(doc(db, 'settings', 'config'), settings, { merge: true });
          alert('Settings saved!');
      } catch (e) {
          console.error("Error saving settings", e);
          alert('Failed to save settings');
      } finally {
          setSaving(false);
      }
  };

  const handleChange = (key: string, value: any) => {
      setSettings(prev => ({ ...prev, [key]: value }));
  };

  const togglePaymentMethod = (method: keyof AppSettings['paymentMethods']) => {
      setSettings(prev => ({
          ...prev,
          paymentMethods: {
              ...prev.paymentMethods,
              [method]: !prev.paymentMethods[method]
          }
      }));
  };

  return (
    <div className="p-6 lg:p-8 w-full max-w-5xl mx-auto">
       <h2 className="text-2xl font-bold text-gray-800 mb-6">Settings</h2>
       
       <div className="flex flex-col lg:flex-row gap-8">
          {/* Settings Sidebar */}
          <div className="w-full lg:w-64 space-y-2">
             <SettingsTab icon={<Store size={18} />} label="General" active={activeTab === 'general'} onClick={() => setActiveTab('general')} />
             <SettingsTab icon={<User size={18} />} label="Account" active={activeTab === 'account'} onClick={() => setActiveTab('account')} />
             <SettingsTab icon={<CreditCard size={18} />} label="Payment" active={activeTab === 'payment'} onClick={() => setActiveTab('payment')} />
             <SettingsTab icon={<Bell size={18} />} label="Notifications" active={activeTab === 'notifications'} onClick={() => setActiveTab('notifications')} />
          </div>

          {/* Main Content */}
          <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
             
             {activeTab === 'general' && (
                <>
                    <h3 className="text-lg font-bold text-gray-800 mb-6 border-b pb-4">Store Information</h3>
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Store Name</label>
                                <input type="text" value={settings.storeName} onChange={(e) => handleChange('storeName', e.target.value)} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Store ID</label>
                                <input type="text" defaultValue="#883921" readOnly className="w-full p-3 bg-gray-100 border border-transparent rounded-xl text-gray-500" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                            <input type="text" value={settings.address} onChange={(e) => handleChange('address', e.target.value)} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
                                <select value={settings.currency} onChange={(e) => handleChange('currency', e.target.value)} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl">
                                    <option>BDT (৳)</option>
                                    <option>USD ($)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Tax Rate (%)</label>
                                <input type="number" value={settings.taxRate} onChange={(e) => handleChange('taxRate', parseFloat(e.target.value))} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" />
                            </div>
                        </div>
                    </div>
                </>
             )}

             {activeTab === 'account' && (
                 <>
                    <h3 className="text-lg font-bold text-gray-800 mb-6 border-b pb-4">Account Settings</h3>
                    <div className="space-y-4">
                        <p className="text-sm text-gray-500">Account settings are managed via your profile.</p>
                    </div>
                 </>
             )}

             {activeTab === 'payment' && (
                 <>
                    <h3 className="text-lg font-bold text-gray-800 mb-6 border-b pb-4">Payment Methods</h3>
                    <p className="text-gray-500 text-sm mb-4">Toggle accepted payment methods for the POS checkout.</p>
                    <div className="space-y-3">
                        <PaymentToggle label="Cash" checked={settings.paymentMethods?.cash} onChange={() => togglePaymentMethod('cash')} />
                        <PaymentToggle label="Card (Visa/Master)" checked={settings.paymentMethods?.card} onChange={() => togglePaymentMethod('card')} />
                        <PaymentToggle label="Mobile Banking (Bkash/Nagad)" checked={settings.paymentMethods?.mobile} onChange={() => togglePaymentMethod('mobile')} />
                        <PaymentToggle label="Paylater / Credit" checked={settings.paymentMethods?.paylater} onChange={() => togglePaymentMethod('paylater')} />
                    </div>
                 </>
             )}

             {/* Notifications Tab omitted for brevity, same structure */}

             <div className="pt-8 mt-4 border-t border-gray-100 flex justify-end">
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 disabled:bg-gray-400">
                    <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
             </div>
          </div>
       </div>
    </div>
  );
};

const SettingsTab = ({ icon, label, active, onClick }: any) => (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${active ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}>
        {icon} {label}
    </button>
);

const PaymentToggle = ({ label, checked, onChange }: any) => (
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
        <span className="font-medium text-gray-700">{label}</span>
        <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={checked || false} onChange={onChange} className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
    </div>
);

export default SettingsPage;
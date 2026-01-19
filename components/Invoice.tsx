import React, { useState } from 'react';
import { CartItem, Customer, Order, AppSettings } from '../types';
import { CreditCard, Wallet, Banknote, X, Gift, UserCheck, Clock, History, UserPlus, Save, Smartphone } from 'lucide-react';

interface InvoiceProps {
  cart: CartItem[];
  orders: Order[];
  customers: Customer[];
  settings: AppSettings;
  onAddCustomer: (customer: Customer) => Promise<void>;
  onRemoveItem: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onPlaceOrder: (
    paymentMethod: 'Card' | 'Cash' | 'Paylater' | 'Mobile Banking', 
    customer?: Customer, 
    usedCoins?: boolean, 
    customDiscount?: number,
    customTax?: number
  ) => void;
}

const Invoice: React.FC<InvoiceProps> = ({ cart, orders, customers, settings, onAddCustomer, onRemoveItem, isOpen, onClose, onPlaceOrder }) => {
  const [memberId, setMemberId] = useState('');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [useCoins, setUseCoins] = useState(false);
  const [customDiscount, setCustomDiscount] = useState<number>(0);
  const [customTax, setCustomTax] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'Cash' | 'Paylater' | 'Mobile Banking'>('Cash');
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');

  const subTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const coinDiscount = (useCoins && customer && customer.coins >= 100) ? 75 : 0;
  const total = Math.max(0, subTotal + customTax - coinDiscount - customDiscount);

  // Customer stats
  const customerHistory = customer ? orders.filter(o => o.customerId === customer.id) : [];
  const lastVisit = customerHistory.length > 0 ? customerHistory[customerHistory.length - 1].timestamp.toLocaleDateString() : 'New';
  const totalSpent = customerHistory.reduce((acc, o) => acc + o.total, 0);

  const handleMemberCheck = () => {
    const found = customers.find(c => c.id === memberId || c.phone === memberId);
    if (found) setCustomer(found);
    else {
      alert('Member not found');
      setCustomer(null);
    }
  };

  const handleAddMember = async () => {
    if (!newMemberName || !newMemberPhone) return;
    const newCustomer: Customer = {
      id: `MEM${Math.floor(1000 + Math.random() * 9000)}`,
      name: newMemberName,
      phone: newMemberPhone,
      coins: 0
    };
    try {
        await onAddCustomer(newCustomer);
        setCustomer(newCustomer);
        setShowAddMember(false);
        setNewMemberName('');
        setNewMemberPhone('');
    } catch (e) { alert('Error adding member'); }
  };

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    onPlaceOrder(paymentMethod, customer || undefined, useCoins, customDiscount, customTax);
    setCustomer(null);
    setMemberId('');
    setUseCoins(false);
    setCustomDiscount(0);
    setCustomTax(0);
  };

  return (
    <div className={`
      fixed right-0 top-0 h-screen bg-white z-50 flex flex-col
      transition-transform duration-300 ease-in-out
      w-full sm:w-96
      lg:shadow-none shadow-2xl lg:border-l lg:border-gray-100
      ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
    `}>
      <div className="p-6 pb-4 shrink-0 flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Current Order</h2>
        <button onClick={onClose} className="lg:hidden p-2 text-gray-400 hover:bg-gray-50 rounded-full"><X size={20} /></button>
      </div>

      <div className="px-6 pb-4 border-b border-gray-50">
        {!customer ? (
          <div className="flex gap-2">
            <input type="text" placeholder="Member ID / Phone" value={memberId} onChange={(e) => setMemberId(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleMemberCheck()} className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"/>
            <button onClick={handleMemberCheck} className="bg-blue-100 text-blue-600 p-2 rounded-lg hover:bg-blue-200"><UserCheck size={18} /></button>
            <button onClick={() => setShowAddMember(true)} className="bg-green-100 text-green-600 p-2 rounded-lg hover:bg-green-200"><UserPlus size={18} /></button>
          </div>
        ) : (
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
             <div className="flex justify-between items-start mb-2">
                <div><h4 className="font-bold text-blue-900 text-sm">{customer.name}</h4><p className="text-xs text-blue-600">Coins: {customer.coins}</p></div>
                <button onClick={() => { setCustomer(null); setUseCoins(false); }} className="text-blue-400 hover:text-blue-600"><X size={14} /></button>
             </div>
             <div className="flex gap-4 mb-2 pt-2 border-t border-blue-200/50">
                <div className="flex items-center gap-1 text-[10px] text-blue-800"><Clock size={10} /><span>Last: {lastVisit}</span></div>
                <div className="flex items-center gap-1 text-[10px] text-blue-800"><History size={10} /><span>Total: ৳{totalSpent}</span></div>
             </div>
             {customer.coins >= 100 ? (
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="useCoins" checked={useCoins} onChange={(e) => setUseCoins(e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500"/>
                  <label htmlFor="useCoins" className="text-xs text-blue-800 font-medium cursor-pointer">Redeem 100 coins (-75৳)</label>
                </div>
             ) : (<p className="text-[10px] text-blue-500 mt-1">Need 100 coins to redeem.</p>)}
          </div>
        )}
        {showAddMember && (
           <div className="mt-2 p-3 bg-gray-50 border border-green-100 rounded-xl animate-in fade-in slide-in-from-top-2">
              <div className="flex justify-between items-center mb-2"><h4 className="text-sm font-bold text-gray-700">New Membership</h4><button onClick={() => setShowAddMember(false)}><X size={14} className="text-gray-400"/></button></div>
              <div className="space-y-2">
                 <input type="text" placeholder="Full Name" value={newMemberName} onChange={e => setNewMemberName(e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg text-xs"/>
                 <input type="text" placeholder="Phone Number" value={newMemberPhone} onChange={e => setNewMemberPhone(e.target.value)} className="w-full p-2 border border-gray-200 rounded-lg text-xs"/>
                 <button onClick={handleAddMember} className="w-full bg-green-600 text-white py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 hover:bg-green-700"><Save size={12} /> Create Member</button>
              </div>
           </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-6 space-y-4 py-4">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400"><div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-2"><CreditCard size={24} className="opacity-50" /></div><p className="text-sm">Cart is empty</p></div>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="flex gap-4 group">
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-gray-100"><img src={item.image} alt={item.name} className="w-full h-full object-cover" /></div>
              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div className="flex justify-between items-start gap-2"><h4 className="font-bold text-gray-900 text-sm leading-tight">{item.name}</h4><span className="font-bold text-gray-900 text-sm">৳{(item.price * item.quantity).toFixed(0)}</span></div>
                <div className="flex items-center text-xs text-gray-500"><span className="font-semibold text-gray-700 mr-2">{item.quantity}x</span><span className="truncate">{item.notes}</span></div>
                <button onClick={() => onRemoveItem(item.id)} className="text-[10px] text-red-500 text-left hover:underline">Remove</button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-6 bg-white shrink-0 mt-auto border-t border-gray-50">
        <div className="space-y-2 mb-6">
          <div className="flex justify-between text-sm text-gray-500"><span>Sub Total</span><span className="font-bold text-gray-900">৳{subTotal.toFixed(0)}</span></div>
          <div className="flex justify-between items-center text-sm text-gray-500"><span className="flex items-center gap-1">Tax (৳)</span><input type="number" min="0" value={customTax} onChange={(e) => setCustomTax(Number(e.target.value))} className="w-20 text-right font-bold text-gray-900 border-b border-gray-300 focus:outline-none focus:border-blue-500 bg-transparent p-0"/></div>
          <div className="flex justify-between items-center text-sm text-gray-500"><span className="flex items-center gap-1">Discount (৳)</span><input type="number" min="0" value={customDiscount} onChange={(e) => setCustomDiscount(Number(e.target.value))} className="w-20 text-right font-bold text-gray-900 border-b border-gray-300 focus:outline-none focus:border-blue-500 bg-transparent p-0"/></div>
          {coinDiscount > 0 && (<div className="flex justify-between text-sm text-blue-600"><span className="flex items-center gap-1"><Gift size={12}/> Coin Discount</span><span className="font-bold">-৳{coinDiscount}</span></div>)}
          <div className="h-px bg-gray-100 my-2 border-dashed border-b border-gray-200"></div>
          <div className="flex justify-between text-base"><span className="text-gray-500">Total Payment</span><span className="font-bold text-gray-900 text-lg">৳{total.toFixed(0)}</span></div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-6">
            {settings.paymentMethods?.cash && <PaymentButton icon={<Banknote size={18} />} label="Cash" active={paymentMethod === 'Cash'} onClick={() => setPaymentMethod('Cash')} />}
            {settings.paymentMethods?.card && <PaymentButton icon={<CreditCard size={18} />} label="Card" active={paymentMethod === 'Card'} onClick={() => setPaymentMethod('Card')} />}
            {settings.paymentMethods?.mobile && <PaymentButton icon={<Smartphone size={18} />} label="Mobile" active={paymentMethod === 'Mobile Banking'} onClick={() => setPaymentMethod('Mobile Banking')} />}
            {settings.paymentMethods?.paylater && <PaymentButton icon={<Wallet size={18} />} label="Paylater" active={paymentMethod === 'Paylater'} onClick={() => setPaymentMethod('Paylater')} />}
        </div>

        <button onClick={handlePlaceOrder} disabled={cart.length === 0} className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]">Place Order</button>
      </div>
    </div>
  );
};

const PaymentButton = ({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center gap-1 p-2 rounded-xl border transition-all duration-200 ${active ? 'bg-blue-50 border-blue-500 text-blue-600 shadow-sm' : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
    {icon}<span className="text-[10px] font-bold">{label}</span>
  </button>
);

export default Invoice;
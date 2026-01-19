import React from 'react';
import { Customer, Order } from '../types';
import { CheckCircle, Printer, Share2, X, Star } from 'lucide-react';

interface OrderSuccessModalProps {
  order: Order | null;
  customer?: Customer | null;
  onClose: () => void;
}

const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({ order, customer, onClose }) => {
  if (!order) return null;

  const handlePrint = () => {
    const printContent = document.getElementById('printable-receipt');
    const printWindow = window.open('', '', 'width=400,height=600');

    if (printWindow && printContent) {
        printWindow.document.write(`
          <html>
            <head>
              <title>DeshiPos Receipt #${order.id.slice(0, 8)}</title>
              <script src="https://cdn.tailwindcss.com"></script>
              <style>
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                body { font-family: 'Inter', sans-serif; padding: 20px; background: white; }
                /* Force background colors for the logo circle */
                * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
              </style>
            </head>
            <body>
              <div class="max-w-sm mx-auto border border-gray-200 p-6 rounded-xl shadow-none">
                 ${printContent.innerHTML}
              </div>
              <script>
                 // Wait for Tailwind and fonts to load
                 setTimeout(() => {
                    window.print();
                    window.close();
                 }, 500);
              </script>
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div 
        className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto no-scrollbar"
      >
        
        {/* Success Header */}
        <div className="bg-green-600 p-6 text-center text-white relative shrink-0">
           <button onClick={onClose} className="absolute top-4 right-4 text-white/80 hover:text-white">
              <X size={24} />
           </button>
           <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-md border border-white/30">
              <CheckCircle size={32} />
           </div>
           <h2 className="text-2xl font-bold">Order Confirmed!</h2>
           <p className="opacity-90 mt-1 text-sm">Coins Earned: +{order.coinsEarned}</p>
        </div>

        <div className="p-6 bg-gray-50">
           {/* Receipt Content Wrapper with ID for Printing */}
           <div id="printable-receipt" className="bg-white p-6 shadow-sm border border-gray-200 mb-6 rounded-xl">
              <div className="text-center border-b-2 border-dashed border-gray-200 pb-6 mb-6">
                 <div className="w-12 h-12 bg-black text-white rounded-lg flex items-center justify-center font-bold text-xl mx-auto mb-3">D</div>
                 <h3 className="font-bold text-xl text-gray-900 tracking-wide uppercase">DeshiPos</h3>
                 <p className="text-sm text-gray-500 mt-1">123, Dhanmondi, Dhaka-1209</p>
                 <p className="text-sm text-gray-500">VAT Reg: 123456789</p>
              </div>

              <div className="flex justify-between text-xs text-gray-500 mb-6">
                 <div className="text-left">
                    <p>Order ID</p>
                    <p className="font-bold text-gray-900 text-sm">#{order.id.slice(0, 8)}</p>
                 </div>
                 <div className="text-right">
                    <p>Date</p>
                    <p className="font-bold text-gray-900 text-sm">{order.timestamp.toLocaleDateString()}</p>
                 </div>
              </div>

              <div className="space-y-3 mb-6">
                 {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                       <span className="text-gray-800"><span className="font-bold">{item.quantity}x</span> {item.name}</span>
                       <span className="font-bold text-gray-900">৳{item.price * item.quantity}</span>
                    </div>
                 ))}
              </div>

              <div className="border-t-2 border-dashed border-gray-200 pt-4 space-y-2 text-sm">
                 <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>৳{order.subTotal.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between text-gray-600">
                    <span>Tax ({(order.tax / order.subTotal * 100 || 0).toFixed(1)}%)</span>
                    <span>৳{order.tax.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between text-gray-600">
                    <span>Discount</span>
                    <span>-৳{order.discount.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between font-bold text-xl text-gray-900 pt-2">
                    <span>Total</span>
                    <span>৳{order.total.toFixed(0)}</span>
                 </div>
              </div>

              {/* Membership Info Section */}
              {customer && (
                 <div className="mt-6 pt-4 border-t-2 border-dashed border-gray-200">
                     <div className="flex justify-between items-center text-sm mb-1">
                         <span className="text-gray-500">Member</span>
                         <span className="font-bold text-gray-800">{customer.name}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm">
                         <span className="text-gray-500">Total Points</span>
                         <span className="font-bold text-blue-600 flex items-center gap-1">
                             <Star size={12} className="fill-blue-600"/> {customer.coins}
                         </span>
                     </div>
                 </div>
              )}

              <div className="mt-8 text-center">
                 <p className="text-xs text-gray-400">Paid via {order.paymentMethod}</p>
                 <div className="mt-4 text-center">
                     <p className="font-mono text-xs text-gray-400">THANK YOU FOR VISITING!</p>
                 </div>
              </div>
           </div>

           {/* Actions */}
           <div className="flex gap-3">
              <button onClick={handlePrint} className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-900 rounded-xl font-bold text-white hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200">
                 <Printer size={18} /> Print Receipt
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                 <Share2 size={18} /> Share
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessModal;
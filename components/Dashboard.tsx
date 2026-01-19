import React, { useState, useMemo } from 'react';
import { Order } from '../types';
import { TrendingUp, ShoppingBag, Users, DollarSign, Calendar, Download, FileText, ChevronDown, FileSpreadsheet, Printer } from 'lucide-react';

interface DashboardProps {
  orders: Order[];
}

type TimeFilter = 'today' | 'month' | 'year' | 'all';

const Dashboard: React.FC<DashboardProps> = ({ orders }) => {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('today');

  // Filter Logic
  const filteredOrders = useMemo(() => {
    const now = new Date();
    return orders.filter(order => {
      const orderDate = new Date(order.timestamp);
      
      if (timeFilter === 'today') {
        return orderDate.toDateString() === now.toDateString();
      }
      if (timeFilter === 'month') {
        return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
      }
      if (timeFilter === 'year') {
        return orderDate.getFullYear() === now.getFullYear();
      }
      return true; // 'all'
    });
  }, [orders, timeFilter]);

  // Metrics Calculation based on filtered data
  const totalRevenue = filteredOrders.reduce((acc, order) => acc + order.total, 0);
  const totalOrders = filteredOrders.length;
  const uniqueCustomers = new Set(filteredOrders.map(o => o.customerId).filter(Boolean)).size;
  
  // Calculate average order value
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // CSV Download Handler
  const downloadCSV = () => {
    const headers = ['Order ID', 'Date', 'Time', 'Customer ID', 'Items Count', 'Payment Method', 'Subtotal', 'Tax', 'Discount', 'Total'];
    const rows = filteredOrders.map(order => [
      order.id,
      order.timestamp.toLocaleDateString(),
      order.timestamp.toLocaleTimeString(),
      order.customerId || 'Guest',
      order.items.length,
      order.paymentMethod,
      order.subTotal,
      order.tax,
      order.discount,
      order.total
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sales_report_${timeFilter}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // PDF/Print Handler
  const handlePrintReport = () => {
    const printWindow = window.open('', '', 'width=900,height=800');
    if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Dashboard Report - DeshiPos</title>
              <style>
                body { font-family: 'Inter', sans-serif; padding: 40px; color: #1f2937; }
                .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #e5e7eb; padding-bottom: 20px; }
                .title { font-size: 24px; font-weight: bold; margin-bottom: 8px; }
                .subtitle { color: #6b7280; font-size: 14px; }
                .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 40px; }
                .metric-card { background: #f9fafb; padding: 20px; border-radius: 12px; border: 1px solid #e5e7eb; text-align: center; }
                .metric-val { font-size: 24px; font-weight: bold; color: #111827; margin-top: 5px; }
                .metric-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280; }
                table { width: 100%; border-collapse: collapse; font-size: 12px; }
                th { background: #f3f4f6; padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb; font-weight: 600; }
                td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
                tr:last-child td { border-bottom: none; }
                .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #9ca3af; }
              </style>
            </head>
            <body>
              <div class="header">
                <div class="title">Sales Dashboard Report</div>
                <div class="subtitle">
                   Period: ${timeFilter.toUpperCase()} | Generated: ${new Date().toLocaleString()}
                </div>
              </div>

              <div class="metrics">
                 <div class="metric-card">
                    <div class="metric-label">Total Revenue</div>
                    <div class="metric-val">৳${totalRevenue.toLocaleString()}</div>
                 </div>
                 <div class="metric-card">
                    <div class="metric-label">Total Orders</div>
                    <div class="metric-val">${totalOrders}</div>
                 </div>
                 <div class="metric-card">
                    <div class="metric-label">Customers</div>
                    <div class="metric-val">${uniqueCustomers}</div>
                 </div>
                 <div class="metric-card">
                    <div class="metric-label">Avg. Order Value</div>
                    <div class="metric-val">৳${averageOrderValue.toFixed(0)}</div>
                 </div>
              </div>

              <h3>Detailed Order List</h3>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Time</th>
                    <th>Items</th>
                    <th>Payment</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredOrders.map(o => `
                    <tr>
                      <td>#${o.id.slice(0, 8)}</td>
                      <td>${o.timestamp.toLocaleDateString()} ${o.timestamp.toLocaleTimeString()}</td>
                      <td>${o.items.length}</td>
                      <td>${o.paymentMethod}</td>
                      <td>৳${o.total}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
              
              <div class="footer">
                 Generated by DeshiPos System
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 500);
    }
  };

  return (
    <div className="p-6 lg:p-8 w-full max-w-7xl mx-auto">
      {/* Header with Filters & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>
            <p className="text-sm text-gray-500 mt-1">
                Showing data for: <span className="font-semibold text-blue-600 capitalize">{timeFilter === 'all' ? 'All Time' : timeFilter === 'today' ? 'Today' : `This ${timeFilter}`}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
             {/* Time Filter Dropdown */}
             <div className="relative group">
                <button className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-all min-w-[140px] justify-between">
                   <span className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" />
                      <span className="capitalize">{timeFilter === 'all' ? 'All Time' : timeFilter}</span>
                   </span>
                   <ChevronDown size={14} className="text-gray-400" />
                </button>
                {/* Dropdown Menu */}
                <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden hidden group-hover:block z-20 animate-in fade-in slide-in-from-top-2">
                   {[
                       { val: 'today', label: 'Today' },
                       { val: 'month', label: 'This Month' },
                       { val: 'year', label: 'This Year' },
                       { val: 'all', label: 'All Time' }
                   ].map((opt) => (
                       <button 
                         key={opt.val}
                         onClick={() => setTimeFilter(opt.val as TimeFilter)}
                         className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors ${timeFilter === opt.val ? 'text-blue-600 font-bold bg-blue-50' : 'text-gray-600'}`}
                       >
                         {opt.label}
                       </button>
                   ))}
                </div>
             </div>

             {/* Export Buttons */}
             <div className="flex bg-gray-100 p-1 rounded-xl">
                 <button 
                    onClick={downloadCSV}
                    className="p-2 text-gray-600 hover:bg-white hover:text-green-600 hover:shadow-sm rounded-lg transition-all"
                    title="Download CSV"
                 >
                    <FileSpreadsheet size={18} />
                 </button>
                 <button 
                    onClick={handlePrintReport}
                    className="p-2 text-gray-600 hover:bg-white hover:text-red-600 hover:shadow-sm rounded-lg transition-all"
                    title="Download PDF / Print"
                 >
                    <FileText size={18} />
                 </button>
             </div>
          </div>
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Revenue" 
          value={`৳${totalRevenue.toLocaleString()}`} 
          icon={<DollarSign className="text-white" />} 
          color="bg-blue-500"
          trend="+12% from last period" // Mock trend for UI
        />
        <StatCard 
          title="Orders" 
          value={totalOrders.toString()} 
          icon={<ShoppingBag className="text-white" />} 
          color="bg-purple-500"
          trend="Total processed"
        />
        <StatCard 
          title="Customers" 
          value={uniqueCustomers.toString()} 
          icon={<Users className="text-white" />} 
          color="bg-orange-500"
          trend="Unique visitors"
        />
        <StatCard 
          title="Avg. Value" 
          value={`৳${averageOrderValue.toFixed(0)}`} 
          icon={<TrendingUp className="text-white" />} 
          color="bg-green-500"
          trend="Per order"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sales List */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-6">
             <h3 className="font-bold text-gray-800">Recent Sales</h3>
             <span className="text-xs font-medium bg-gray-100 text-gray-500 px-2 py-1 rounded-lg">Last 5</span>
          </div>
          
          <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
            {filteredOrders.slice().reverse().slice(0, 10).map((order) => (
              <div key={order.id} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 p-2 rounded-lg transition-colors">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs">
                      {order.items.length}
                   </div>
                   <div>
                       <p className="font-bold text-gray-800 text-sm">#{order.id.slice(0, 6)}</p>
                       <p className="text-[10px] text-gray-400">
                          {order.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {order.paymentMethod}
                       </p>
                   </div>
                </div>
                <span className="font-bold text-gray-800 text-sm">৳{order.total}</span>
              </div>
            ))}
            {filteredOrders.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <ShoppingBag size={40} className="mb-2 opacity-20" />
                    <p className="text-sm">No sales found for this period.</p>
                </div>
            )}
          </div>
        </div>

        {/* Categories Chart (Mock Visual) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-[400px]">
           <h3 className="font-bold text-gray-800 mb-6">Category Performance</h3>
           <div className="flex-1 flex items-end justify-center gap-6 pb-4 border-b border-gray-100 px-4">
              {/* Simple visual bar chart using CSS height percentages based on mock distribution or we could calculate if needed */}
              <div className="w-16 bg-blue-100 hover:bg-blue-200 transition-colors h-[60%] rounded-t-xl relative group flex flex-col justify-end items-center pb-2">
                 <span className="text-xs font-bold text-blue-700">Lunch</span>
                 <div className="absolute -top-8 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">45%</div>
              </div>
              <div className="w-16 bg-purple-100 hover:bg-purple-200 transition-colors h-[80%] rounded-t-xl relative group flex flex-col justify-end items-center pb-2">
                 <span className="text-xs font-bold text-purple-700">Dinner</span>
                 <div className="absolute -top-8 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">65%</div>
              </div>
              <div className="w-16 bg-orange-100 hover:bg-orange-200 transition-colors h-[40%] rounded-t-xl relative group flex flex-col justify-end items-center pb-2">
                 <span className="text-xs font-bold text-orange-700">Snacks</span>
                 <div className="absolute -top-8 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">30%</div>
              </div>
              <div className="w-16 bg-green-100 hover:bg-green-200 transition-colors h-[50%] rounded-t-xl relative group flex flex-col justify-end items-center pb-2">
                 <span className="text-xs font-bold text-green-700">Drinks</span>
                 <div className="absolute -top-8 bg-gray-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">40%</div>
              </div>
           </div>
           <p className="text-center text-xs text-gray-400 mt-4">Relative sales volume by category for selected period.</p>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, trend }: { title: string, value: string, icon: React.ReactNode, color: string, trend?: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start justify-between group hover:shadow-md transition-shadow">
    <div>
      <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800 mb-2">{value}</h3>
      {trend && <p className="text-[10px] text-gray-400 flex items-center gap-1">
         <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
         {trend}
      </p>}
    </div>
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color} shadow-lg shadow-blue-500/10 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
  </div>
);

export default Dashboard;
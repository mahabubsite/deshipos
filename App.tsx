import React, { useState, useMemo, useEffect } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  updateDoc, 
  doc, 
  setDoc,
  serverTimestamp,
  where,
  getDoc
} from 'firebase/firestore';
import { auth, db } from './firebase';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import CategoryList from './components/CategoryList';
import MenuItemCard from './components/MenuItemCard';
import Invoice from './components/Invoice';
import Dashboard from './components/Dashboard';
import History from './components/History';
import BarcodeManager from './components/BarcodeManager';
import OrderSuccessModal from './components/OrderSuccessModal';
import TaskBoard from './components/TaskBoard';
import CalendarView from './components/CalendarView';
import SettingsPage from './components/SettingsPage';
import LoginPage from './components/LoginPage';
import BranchSelector from './components/BranchSelector';
import BranchManagement from './components/BranchManagement';
import TeamChat from './components/TeamChat';
import MembersPage from './components/MembersPage';
import { CartItem, Category, Order, Customer, MenuItem, CategoryItem, AppSettings, Branch, UserProfile } from './types';

const OWNER_EMAIL = 'mdmahbubsite@gmail.com';

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Branch State
  // If selectedBranch is NULL but user is OWNER, it means "Global View"
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [branchSelected, setBranchSelected] = useState(false); // Track if selection made

  // App State
  const [activeTab, setActiveTab] = useState('menu');
  const [selectedCategory, setSelectedCategory] = useState<string>('Lunch');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Real-time Data State
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]); 
  const [settings, setSettings] = useState<AppSettings>({
    storeName: 'DeshiPos',
    currency: 'BDT (৳)',
    taxRate: 5,
    address: 'Dhaka',
    paymentMethods: { cash: true, card: true, paylater: true, mobile: true }
  });

  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [notifications, setNotifications] = useState(0);

  const isOwner = user?.email === OWNER_EMAIL;

  // Auth Subscription & Profile Fetching
  useEffect(() => {
    // Modular SDK: Pass auth instance to the function
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
          // Check for Owner hardcode
          if (currentUser.email === OWNER_EMAIL) {
              setUserProfile({ name: 'Owner', role: 'owner', email: currentUser.email!, phone: '', location: '' });
          } else {
              // Fetch profile from Firestore - using email as ID
              // NOTE: Use email to match BranchManagement creation logic
              const docRef = doc(db, 'users', currentUser.email!); 
              const snap = await getDoc(docRef);
              if (snap.exists()) {
                  const data = snap.data() as UserProfile;
                  setUserProfile(data);
                  
                  // Auto-select branch for managers
                  if (data.role === 'manager' && data.assignedBranchId) {
                      const branchSnap = await getDoc(doc(db, 'branches', data.assignedBranchId));
                      if (branchSnap.exists()) {
                          setSelectedBranch({ id: branchSnap.id, ...branchSnap.data() } as Branch);
                          setBranchSelected(true);
                      }
                  }
              }
          }
      } else {
          setUserProfile(null);
          setSelectedBranch(null);
          setBranchSelected(false);
      }
      setAuthLoading(false);
    });
    return () => unsubscribeAuth();
  }, []);

  // Firestore Subscriptions
  useEffect(() => {
    if (!user || (!branchSelected && !isOwner)) return;

    // 1. Menu Items
    let menuQuery;
    if (selectedBranch) {
        menuQuery = query(collection(db, 'menu_items'), where('branchId', '==', selectedBranch.id));
    } else {
        // Global view: fetch all (or none if we want to restrict menu editing in global)
        menuQuery = collection(db, 'menu_items');
    }
    
    const unsubscribeMenu = onSnapshot(menuQuery, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem));
      setMenuItems(items);
    });

    // 2. Categories (Global)
    const unsubscribeCategories = onSnapshot(query(collection(db, 'categories'), orderBy('name')), (snapshot) => {
      const cats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CategoryItem));
      setCategories(cats);
      if (cats.length > 0 && !cats.find(c => c.name === selectedCategory)) {
        setSelectedCategory(cats[0].name);
      }
    });

    // 3. Customers (Global)
    const unsubscribeCustomers = onSnapshot(collection(db, 'customers'), (snapshot) => {
      const custs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
      setCustomers(custs);
    });
    
    // 4. Settings
    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'config'), (doc) => {
        if (doc.exists()) {
            setSettings(prev => ({ ...prev, ...doc.data() }));
        }
    });

    // 5. Orders
    let orderQuery;
    if (selectedBranch) {
        orderQuery = query(collection(db, 'orders'), where('branchId', '==', selectedBranch.id));
    } else {
        // Global View (Owner Only): Fetch ALL orders
        orderQuery = collection(db, 'orders');
    }

    const unsubscribeOrders = onSnapshot(orderQuery, (snapshot) => {
      const ords = snapshot.docs.map(doc => {
         const data = doc.data();
         const date = data.timestamp?.toDate() || new Date();
         return { ...data, id: doc.id, timestamp: date } as Order;
      });
      ords.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      setOrders(ords);
    });

    return () => {
      unsubscribeMenu();
      unsubscribeCategories();
      unsubscribeCustomers();
      unsubscribeSettings();
      unsubscribeOrders();
    }
  }, [user, selectedCategory, selectedBranch, branchSelected, isOwner]);

  const handleLogout = async () => {
    try {
      // Modular SDK: Pass auth instance to signOut
      await signOut(auth);
      setSelectedBranch(null);
      setBranchSelected(false);
      setUserProfile(null);
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory = item.category === selectedCategory;
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = item.name.toLowerCase().includes(searchLower) || item.barcode.includes(searchLower);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery, menuItems]);

  const addToCart = (itemId: string) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) => i.id === itemId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      const item = menuItems.find((i) => i.id === itemId);
      if (item) {
        return [...prev, { ...item, quantity: 1, notes: 'Regular' }];
      }
      return prev;
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing && existing.quantity > 1) {
        return prev.map((i) => i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter((i) => i.id !== itemId);
    });
  };

  const getQuantity = (itemId: string) => {
    return cart.find((i) => i.id === itemId)?.quantity || 0;
  };

  const totalItemsInCart = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  const handleScan = (barcode: string) => {
    const item = menuItems.find(i => i.barcode === barcode || i.id === barcode);
    if (item) {
       addToCart(item.id);
    } else {
       alert('Product not found in this branch!');
    }
  };

  const handleAddCustomer = async (newCustomer: Customer) => {
    await setDoc(doc(db, 'customers', newCustomer.id), newCustomer);
  };

  const handlePlaceOrder = async (
      paymentMethod: any, 
      customer?: Customer, 
      usedCoins?: boolean, 
      customDiscount: number = 0, 
      customTax: number = 0
  ) => {
    // If Global view (Owner), prevent orders or ask to select branch
    if (!selectedBranch) {
        alert("Please select a specific branch to place orders.");
        return;
    }

    const subTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const tax = customTax;
    const coinDiscount = (usedCoins && customer) ? 75 : 0; 
    const totalDiscount = coinDiscount + customDiscount;
    const total = Math.max(0, subTotal + tax - totalDiscount);
    const coinsEarned = Math.floor(total / 100);

    const newOrderData = {
      items: cart,
      subTotal,
      tax,
      discount: totalDiscount,
      total,
      paymentMethod,
      timestamp: serverTimestamp(),
      customerId: customer?.id || null,
      coinsEarned,
      branchId: selectedBranch.id
    };

    try {
        const docRef = await addDoc(collection(db, 'orders'), newOrderData);
        
        const completedOrderObj: Order = {
            ...newOrderData,
            id: docRef.id,
            timestamp: new Date(),
            items: [...cart],
            paymentMethod
        };

        setCart([]);
        setIsCartOpen(false);
        setCompletedOrder(completedOrderObj);
        setNotifications(prev => prev + 1);

        if (customer) {
            const updatedCoins = (customer.coins - (usedCoins ? 100 : 0)) + coinsEarned;
            const custRef = doc(db, 'customers', customer.id);
            await updateDoc(custRef, { coins: updatedCoins });
        }
    } catch (e) {
        console.error("Error placing order: ", e);
        alert("Failed to place order.");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
         <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // 1. Login Screen
  if (!user) {
    return <LoginPage />;
  }

  // 2. Branch Selection (Only for Owner if not yet selected)
  // Managers skip this because branchSelected is set automatically in useEffect
  if (isOwner && !branchSelected) {
     return <BranchSelector 
        onSelectBranch={(branch) => { setSelectedBranch(branch); setBranchSelected(true); }} 
        userEmail={user.email || 'User'} 
        isOwner={isOwner}
     />;
  }

  // Find the customer object for the completed order to pass to the modal
  const completedOrderCustomer = completedOrder && completedOrder.customerId 
      ? customers.find(c => c.id === completedOrder.customerId) 
      : null;

  // 3. Main App
  // NOTE: Changed lg:ml-20 to lg:ml-24 to accommodate wider sidebar
  return (
    <div className="flex bg-[#F3F4F6] min-h-screen relative w-full overflow-hidden font-sans print:bg-white">
      <div className="print:hidden">
         <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} onLogout={handleLogout} isOwner={isOwner} />
      </div>
      
      <main className="flex-1 w-full lg:ml-24 lg:mr-[24rem] h-screen overflow-y-auto no-scrollbar print:m-0 print:h-auto print:overflow-visible">
        <div className="print:hidden">
            <Header 
              searchQuery={searchQuery} 
              setSearchQuery={setSearchQuery} 
              onToggleCart={() => setIsCartOpen(!isCartOpen)}
              cartCount={totalItemsInCart}
              onScan={handleScan}
              notifications={notifications}
              currentBranch={selectedBranch}
              onChangeBranch={() => isOwner ? setBranchSelected(false) : null} // Only Owner can switch
            />
        </div>

        <div className="pb-32 lg:pb-8 print:p-0 h-full">
            {/* Global View Banner */}
            {isOwner && !selectedBranch && activeTab !== 'branches' && (
                <div className="mx-4 lg:mx-8 mb-6 bg-gradient-to-r from-blue-700 to-indigo-700 text-white p-6 rounded-2xl shadow-lg">
                    <h2 className="text-2xl font-bold">Global Dashboard</h2>
                    <p className="text-blue-100">Viewing aggregated data from all branches.</p>
                </div>
            )}

            {activeTab === 'menu' && (
                <div className="max-w-7xl mx-auto px-4 lg:px-8">
                    {!selectedBranch && <p className="text-center text-gray-500 py-10">Select a specific branch to view/edit Menu.</p>}
                    
                    {selectedBranch && (
                        <>
                        <CategoryList 
                            categories={categories}
                            selectedCategory={selectedCategory} 
                            onSelectCategory={setSelectedCategory} 
                        />
                        
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-gray-800">{selectedCategory} Menu</h2>
                            <p className="text-xs text-gray-400">Showing items for {selectedBranch.name}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredItems.map((item) => (
                            <MenuItemCard
                                key={item.id}
                                item={item}
                                quantity={getQuantity(item.id)}
                                onAdd={() => addToCart(item.id)}
                                onRemove={() => removeFromCart(item.id)}
                            />
                            ))}
                            {filteredItems.length === 0 && (
                            <div className="col-span-full text-center py-20 text-gray-400">
                                <p>No items found matching "{searchQuery}".</p>
                                {menuItems.length === 0 && <p className="mt-2 text-sm">Use Barcode Manager to add items to this branch.</p>}
                            </div>
                            )}
                        </div>
                        </>
                    )}
                </div>
            )}

            {activeTab === 'dashboard' && <Dashboard orders={orders} />}
            {activeTab === 'history' && <History orders={orders} onViewInvoice={setCompletedOrder} />}
            
            {activeTab === 'members' && <MembersPage customers={customers} />}
            
            {activeTab === 'barcode' && selectedBranch && <BarcodeManager items={menuItems} categories={categories} selectedBranch={selectedBranch} />}
            {activeTab === 'barcode' && !selectedBranch && <div className="text-center p-10 text-gray-500">Select a branch to manage inventory.</div>}
            
            {activeTab === 'tasks' && <TaskBoard selectedBranch={selectedBranch} />}
            {activeTab === 'calendar' && <CalendarView selectedBranch={selectedBranch} />}
            {activeTab === 'settings' && <SettingsPage settings={settings} />}
            
            {/* New: Branch Management Tab (Owner Only) */}
            {activeTab === 'branches' && isOwner && <BranchManagement />}

            {/* New: Full Page Chat */}
            {activeTab === 'chat' && <TeamChat currentBranch={selectedBranch} userEmail={user.email || 'User'} />}
        </div>
      </main>

      <div className="print:hidden">
          <Invoice 
            cart={cart} 
            orders={orders}
            customers={customers}
            settings={settings}
            onAddCustomer={handleAddCustomer}
            onRemoveItem={removeFromCart} 
            isOpen={isCartOpen || (activeTab === 'menu' && window.innerWidth >= 1024)} 
            onClose={() => setIsCartOpen(false)} 
            onPlaceOrder={handlePlaceOrder}
          />
      </div>

      {isCartOpen && (
        <div className="fixed inset-0 bg-black/20 z-40 lg:hidden print:hidden" onClick={() => setIsCartOpen(false)} />
      )}
      
      <OrderSuccessModal 
         order={completedOrder} 
         customer={completedOrderCustomer}
         onClose={() => setCompletedOrder(null)} 
      />
    </div>
  );
};

export default App;
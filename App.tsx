
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import PurchaseModule from './components/PurchaseModule';
import StoreModule from './components/StoreModule';
import WorkshopModule from './components/WorkshopModule';
import QCModule from './components/QCModule';
import DocumentViewer from './components/DocumentViewer';
import SettingsModule from './components/SettingsModule';
import { Role, User } from './types';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Warehouse, 
  Cpu, 
  ShieldCheck, 
  FileText, 
  LogOut, 
  User as UserIcon,
  Menu,
  X,
  Settings
} from 'lucide-react';

const INITIAL_USERS: User[] = [
  {
    id: '1',
    username: 'admin_onyx',
    role: Role.ADMIN,
    enabledModules: ['dashboard', 'purchase', 'store', 'workshop', 'qc', 'dispatch', 'docs', 'settings'],
    permissions: {},
    is2FAEnabled: false,
    status: 'Active'
  },
  {
    id: '2',
    username: 'purchase_mgr',
    role: Role.PURCHASE,
    enabledModules: ['dashboard', 'purchase', 'docs'],
    permissions: {},
    is2FAEnabled: false,
    status: 'Active'
  }
];

const SidebarItem = ({ to, icon: Icon, label, enabled }: { to: string, icon: any, label: string, enabled: boolean }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));

  if (!enabled) return null;

  return (
    <Link
      to={to}
      className={`flex items-center space-x-3 p-3.5 rounded-2xl transition-all duration-300 border ${
        isActive 
          ? 'bg-blue-600 text-white shadow-[0_10px_25px_-5px_rgba(37,99,235,0.3)] border-blue-400' 
          : 'text-slate-500 hover:bg-white/60 hover:text-slate-900 border-transparent'
      }`}
    >
      <div className={`${isActive ? 'text-white' : 'text-slate-400'}`}>
        <Icon size={19} strokeWidth={2.5} />
      </div>
      <span className="font-bold text-xs uppercase tracking-tight">{label}</span>
    </Link>
  );
};

const Layout = ({ children, user, onLogout }: { children?: React.ReactNode, user: User, onLogout: () => void }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen overflow-hidden">
      {!isSidebarOpen && (
        <button 
          onClick={() => setSidebarOpen(true)}
          className="fixed top-6 left-6 z-50 p-3 bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl md:hidden border border-white"
        >
          <Menu size={24} className="text-slate-900" />
        </button>
      )}

      <aside className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-40 w-72 bg-white/30 backdrop-blur-3xl transition-transform duration-500 ease-in-out md:relative md:translate-x-0 flex flex-col no-print border-r border-white/60`}>
        <div className="p-10 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center font-black text-white shadow-xl shadow-slate-200">O</div>
            <span className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">ONYX<span className="text-blue-600 font-light">ERP</span></span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-slate-900 transition-colors">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 px-6 space-y-1.5 overflow-y-auto scrollbar-hide py-4">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 px-4">Core Infrastructure</div>
          <SidebarItem to="/" icon={LayoutDashboard} label="Overview" enabled={user.enabledModules.includes('dashboard')} />
          <SidebarItem to="/purchase" icon={ShoppingCart} label="Procurement" enabled={user.enabledModules.includes('purchase')} />
          <SidebarItem to="/store" icon={Warehouse} label="Inventory" enabled={user.enabledModules.includes('store')} />
          <SidebarItem to="/workshop" icon={Cpu} label="Workshop" enabled={user.enabledModules.includes('workshop')} />
          <SidebarItem to="/qc" icon={ShieldCheck} label="Compliance" enabled={user.enabledModules.includes('qc')} />
          
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-12 mb-4 px-4">Administration</div>
          <SidebarItem to="/docs" icon={FileText} label="Vault" enabled={user.enabledModules.includes('docs')} />
          <SidebarItem to="/settings" icon={Settings} label="Governance" enabled={user.enabledModules.includes('settings')} />
        </nav>

        <div className="p-6">
          <div className="bg-white/50 backdrop-blur-xl p-5 rounded-[32px] border border-white shadow-sm">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center border border-slate-100 shadow-md">
                <UserIcon size={22} className="text-slate-900" />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-black text-slate-900 truncate tracking-tight uppercase">{user.username}</p>
                <p className="text-[9px] text-blue-600 uppercase font-black tracking-widest mt-0.5">{user.role}</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="mt-6 w-full flex items-center justify-center space-x-2 py-3.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 shadow-lg hover:bg-red-600"
            >
              <LogOut size={14} />
              <span>Terminate Session</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto relative bg-transparent">
        <div className="p-6 md:p-12 max-w-7xl mx-auto min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
};

// Fix for line 139: Define the missing App component
const App = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(INITIAL_USERS[0]);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [poThreshold, setPoThreshold] = useState(50000);

  const handleLogout = () => setCurrentUser(null);

  if (!currentUser) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white p-12 rounded-[48px] shadow-2xl border border-slate-100 text-center space-y-8 max-w-md w-full">
           <div className="w-20 h-20 bg-slate-900 rounded-3xl mx-auto flex items-center justify-center font-black text-white text-4xl shadow-2xl">O</div>
           <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none italic">ONYX<span className="text-blue-600 font-light">ERP</span></h2>
              <p className="text-slate-400 font-bold text-xs tracking-widest uppercase mt-4">Restricted Access Portal</p>
           </div>
           <div className="space-y-4">
              {users.map(u => (
                <button 
                  key={u.id}
                  onClick={() => setCurrentUser(u)}
                  className="w-full py-5 bg-slate-50 hover:bg-slate-900 hover:text-white rounded-3xl font-black uppercase tracking-widest text-[10px] transition-all border border-slate-100 flex items-center justify-center gap-3"
                >
                  <UserIcon size={16} /> Authenticate as {u.username}
                </button>
              ))}
           </div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Layout user={currentUser} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/purchase" element={<PurchaseModule currentUser={currentUser} adminThreshold={poThreshold} />} />
          <Route path="/store" element={<StoreModule />} />
          <Route path="/workshop" element={<WorkshopModule currentUser={currentUser} />} />
          <Route path="/qc" element={<QCModule />} />
          <Route path="/docs" element={<DocumentViewer currentUser={currentUser} />} />
          <Route path="/settings" element={<SettingsModule users={users} setUsers={setUsers} currentUser={currentUser} poThreshold={poThreshold} setPoThreshold={setPoThreshold} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;

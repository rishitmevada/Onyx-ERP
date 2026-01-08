
import React, { useState } from 'react';
import { User, Role, PermissionSet, LoginAudit } from '../types';
import { 
  Shield, 
  UserPlus, 
  Trash2, 
  Check, 
  X, 
  AlertCircle, 
  IndianRupee, 
  Lock, 
  Fingerprint, 
  Activity, 
  Monitor, 
  Globe, 
  Key,
  Eye,
  Edit,
  Printer,
  ToggleLeft,
  ToggleRight,
  Plus,
  Clock
} from 'lucide-react';

interface SettingsModuleProps {
  users: User[];
  setUsers: (users: User[]) => void;
  currentUser: User;
  poThreshold: number;
  setPoThreshold: (val: number) => void;
}

const ALL_MODULES = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'purchase', label: 'Purchase' },
  { id: 'store', label: 'Store/Inventory' },
  { id: 'workshop', label: 'Workshop' },
  { id: 'qc', label: 'QC' },
  { id: 'dispatch', label: 'Dispatch' },
  { id: 'docs', label: 'Documents' },
  { id: 'settings', label: 'Settings' }
];

const DEFAULT_PERMISSIONS: PermissionSet = {
  create: true,
  read: true,
  update: false,
  delete: false,
  approve: false,
  print: true
};

const MOCK_AUDIT_LOGS: LoginAudit[] = [
  { id: '1', timestamp: '2024-05-20 09:15:22', ip: '192.168.1.45', device: 'Chrome / Windows', status: 'Success' },
  { id: '2', timestamp: '2024-05-20 08:30:10', ip: '192.168.1.102', device: 'Safari / iPhone', status: 'Success' },
  { id: '3', timestamp: '2024-05-19 22:11:45', ip: '104.22.1.8', device: 'Unknown Browser', status: 'Failed' },
];

const SettingsModule: React.FC<SettingsModuleProps> = ({ users, setUsers, currentUser, poThreshold, setPoThreshold }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'permissions' | 'audit' | 'security'>('users');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedUserForPerms, setSelectedUserForPerms] = useState<User | null>(null);
  const [newUser, setNewUser] = useState({ username: '', role: Role.STORE });
  const [error, setError] = useState('');

  const toggleModule = (userId: string, moduleId: string) => {
    if (userId === currentUser.id && moduleId === 'settings') return;
    const updated = users.map(u => {
      if (u.id === userId) {
        const enabled = u.enabledModules.includes(moduleId)
          ? u.enabledModules.filter(m => m !== moduleId)
          : [...u.enabledModules, moduleId];
        return { ...u, enabledModules: enabled };
      }
      return u;
    });
    setUsers(updated);
  };

  const addUser = () => {
    if (!newUser.username.trim()) { setError('Username is required'); return; }
    if (users.find(u => u.username.toLowerCase() === newUser.username.toLowerCase())) { setError('Username already exists'); return; }

    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      username: newUser.username.trim(),
      role: newUser.role,
      enabledModules: ['dashboard'],
      status: 'Active',
      is2FAEnabled: false,
      permissions: ALL_MODULES.reduce((acc, mod) => ({ ...acc, [mod.id]: { ...DEFAULT_PERMISSIONS } }), {}),
    };

    setUsers([...users, user]);
    setShowAddModal(false);
    setNewUser({ username: '', role: Role.STORE });
  };

  const updatePermission = (userId: string, moduleId: string, key: keyof PermissionSet) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        const modulePerms = u.permissions[moduleId] || { ...DEFAULT_PERMISSIONS };
        return {
          ...u,
          permissions: {
            ...u.permissions,
            [moduleId]: { ...modulePerms, [key]: !modulePerms[key] }
          }
        };
      }
      return u;
    });
    setUsers(updated);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Security & Governance</h1>
          <p className="text-slate-500 mt-1">Manage user access, audit logs, and global security policies.</p>
        </div>
        <div className="flex space-x-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
           {[
             { id: 'users', label: 'Users', icon: UserPlus },
             { id: 'permissions', label: 'Matrix', icon: Shield },
             { id: 'audit', label: 'Audit Logs', icon: Activity },
             { id: 'security', label: 'Policies', icon: Lock }
           ].map(tab => (
             <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center space-x-2 ${activeTab === tab.id ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
                <tab.icon size={14} />
                <span>{tab.label}</span>
             </button>
           ))}
        </div>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden min-h-[600px]">
        {activeTab === 'users' && (
          <div className="p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-black text-slate-900">User Directory</h2>
              <button 
                onClick={() => setShowAddModal(true)}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center space-x-2 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
              >
                <Plus size={18} />
                <span>Add Member</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.map(user => (
                <div key={user.id} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-blue-200 transition-all group">
                   <div className="flex justify-between items-start mb-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 ${user.role === Role.ADMIN ? 'bg-blue-100 border-blue-200 text-blue-600' : 'bg-white border-slate-200 text-slate-400'}`}>
                         <Shield size={24} />
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${user.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                         {user.status}
                      </span>
                   </div>
                   <h3 className="text-lg font-black text-slate-900">{user.username}</h3>
                   <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4">{user.role}</p>
                   
                   <div className="space-y-3 mb-6">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Enabled Modules</p>
                      <div className="flex flex-wrap gap-1">
                         {user.enabledModules.map(mod => (
                           <span key={mod} className="bg-white px-2 py-1 rounded-md text-[10px] font-bold border border-slate-200 text-slate-600">{mod}</span>
                         ))}
                      </div>
                   </div>

                   <div className="pt-4 border-t border-slate-200 flex justify-between">
                      <button 
                        onClick={() => setSelectedUserForPerms(user)}
                        className="text-[10px] font-black text-blue-600 uppercase hover:underline"
                      >
                        Manage Rights
                      </button>
                      <button className="text-[10px] font-black text-slate-400 hover:text-red-600 uppercase">Suspended</button>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'permissions' && (
          <div className="p-8">
            <h2 className="text-xl font-black text-slate-900 mb-6">Permission Matrix (Global)</h2>
            <div className="overflow-x-auto rounded-3xl border border-slate-100">
               <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-100">
                     <tr>
                        <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Module / Permission</th>
                        <th className="px-4 py-4 text-center text-[10px] font-black uppercase text-slate-400">Read</th>
                        <th className="px-4 py-4 text-center text-[10px] font-black uppercase text-slate-400">Create</th>
                        <th className="px-4 py-4 text-center text-[10px] font-black uppercase text-slate-400">Update</th>
                        <th className="px-4 py-4 text-center text-[10px] font-black uppercase text-slate-400">Delete</th>
                        <th className="px-4 py-4 text-center text-[10px] font-black uppercase text-slate-400">Approve</th>
                        <th className="px-4 py-4 text-center text-[10px] font-black uppercase text-slate-400">Print</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm font-bold">
                     {ALL_MODULES.map(mod => (
                        <tr key={mod.id} className="hover:bg-slate-50/50 transition-colors">
                           <td className="px-6 py-4 text-slate-900">{mod.label}</td>
                           {['read', 'create', 'update', 'delete', 'approve', 'print'].map((perm) => (
                              <td key={perm} className="px-4 py-4 text-center">
                                 <input 
                                    type="checkbox" 
                                    className="w-4 h-4 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500" 
                                    defaultChecked={perm === 'read'}
                                 />
                              </td>
                           ))}
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
            <div className="mt-8 flex justify-end">
               <button className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-sm active:scale-95 transition-all shadow-xl shadow-slate-200">Save Global Matrix</button>
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="p-8">
            <h2 className="text-xl font-black text-slate-900 mb-6">Login History & Security Events</h2>
            <div className="space-y-4">
              {MOCK_AUDIT_LOGS.map(log => (
                <div key={log.id} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl ${log.status === 'Success' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                      <Fingerprint size={20} />
                    </div>
                    <div>
                       <p className="font-black text-slate-900">Login Attempt - {log.status}</p>
                       <p className="text-[10px] font-bold text-slate-400 flex items-center">
                          <Clock size={12} className="mr-1"/> {log.timestamp} 
                          <span className="mx-2">•</span>
                          <Globe size={12} className="mr-1"/> {log.ip}
                       </p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end">
                     <div className="flex items-center text-xs font-bold text-slate-500">
                        <Monitor size={14} className="mr-1" />
                        {log.device}
                     </div>
                     <button className="text-[10px] font-black text-blue-600 hover:underline mt-1">Details</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="p-8 max-w-2xl space-y-10">
            <section>
              <h3 className="text-lg font-black text-slate-900 mb-4">Password & Access Policies</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                   <div>
                      <p className="font-bold text-slate-900">Forced Password Rotation</p>
                      <p className="text-sm text-slate-500">Users must change password every 90 days.</p>
                   </div>
                   <button className="text-blue-600"><ToggleRight size={32}/></button>
                </div>
                <div className="flex items-center justify-between">
                   <div>
                      <p className="font-bold text-slate-900">Multi-Factor Authentication (2FA)</p>
                      <p className="text-sm text-slate-500">Mandatory TOTP for Admin & Purchase roles.</p>
                   </div>
                   <button className="text-slate-300"><ToggleLeft size={32}/></button>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-black text-slate-900 mb-4">Purchase Guardrails</h3>
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Admin Approval Threshold</label>
                <div className="relative">
                   <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><IndianRupee size={18}/></div>
                   <input 
                      type="number" 
                      className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border-none outline-none font-black text-xl text-slate-900" 
                      value={poThreshold}
                      onChange={(e) => setPoThreshold(Number(e.target.value))}
                   />
                </div>
                <p className="mt-4 text-xs font-bold text-slate-500 flex items-center">
                   <AlertCircle size={14} className="mr-1 text-blue-500"/>
                   POs exceeding this value require second-level verification.
                </p>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* User Provisioning Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
           <div className="bg-white rounded-[40px] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="p-8 bg-slate-900 text-white flex justify-between items-start">
                 <div>
                    <h3 className="text-2xl font-black">New Account</h3>
                    <p className="text-slate-400 text-sm font-medium">Provision system credentials</p>
                 </div>
                 <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X/></button>
              </div>
              <div className="p-8 space-y-6">
                 {error && <div className="p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100">{error}</div>}
                 <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block">Login Username</label>
                    <input 
                      type="text" 
                      className="w-full px-5 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none font-bold" 
                      placeholder="e.g. rahul_ops" 
                      value={newUser.username}
                      onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                    />
                 </div>
                 <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block">Primary Role Assignment</label>
                    <div className="grid grid-cols-1 gap-2">
                       {Object.values(Role).map(role => (
                          <button 
                            key={role}
                            onClick={() => setNewUser({...newUser, role})}
                            className={`p-4 rounded-2xl border-2 text-left transition-all ${newUser.role === role ? 'border-blue-500 bg-blue-50 font-black text-blue-700' : 'border-slate-50 bg-slate-50 text-slate-400 font-bold'}`}
                          >
                             {role}
                          </button>
                       ))}
                    </div>
                 </div>
                 <button 
                    onClick={addUser}
                    className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-sm shadow-xl shadow-blue-500/30 active:scale-95 transition-all"
                 >
                    Provision & Generate Token
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Granular User Rights Modal */}
      {selectedUserForPerms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
           <div className="bg-white rounded-[40px] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in slide-in-from-bottom-10 duration-500">
              <div className="p-10 bg-blue-600 text-white flex justify-between items-center shrink-0">
                 <div>
                    <h3 className="text-3xl font-black">{selectedUserForPerms.username}</h3>
                    <p className="text-blue-100 font-bold flex items-center uppercase tracking-widest text-[10px]">
                       <Key size={14} className="mr-2"/> Granular Permissions Matrix
                    </p>
                 </div>
                 <button onClick={() => setSelectedUserForPerms(null)} className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors"><X size={28}/></button>
              </div>
              <div className="p-10 overflow-y-auto flex-1">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {ALL_MODULES.map(mod => (
                      <div key={mod.id} className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                         <div className="flex justify-between items-center mb-6">
                            <h4 className="font-black text-slate-900">{mod.label}</h4>
                            <div className="flex items-center">
                               <span className="text-[10px] font-black text-slate-400 uppercase mr-3">Enabled</span>
                               <button 
                                 onClick={() => toggleModule(selectedUserForPerms.id, mod.id)}
                                 className={`${selectedUserForPerms.enabledModules.includes(mod.id) ? 'text-blue-600' : 'text-slate-300'}`}
                               >
                                  {selectedUserForPerms.enabledModules.includes(mod.id) ? <ToggleRight size={32}/> : <ToggleLeft size={32}/>}
                               </button>
                            </div>
                         </div>
                         {selectedUserForPerms.enabledModules.includes(mod.id) && (
                            <div className="grid grid-cols-3 gap-3">
                               {[
                                 { id: 'read', icon: Eye, label: 'Read' },
                                 { id: 'create', icon: Plus, label: 'Create' },
                                 { id: 'update', icon: Edit, label: 'Update' },
                                 { id: 'delete', icon: Trash2, label: 'Delete' },
                                 { id: 'approve', icon: Check, label: 'Approve' },
                                 { id: 'print', icon: Printer, label: 'Print' }
                               ].map(action => {
                                  const hasPerm = selectedUserForPerms.permissions?.[mod.id]?.[action.id as keyof PermissionSet];
                                  return (
                                     <button
                                        key={action.id}
                                        onClick={() => updatePermission(selectedUserForPerms.id, mod.id, action.id as keyof PermissionSet)}
                                        className={`p-3 rounded-2xl flex flex-col items-center justify-center space-y-2 border-2 transition-all ${
                                          hasPerm ? 'bg-white border-blue-500 text-blue-600 shadow-sm' : 'bg-slate-100/50 border-transparent text-slate-400'
                                        }`}
                                     >
                                        <action.icon size={16} />
                                        <span className="text-[10px] font-black uppercase tracking-tighter">{action.label}</span>
                                     </button>
                                  );
                               })}
                            </div>
                         )}
                      </div>
                    ))}
                 </div>
              </div>
              <div className="p-10 border-t border-slate-100 bg-slate-50 flex justify-end">
                 <button 
                  onClick={() => setSelectedUserForPerms(null)}
                  className="bg-slate-900 text-white px-10 py-4 rounded-[24px] font-black text-sm shadow-xl active:scale-95 transition-all"
                 >
                    Apply Rights Configuration
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default SettingsModule;

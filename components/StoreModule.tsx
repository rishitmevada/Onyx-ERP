
import React, { useState, useMemo } from 'react';
import { 
  Plus, Search, X, CheckCircle, ArrowDownToLine, ArrowRightLeft, 
  Building2, UserPlus, Calendar, Cpu, User, Wrench, Tag, 
  Warehouse, ChevronDown, Package, ClipboardList, AlertCircle,
  History, Info, Layers, CheckCircle2, TrendingDown, LayoutDashboard
} from 'lucide-react';

const formatInr = (val: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
}).format(val);

interface Supplier {
  id: string;
  name: string;
  gstin: string;
}

interface InwardRecord {
  id: string;
  invoiceNo: string;
  invoiceDate: string;
  supplier: string;
  itemName: string;
  totalQty: number;
  remainingQty: number;
  price: number;
  gstRate: number;
  transportation: number;
  totalAmount: number;
}

interface MovementRecord {
  id: string;
  date: string;
  itemName: string;
  qty: number;
  machineName: string;
  operator: string;
  jobworkType: string;
  referenceWo: string;
}

const StoreModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'received' | 'movement'>('received');
  const [showAddInwardModal, setShowAddInwardModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [isSupplierDropdownOpen, setIsSupplierDropdownOpen] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [machineFilter, setMachineFilter] = useState('All Machines');
  const [selectedInwardItem, setSelectedInwardItem] = useState<InwardRecord | null>(null);

  const [suppliers, setSuppliers] = useState<Supplier[]>([
    { id: '1', name: 'Bharat Steels Ltd', gstin: '24AAAAA0000A1Z5' },
    { id: '2', name: 'Reliance Fasteners', gstin: '27BBBBB1111B2Z6' }
  ]);

  const [inwardLedger, setInwardLedger] = useState<InwardRecord[]>([
    {
      id: 'inv1',
      invoiceNo: 'INV/2024/088',
      invoiceDate: '2024-05-20',
      supplier: 'Bharat Steels Ltd',
      itemName: 'MS Plate 12mm Grade 250',
      totalQty: 1200,
      remainingQty: 950,
      price: 55,
      gstRate: 18,
      transportation: 1500,
      totalAmount: 79380
    },
    {
      id: 'inv2',
      invoiceNo: 'INV/2024/092',
      invoiceDate: '2024-05-21',
      supplier: 'Reliance Fasteners',
      itemName: 'SS M12 Bolts (100mm)',
      totalQty: 5000,
      remainingQty: 5000,
      price: 12,
      gstRate: 18,
      transportation: 450,
      totalAmount: 71250
    }
  ]);

  const [movements, setMovements] = useState<MovementRecord[]>([
    { id: 'm1', date: '2024-05-21', itemName: 'MS Plate 12mm', qty: 250, machineName: 'Laser Cutting A1 (L-X40)', operator: 'In-house (Shift A)', referenceWo: 'WO-8821', jobworkType: 'Chassis Fabrication' }
  ]);

  const machineList = [
    { name: 'Laser Cutting A1', model: 'L-X40 High Power' },
    { name: 'Laser Cutting A2', model: 'L-X20 Economy' },
    { name: 'CNC Bending B1', model: 'C-100 Precision' },
    { name: 'CNC Bending B2', model: 'C-050 Compact' },
    { name: 'MIG Welding Unit', model: 'W-Robo 3000' }
  ];

  const jobworkTypes = [
    'Chassis Fabrication',
    'Precision Machining',
    'Sheet Metal Bending',
    'Surface Finishing',
    'Assembly Line Prep',
    'Structural Bracing'
  ];

  const workerProcessList = [
    'In-house (Shift A)',
    'In-house (Shift B)',
    'In-house (Night)',
    'External: Sharda Engineering',
    'External: Precision Works',
    'External: Metro Galvanizing'
  ];

  // Form States
  const [inwardForm, setInwardForm] = useState({
    invoiceNo: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    supplier: '',
    itemName: '',
    qty: 0,
    price: 0,
    gstRate: 18,
    transportation: 0
  });

  const [assignForm, setAssignForm] = useState({
    machine: '',
    jobwork: '',
    assignTo: '',
    qty: 0,
    referenceWo: ''
  });

  const [newSupplierForm, setNewSupplierForm] = useState({ name: '', gstin: '' });

  const handleAddInward = () => {
    if (!inwardForm.invoiceNo || !inwardForm.itemName || !inwardForm.supplier) return;
    const baseAmount = inwardForm.qty * inwardForm.price;
    const tax = baseAmount * (inwardForm.gstRate / 100);
    const total = baseAmount + tax + Number(inwardForm.transportation);

    const record: InwardRecord = {
      id: Date.now().toString(),
      invoiceNo: inwardForm.invoiceNo,
      invoiceDate: inwardForm.invoiceDate,
      supplier: inwardForm.supplier,
      itemName: inwardForm.itemName,
      totalQty: inwardForm.qty,
      remainingQty: inwardForm.qty,
      price: inwardForm.price,
      gstRate: inwardForm.gstRate,
      transportation: inwardForm.transportation,
      totalAmount: total
    };

    setInwardLedger([record, ...inwardLedger]);
    setShowAddInwardModal(false);
    setInwardForm({
      invoiceNo: '',
      invoiceDate: new Date().toISOString().split('T')[0],
      supplier: '',
      itemName: '',
      qty: 0,
      price: 0,
      gstRate: 18,
      transportation: 0
    });
  };

  const handleCommitAssignment = () => {
    if (!selectedInwardItem || assignForm.qty <= 0 || assignForm.qty > selectedInwardItem.remainingQty) return;
    
    // Create movement record
    const record: MovementRecord = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      itemName: selectedInwardItem.itemName,
      qty: assignForm.qty,
      machineName: assignForm.machine,
      operator: assignForm.assignTo,
      referenceWo: assignForm.referenceWo || 'STOCK-ISSUE',
      jobworkType: assignForm.jobwork
    };

    // Update inward ledger remaining quantity (The "Shift" logic)
    setInwardLedger(prev => prev.map(item => 
      item.id === selectedInwardItem.id 
        ? { ...item, remainingQty: item.remainingQty - assignForm.qty }
        : item
    ));

    setMovements([record, ...movements]);
    setShowAssignModal(false);
    setAssignForm({ machine: '', jobwork: '', assignTo: '', qty: 0, referenceWo: '' });
    setSelectedInwardItem(null);
  };

  const handleAddSupplier = () => {
    if (!newSupplierForm.name) return;
    const s: Supplier = { id: Date.now().toString(), ...newSupplierForm };
    setSuppliers([...suppliers, s]);
    setInwardForm({ ...inwardForm, supplier: s.name });
    setShowAddSupplierModal(false);
    setNewSupplierForm({ name: '', gstin: '' });
  };

  const filteredInward = inwardLedger.filter(item => 
    item.itemName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.supplier.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredMovements = movements.filter(m => 
    (machineFilter === 'All Machines' || m.machineName.includes(machineFilter)) &&
    m.itemName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 px-2">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3 tracking-tight uppercase">
            <Warehouse className="text-blue-600" size={32} />
            Stock & Inventory
          </h1>
          <p className="text-slate-500 font-bold text-sm tracking-wide mt-1 uppercase opacity-60">Real-time Material Receipt & Shop Floor Issuance</p>
        </div>
        <button 
          onClick={() => setShowAddInwardModal(true)}
          className="bg-slate-900 text-white px-8 py-4 rounded-[20px] font-black text-xs uppercase tracking-widest shadow-2xl hover:bg-slate-800 transition-all flex items-center gap-2"
        >
          <Plus size={18} /> Add Received Material
        </button>
      </div>

      <div className="flex bg-slate-100 p-1.5 rounded-[24px] w-fit border border-slate-200">
        <button 
          onClick={() => setActiveTab('received')}
          className={`px-8 py-3.5 rounded-[18px] text-[11px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${activeTab === 'received' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <ArrowDownToLine size={16} /> Received Material
        </button>
        <button 
          onClick={() => setActiveTab('movement')}
          className={`px-8 py-3.5 rounded-[18px] text-[11px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${activeTab === 'movement' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <ArrowRightLeft size={16} /> Material Movement
        </button>
      </div>

      <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden min-h-[500px] flex flex-col">
        {/* Search & Filter Header */}
        <div className="p-8 border-b border-slate-50 flex flex-col lg:flex-row justify-between items-center gap-6">
           <div className="relative w-full max-w-lg">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="text" 
                placeholder="Search materials, suppliers or invoices..." 
                className="w-full pl-14 pr-6 py-4 bg-slate-50 rounded-[20px] border-none font-black text-sm text-slate-900 outline-none placeholder:text-slate-300"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
           </div>
           
           {activeTab === 'movement' && (
              <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-[20px] border border-slate-100">
                 <span className="text-[10px] font-black uppercase text-slate-400 px-4 tracking-widest">Filter By Machine</span>
                 <select 
                   className="bg-white px-6 py-3 rounded-[16px] border border-slate-200 font-black text-xs text-slate-700 outline-none shadow-sm"
                   value={machineFilter}
                   onChange={(e) => setMachineFilter(e.target.value)}
                 >
                   <option>All Machines</option>
                   {machineList.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}
                 </select>
              </div>
           )}
        </div>

        <div className="flex-1 overflow-x-auto">
          {activeTab === 'received' ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Inward Receipt</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Supplier</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Material Item</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Current Stock Status</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Aggregate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium">
                {filteredInward.map(item => {
                  const stockPercent = (item.remainingQty / item.totalQty) * 100;
                  return (
                    <tr 
                      key={item.id} 
                      className={`transition-all group cursor-pointer ${item.remainingQty === 0 ? 'bg-slate-50 opacity-60' : 'hover:bg-slate-50'}`}
                      onClick={() => { 
                        if (item.remainingQty > 0) {
                          setSelectedInwardItem(item); 
                          setShowAssignModal(true); 
                        }
                      }}
                    >
                      <td className="px-8 py-6">
                        <p className="font-black text-slate-900 uppercase tracking-tight">{item.invoiceNo}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mt-1">
                          <Calendar size={10} className="text-blue-500" /> {item.invoiceDate}
                        </p>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                           <div className="w-9 h-9 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-blue-600 transition-colors">
                              <Building2 size={16} />
                           </div>
                           <p className="font-black text-slate-700 text-sm uppercase tracking-tight">{item.supplier}</p>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <p className="font-bold text-slate-600 text-sm uppercase">{item.itemName}</p>
                        <p className="text-[9px] font-black text-slate-300 uppercase mt-1 tracking-widest">GST @ {item.gstRate}%</p>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col gap-2">
                          <div className="flex justify-between items-end">
                            <span className={`text-base font-black ${item.remainingQty === 0 ? 'text-slate-400' : 'text-blue-600'}`}>{item.remainingQty} <span className="text-[10px] font-bold text-slate-400">/ {item.totalQty} Units</span></span>
                            <span className={`px-2 py-0.5 rounded-[6px] text-[8px] font-black uppercase tracking-widest ${item.remainingQty === 0 ? 'bg-red-50 text-red-500' : item.remainingQty < item.totalQty * 0.2 ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                               {item.remainingQty === 0 ? 'Fully Issued' : item.remainingQty < item.totalQty * 0.2 ? 'Low Stock' : 'In Stock'}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                             <div 
                               className={`h-full transition-all duration-500 ${item.remainingQty === 0 ? 'bg-slate-300' : item.remainingQty < item.totalQty * 0.2 ? 'bg-amber-400' : 'bg-blue-500'}`} 
                               style={{ width: `${stockPercent}%` }}
                             ></div>
                          </div>
                          {item.remainingQty > 0 && (
                            <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Assign to Shopfloor</span>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right font-black text-slate-900 text-base">{formatInr(item.totalAmount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Date & Reference</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Assigned Machine</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Jobwork Detail</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Qty Issued</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Issued To / Process</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredMovements.map(m => (
                  <tr key={m.id} className="hover:bg-slate-50/50 transition-all">
                    <td className="px-8 py-6">
                      <p className="font-black text-slate-900 uppercase tracking-tight">{m.referenceWo}</p>
                      <p className="text-[10px] font-bold text-slate-400 mt-1">{m.date}</p>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-blue-600 border border-slate-100">
                             <Cpu size={18} />
                          </div>
                          <p className="font-black text-slate-700 text-sm uppercase tracking-tight">{m.machineName}</p>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <p className="font-bold text-slate-600 text-sm uppercase">{m.itemName}</p>
                       <p className="text-[9px] font-black text-blue-500 uppercase mt-1 tracking-widest italic">{m.jobworkType}</p>
                    </td>
                    <td className="px-8 py-6 text-center">
                       <p className="font-black text-slate-900 text-lg">{m.qty}</p>
                       <span className="text-[10px] font-black text-slate-300 uppercase">Units Issued</span>
                    </td>
                    <td className="px-8 py-6 font-black text-slate-600 text-sm uppercase tracking-tight flex items-center gap-2 pt-10">
                      <User size={14} className="text-blue-400" /> {m.operator}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          
          {(activeTab === 'received' ? filteredInward : filteredMovements).length === 0 && (
            <div className="py-24 text-center">
               <div className="max-w-xs mx-auto space-y-4 opacity-30">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto border-2 border-dashed border-slate-200">
                    <Package size={40} />
                  </div>
                  <h4 className="text-xl font-black text-slate-900 uppercase tracking-widest">No Active Records</h4>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">Adjust filters or register new material receipts to populate the inventory ledger.</p>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Assign Material Modal (Shift to Floor) */}
      {showAssignModal && selectedInwardItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white rounded-[48px] w-full max-w-2xl overflow-hidden flex flex-col shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
              <div className="p-10 bg-slate-900 text-white flex justify-between items-center shrink-0">
                 <div className="flex items-center space-x-5">
                    <div className="w-16 h-16 bg-blue-600 rounded-[24px] flex items-center justify-center shadow-2xl"><ArrowRightLeft size={32} /></div>
                    <div>
                       <h2 className="text-2xl font-black tracking-tight uppercase tracking-tighter">Inventory Allocation</h2>
                       <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest mt-1">Sifting: {selectedInwardItem.itemName}</p>
                    </div>
                 </div>
                 <button onClick={() => setShowAssignModal(false)} className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors"><X size={28} /></button>
              </div>

              <div className="p-10 space-y-8 bg-slate-50/30 overflow-y-auto max-h-[70vh]">
                 <div className="bg-blue-50 p-6 rounded-[32px] border border-blue-100 flex items-center justify-between">
                    <div>
                       <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Available to Issue</p>
                       <p className="text-2xl font-black text-blue-900 tracking-tighter">{selectedInwardItem.remainingQty} <span className="text-sm">Units</span></p>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Batch Ref</p>
                       <p className="text-sm font-black text-blue-700 uppercase tracking-tight">{selectedInwardItem.invoiceNo}</p>
                    </div>
                 </div>

                 <div className="space-y-6">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block flex items-center gap-2"><Cpu size={12} className="text-blue-500" /> Target Machine & Model</label>
                       <div className="relative">
                          <select 
                            className="w-full px-6 py-5 bg-white rounded-[24px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm focus:ring-4 focus:ring-blue-100 appearance-none transition-all"
                            value={assignForm.machine}
                            onChange={e => setAssignForm({...assignForm, machine: e.target.value})}
                          >
                             <option value="">Select Production Station...</option>
                             {machineList.map(m => <option key={m.name} value={`${m.name} (${m.model})`}>{m.name} — {m.model}</option>)}
                          </select>
                          <ChevronDown size={20} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                       </div>
                    </div>

                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block flex items-center gap-2"><ClipboardList size={12} className="text-blue-500" /> Process Category / Jobwork Type</label>
                       <div className="relative">
                          <select 
                            className="w-full px-6 py-5 bg-white rounded-[24px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm focus:ring-4 focus:ring-blue-100 appearance-none transition-all"
                            value={assignForm.jobwork}
                            onChange={e => setAssignForm({...assignForm, jobwork: e.target.value})}
                          >
                             <option value="">Select Activity...</option>
                             {jobworkTypes.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                          <ChevronDown size={20} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                       </div>
                    </div>

                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block flex items-center gap-2"><User size={12} className="text-blue-500" /> Authorized Operator / In-house Station</label>
                       <div className="relative">
                          <select 
                            className="w-full px-6 py-5 bg-white rounded-[24px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm focus:ring-4 focus:ring-blue-100 appearance-none transition-all"
                            value={assignForm.assignTo}
                            onChange={e => setAssignForm({...assignForm, assignTo: e.target.value})}
                          >
                             <option value="">Select Routing Destination...</option>
                             {workerProcessList.map(w => <option key={w} value={w}>{w}</option>)}
                          </select>
                          <ChevronDown size={20} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block">Quantity to Shift</label>
                          <div className="relative">
                             <input 
                               type="number" 
                               max={selectedInwardItem.remainingQty}
                               className={`w-full px-6 py-5 bg-white rounded-[24px] border font-black text-slate-900 outline-none transition-all ${assignForm.qty > selectedInwardItem.remainingQty ? 'border-red-500 ring-4 ring-red-50' : 'border-slate-200 focus:ring-4 focus:ring-blue-100'}`} 
                               placeholder={`Max ${selectedInwardItem.remainingQty}...`}
                               value={assignForm.qty || ''}
                               onChange={e => setAssignForm({...assignForm, qty: Number(e.target.value)})}
                             />
                             {assignForm.qty > selectedInwardItem.remainingQty && (
                                <AlertCircle size={18} className="absolute right-6 top-1/2 -translate-y-1/2 text-red-500" />
                             )}
                          </div>
                       </div>
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block">Ref Work Order # (Optional)</label>
                          <input 
                            className="w-full px-6 py-5 bg-white rounded-[24px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm focus:ring-4 focus:ring-blue-100 transition-all" 
                            placeholder="e.g. WO-8821" 
                            value={assignForm.referenceWo}
                            onChange={e => setAssignForm({...assignForm, referenceWo: e.target.value})}
                          />
                       </div>
                    </div>
                 </div>
              </div>

              <div className="p-10 bg-white border-t border-slate-100 flex justify-end gap-4 shrink-0 px-12">
                 <button onClick={() => setShowAssignModal(false)} className="px-10 py-5 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-red-500 transition-colors">Discard Draft</button>
                 <button 
                   disabled={!assignForm.machine || !assignForm.jobwork || assignForm.qty <= 0 || assignForm.qty > selectedInwardItem.remainingQty}
                   onClick={handleCommitAssignment}
                   className="bg-blue-600 disabled:opacity-30 disabled:pointer-events-none text-white px-16 py-5 rounded-[24px] font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-500/20 active:scale-95 transition-all flex items-center gap-3"
                 >
                   Confirm Stock Shift <CheckCircle2 size={20} />
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Add Material Receipt Modal */}
      {showAddInwardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-white/20 animate-in slide-in-from-bottom-8 duration-500">
            <div className="p-10 bg-slate-900 text-white flex justify-between items-center shrink-0">
               <div className="flex items-center space-x-5">
                 <div className="w-16 h-16 bg-blue-600 rounded-[24px] flex items-center justify-center shadow-2xl"><ArrowDownToLine size={32} /></div>
                 <div>
                    <h2 className="text-3xl font-black tracking-tight uppercase tracking-tighter">Goods Received Entry</h2>
                    <p className="text-blue-400 text-[11px] font-black uppercase tracking-widest mt-1">Inward Procurement Log (GRN)</p>
                 </div>
               </div>
               <button onClick={() => setShowAddInwardModal(false)} className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors"><X size={28} /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-12 space-y-10 bg-slate-50/50">
               <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block tracking-widest">Supplier Invoice Number</label>
                    <input 
                      className="w-full px-6 py-5 bg-white rounded-[24px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm focus:ring-4 focus:ring-blue-100 transition-all" 
                      placeholder="INV/2024/..." 
                      value={inwardForm.invoiceNo}
                      onChange={e => setInwardForm({...inwardForm, invoiceNo: e.target.value})}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block tracking-widest">Date of Receipt</label>
                    <input 
                      type="date"
                      className="w-full px-6 py-5 bg-white rounded-[24px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm focus:ring-4 focus:ring-blue-100 transition-all" 
                      value={inwardForm.invoiceDate}
                      onChange={e => setInwardForm({...inwardForm, invoiceDate: e.target.value})}
                    />
                  </div>
                  
                  <div className="col-span-2 space-y-3 relative">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block tracking-widest">Authorized Supplier Entity</label>
                    <div className="relative">
                      <input 
                        className="w-full px-6 py-5 bg-white rounded-[24px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm focus:ring-4 focus:ring-blue-100 transition-all pr-12" 
                        placeholder="Search or Select Vendor..." 
                        value={inwardForm.supplier}
                        onFocus={() => setIsSupplierDropdownOpen(true)}
                        onChange={e => setInwardForm({...inwardForm, supplier: e.target.value})}
                      />
                      <ChevronDown size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300" />
                      
                      {isSupplierDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-3 bg-white rounded-[28px] shadow-2xl border border-slate-100 p-2 z-[60] max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2">
                           <button 
                             onClick={() => { setShowAddSupplierModal(true); setIsSupplierDropdownOpen(false); }}
                             className="w-full text-left p-4 rounded-[18px] bg-blue-50 text-blue-600 font-black text-xs uppercase flex items-center gap-3 hover:bg-blue-100 transition-colors mb-2 sticky top-0"
                           >
                              <UserPlus size={16} /> Register New Supplier Entity
                           </button>
                           {suppliers.filter(s => s.name.toLowerCase().includes(inwardForm.supplier.toLowerCase())).map(s => (
                             <button 
                               key={s.id}
                               onClick={() => { setInwardForm({...inwardForm, supplier: s.name}); setIsSupplierDropdownOpen(false); }}
                               className="w-full text-left p-4 rounded-[18px] hover:bg-slate-50 font-black text-sm uppercase transition-colors text-slate-700"
                             >
                                {s.name} <span className="text-[9px] text-slate-300 ml-2 tracking-tighter">{s.gstin}</span>
                             </button>
                           ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-span-2 space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block tracking-widest">Material Description / Specification</label>
                    <input 
                      className="w-full px-6 py-5 bg-white rounded-[24px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm focus:ring-4 focus:ring-blue-100 transition-all" 
                      placeholder="e.g. MS Plate 12mm Grade 250, M12 Bolts..." 
                      value={inwardForm.itemName}
                      onChange={e => setInwardForm({...inwardForm, itemName: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-4 col-span-2 gap-6 items-end">
                     <div className="col-span-1 space-y-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1 block tracking-tighter">Inward Qty</label>
                        <input type="number" className="w-full px-5 py-4 bg-white rounded-[16px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm" value={inwardForm.qty || ''} onChange={e => setInwardForm({...inwardForm, qty: Number(e.target.value)})} />
                     </div>
                     <div className="col-span-1 space-y-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1 block tracking-tighter">Unit Rate (Base)</label>
                        <input type="number" className="w-full px-5 py-4 bg-white rounded-[16px] border border-slate-200 font-black text-blue-600 outline-none shadow-sm" value={inwardForm.price || ''} onChange={e => setInwardForm({...inwardForm, price: Number(e.target.value)})} />
                     </div>
                     <div className="col-span-1 space-y-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1 block tracking-tighter">Tax Rate (%)</label>
                        <select className="w-full px-5 py-4 bg-white rounded-[16px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm appearance-none" value={inwardForm.gstRate} onChange={e => setInwardForm({...inwardForm, gstRate: Number(e.target.value)})}>
                           {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}% GST</option>)}
                        </select>
                     </div>
                     <div className="col-span-1 space-y-2">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1 block tracking-tighter">Transport Charge</label>
                        <input type="number" className="w-full px-5 py-4 bg-white rounded-[16px] border border-slate-200 font-black text-slate-900 outline-none shadow-sm" value={inwardForm.transportation || ''} onChange={e => setInwardForm({...inwardForm, transportation: Number(e.target.value)})} />
                     </div>
                  </div>
               </div>

               <div className="bg-slate-900 p-10 rounded-[40px] text-white flex justify-between items-center shadow-2xl mt-12">
                  <div>
                    <p className="text-[11px] font-black text-blue-400 uppercase tracking-[0.3em] mb-2">Total Calculated Inward Value</p>
                    <h3 className="text-4xl font-black tracking-tighter">
                      {formatInr((inwardForm.qty * inwardForm.price) * (1 + inwardForm.gstRate / 100) + Number(inwardForm.transportation))}
                    </h3>
                  </div>
                  <button 
                    onClick={handleAddInward}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-5 rounded-[24px] font-black uppercase text-xs tracking-widest shadow-xl active:scale-95 transition-all flex items-center gap-3"
                  >
                    Commit Receipt <CheckCircle size={20} />
                  </button>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Supplier Mini Modal */}
      {showAddSupplierModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white rounded-[40px] w-full max-w-lg overflow-hidden shadow-2xl border border-white/20">
              <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
                 <h3 className="text-xl font-black uppercase tracking-tight">Register Supplier</h3>
                 <button onClick={() => setShowAddSupplierModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
              </div>
              <div className="p-10 space-y-6">
                 <div className="space-y-3">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block tracking-widest">Legal Entity Name</label>
                   <input className="w-full px-6 py-4 bg-slate-50 rounded-[20px] border border-slate-200 font-black outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={newSupplierForm.name} onChange={e => setNewSupplierForm({...newSupplierForm, name: e.target.value})} />
                 </div>
                 <div className="space-y-3">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block tracking-widest">GSTIN Identification</label>
                   <input className="w-full px-6 py-4 bg-slate-50 rounded-[20px] border border-slate-200 font-black uppercase outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={newSupplierForm.gstin} onChange={e => setNewSupplierForm({...newSupplierForm, gstin: e.target.value})} placeholder="24XXXXX..." />
                 </div>
                 <button onClick={handleAddSupplier} className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black uppercase tracking-widest text-xs shadow-xl mt-4 active:scale-95 transition-all">Onboard Supplier</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default StoreModule;

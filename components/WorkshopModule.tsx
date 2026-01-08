
import React, { useState, useMemo, useRef } from 'react';
import { 
  Cpu, Plus, Layers, Search, ChevronRight, X, Wrench, Settings, 
  Box, ClipboardList, CheckCircle2, IndianRupee, Image as ImageIcon,
  Activity, Gauge, Cog, User, Calendar, AlertCircle, LayoutGrid,
  TrendingUp, ArrowLeft, MoreHorizontal, Package, Tag, FileText,
  Upload, Terminal, HardDrive, Info, Copy, Trash2, Edit3, Download
} from 'lucide-react';
import { User as UserType, Role } from '../types';

interface MachinePart {
  id: string;
  name: string;
  sku: string;
  qty: number;
  uom: string;
  unitPrice: number;
  requiredProcesses: string[];
}

interface MachineCatalogItem {
  id: string;
  name: string;
  modelNo: string;
  capacity: string;
  image: string;
  parts: MachinePart[];
  manufacturingNotes?: string;
  technicalDatasheet?: string;
}

interface ProductionProcess {
  id: string;
  name: string;
  isCompleted: boolean;
  completedAt?: string;
  operator?: string;
}

interface ProductionJob {
  id: string;
  jobId: string;
  machineModel: string;
  customer: string;
  startDate: string;
  deadline: string;
  processes: ProductionProcess[];
}

// Fix for line 533: Define calculateProgress helper
const calculateProgress = (processes: ProductionProcess[]) => {
  if (processes.length === 0) return 0;
  const completed = processes.filter(p => p.isCompleted).length;
  return Math.round((completed / processes.length) * 100);
};

const WorkshopModule: React.FC<{ currentUser: UserType }> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'machines' | 'process'>('machines');
  const [selectedMachine, setSelectedMachine] = useState<MachineCatalogItem | null>(null);
  const [showAddMachineModal, setShowAddMachineModal] = useState(false);
  const [showAddJobModal, setShowAddJobModal] = useState(false);
  const [showAddPartModal, setShowAddPartModal] = useState(false);
  const [editingMachineId, setEditingMachineId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = currentUser.role === Role.ADMIN;

  const [newMachineForm, setNewMachineForm] = useState({
    name: '',
    modelNo: '',
    capacity: '',
    image: '',
    manufacturingNotes: '',
    technicalDatasheet: ''
  });

  const [newPartForm, setNewPartForm] = useState<Omit<MachinePart, 'id'>>({
    name: '',
    sku: '',
    qty: 1,
    uom: 'Nos',
    unitPrice: 0,
    requiredProcesses: []
  });
  const [processInput, setProcessInput] = useState('');

  const [machineCatalog, setMachineCatalog] = useState<MachineCatalogItem[]>([
    {
      id: 'm1',
      name: 'ONYX X-Gen Fiber Laser',
      modelNo: 'FIBER-X40-2024',
      capacity: '4000 Watts',
      image: 'https://images.unsplash.com/photo-1565106430482-8f6e74349ca1?auto=format&fit=crop&q=80&w=400',
      manufacturingNotes: 'Main frame must be normalized before precision machining. Laser source integration requires class 1000 cleanroom environment.',
      technicalDatasheet: 'Voltage: 415V 3-Phase\nGas Pressure: 2.0 MPa (O2/N2)\nTable Size: 3000x1500mm\nAccuracy: ±0.03mm',
      parts: [
        { id: 'p1', name: 'Laser Source (IPG)', sku: 'SRC-4000-IPG', qty: 1, uom: 'Unit', unitPrice: 2450000, requiredProcesses: ['Inspection', 'Installation'] },
        { id: 'p2', name: 'Cutting Head (Raytools)', sku: 'HD-RAY-X', qty: 1, uom: 'Unit', unitPrice: 85000, requiredProcesses: ['Alignment', 'Calibration'] },
        { id: 'p3', name: 'Servo Motor 1.5kW', sku: 'SRV-YAS-1.5', qty: 4, uom: 'Nos', unitPrice: 18000, requiredProcesses: ['Mounting', 'Wiring'] }
      ]
    },
    {
      id: 'm2',
      name: 'ONYX Prime Bending Press',
      modelNo: 'BND-P100-3M',
      capacity: '100 Tons / 3 Meter',
      image: 'https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?auto=format&fit=crop&q=80&w=400',
      manufacturingNotes: 'Cylinder alignment is critical. Check parallelism of top beam within 0.05mm across 3 meters.',
      technicalDatasheet: 'Hydraulic Oil: ISO VG 46\nMotor: 7.5kW\nStroke: 200mm\nThroat Depth: 400mm',
      parts: [
        { id: 'p4', name: 'Hydraulic Cylinder', sku: 'HYD-CYL-100', qty: 2, uom: 'Nos', unitPrice: 42000, requiredProcesses: ['Pressure Test', 'Fitting'] },
        { id: 'p5', name: 'Backgauge System', sku: 'BKG-CNC-3', qty: 1, uom: 'Set', unitPrice: 115000, requiredProcesses: ['Assembly', 'CNC Sync'] }
      ]
    }
  ]);

  const [productionJobs, setProductionJobs] = useState<ProductionJob[]>([
    {
      id: 'j1',
      jobId: 'JOB/2024/771',
      machineModel: 'FIBER-X40-2024',
      customer: 'Reliance Engineering',
      startDate: '2024-05-15',
      deadline: '2024-06-10',
      processes: [
        { id: 'pr1', name: 'Frame Fabrication', isCompleted: true, completedAt: '2024-05-20', operator: 'Rajesh S.' },
        { id: 'pr2', name: 'Electrical Wiring', isCompleted: true, completedAt: '2024-05-25', operator: 'Amit K.' },
        { id: 'pr3', name: 'Component Integration', isCompleted: false },
        { id: 'pr4', name: 'Software Tuning', isCompleted: false },
        { id: 'pr5', name: 'Final QC', isCompleted: false }
      ]
    }
  ]);

  const handleToggleProcess = (jobId: string, processId: string) => {
    setProductionJobs(prev => prev.map(job => {
      if (job.id === jobId) {
        return {
          ...job,
          processes: job.processes.map(p => 
            p.id === processId ? { ...p, isCompleted: !p.isCompleted, completedAt: !p.isCompleted ? new Date().toISOString() : undefined } : p
          )
        };
      }
      return job;
    }));
  };

  const handleImageBrowse = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewMachineForm(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const openAddMachine = () => {
    setEditingMachineId(null);
    setNewMachineForm({ name: '', modelNo: '', capacity: '', image: '', manufacturingNotes: '', technicalDatasheet: '' });
    setShowAddMachineModal(true);
  };

  const handleEditMachine = (e: React.MouseEvent | null, machine: MachineCatalogItem) => {
    e?.stopPropagation();
    setEditingMachineId(machine.id);
    setNewMachineForm({
      name: machine.name,
      modelNo: machine.modelNo,
      capacity: machine.capacity,
      image: machine.image,
      manufacturingNotes: machine.manufacturingNotes || '',
      technicalDatasheet: machine.technicalDatasheet || ''
    });
    setShowAddMachineModal(true);
  };

  const handleAddMachineSubmit = () => {
    if (!newMachineForm.name || !newMachineForm.modelNo) return;
    
    if (editingMachineId) {
      const updatedCatalog = machineCatalog.map(m => {
        if (m.id === editingMachineId) {
          return { ...m, ...newMachineForm };
        }
        return m;
      });
      setMachineCatalog(updatedCatalog);
      
      if (selectedMachine?.id === editingMachineId) {
        setSelectedMachine({ ...selectedMachine, ...newMachineForm });
      }
    } else {
      const machine: MachineCatalogItem = {
        id: `m${Date.now()}`,
        ...newMachineForm,
        parts: []
      };
      setMachineCatalog([...machineCatalog, machine]);
    }
    
    setShowAddMachineModal(false);
    setEditingMachineId(null);
    setNewMachineForm({ name: '', modelNo: '', capacity: '', image: '', manufacturingNotes: '', technicalDatasheet: '' });
  };

  const handleCopyMachine = (e: React.MouseEvent, machine: MachineCatalogItem) => {
    e.stopPropagation();
    const duplicate: MachineCatalogItem = {
      ...machine,
      id: `m${Date.now()}`,
      name: `${machine.name} (Copy)`,
      modelNo: `${machine.modelNo}-C`
    };
    setMachineCatalog([...machineCatalog, duplicate]);
  };

  const handleDeleteMachine = (e: React.MouseEvent, machineId: string) => {
    e.stopPropagation();
    if (window.confirm('Confirm permanent removal of asset configuration?')) {
      const updatedCatalog = machineCatalog.filter(m => m.id !== machineId);
      setMachineCatalog(updatedCatalog);
      if (selectedMachine?.id === machineId) {
        setSelectedMachine(null);
      }
    }
  };

  const handleAddPart = () => {
    if (!selectedMachine || !newPartForm.name || !newPartForm.sku) return;
    
    const part: MachinePart = {
      id: `p${Date.now()}`,
      ...newPartForm
    };

    const updatedCatalog = machineCatalog.map(m => {
      if (m.id === selectedMachine.id) {
        return { ...m, parts: [...m.parts, part] };
      }
      return m;
    });

    setMachineCatalog(updatedCatalog);
    setSelectedMachine({ ...selectedMachine, parts: [...selectedMachine.parts, part] });
    setShowAddPartModal(false);
    setNewPartForm({ name: '', sku: '', qty: 1, uom: 'Nos', unitPrice: 0, requiredProcesses: [] });
    setProcessInput('');
  };

  const addProcess = () => {
    if (processInput.trim()) {
      setNewPartForm({
        ...newPartForm,
        requiredProcesses: [...newPartForm.requiredProcesses, processInput.trim()]
      });
      setProcessInput('');
    }
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(val);

  if (selectedMachine) {
    return (
      <div className="space-y-8 animate-in fade-in duration-700 pb-20">
        <button 
          onClick={() => setSelectedMachine(null)}
          className="flex items-center gap-3 text-slate-500 hover:text-slate-900 font-black uppercase text-[10px] tracking-[0.2em] transition-all bg-white/60 backdrop-blur-xl px-7 py-4 rounded-[24px] border border-white shadow-sm"
        >
          <ArrowLeft size={16} strokeWidth={3} /> Return to Registry
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            {/* Header Glass Section */}
            <div className="bg-white/40 backdrop-blur-2xl p-12 rounded-[56px] border border-white shadow-xl flex flex-col md:flex-row gap-12">
              <div className="w-full md:w-72 h-72 bg-white rounded-[44px] overflow-hidden shrink-0 shadow-2xl border-4 border-white">
                <img src={selectedMachine.image} alt={selectedMachine.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-4">
                   <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Master Technical Draft</span>
                </div>
                <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-8 leading-[0.9]">{selectedMachine.name}</h1>
                <div className="flex flex-wrap gap-4">
                  <div className="bg-white px-8 py-4 rounded-3xl border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Model Index</p>
                    <p className="font-black text-slate-900 text-lg uppercase">{selectedMachine.modelNo}</p>
                  </div>
                  <div className="bg-blue-600 text-white px-8 py-4 rounded-3xl shadow-xl shadow-blue-100 border border-blue-400">
                    <p className="text-[10px] font-black text-blue-100 uppercase mb-1 tracking-widest">Capacity</p>
                    <p className="font-black text-white text-lg uppercase">{selectedMachine.capacity}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-white/60 backdrop-blur-xl p-10 rounded-[48px] border border-white shadow-sm">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-4 mb-8">
                    <div className="p-3 bg-slate-50 rounded-2xl text-slate-900 border border-slate-100"><Terminal size={16} /></div> Production Protocol
                  </h3>
                  <p className="text-sm font-bold text-slate-600 leading-loose whitespace-pre-wrap">
                    {selectedMachine.manufacturingNotes || 'Protocol pending...'}
                  </p>
               </div>
               <div className="bg-slate-900 text-white p-10 rounded-[48px] border border-slate-800 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[80px]"></div>
                  <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-blue-400 flex items-center gap-4 mb-8">
                    <div className="p-3 bg-blue-500/20 rounded-2xl text-blue-400"><FileText size={16} /></div> Technical Spec
                  </h3>
                  <p className="text-xs font-bold text-slate-400 font-mono leading-loose whitespace-pre-wrap opacity-80 italic">
                    {selectedMachine.technicalDatasheet || 'Specs uninitialized.'}
                  </p>
               </div>
            </div>

            {/* BOM Table Section */}
            <div className="bg-white/50 backdrop-blur-2xl rounded-[56px] border border-white shadow-lg overflow-hidden">
              <div className="p-12 border-b border-white flex justify-between items-center bg-white/60">
                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-5">
                  <div className="p-3 bg-slate-900 rounded-3xl text-white shadow-2xl"><Layers size={22} strokeWidth={2.5} /></div>
                  BOM Registry
                </h3>
                <button 
                  onClick={() => setShowAddPartModal(true)}
                  className="flex items-center gap-3 bg-blue-600 text-white px-8 py-5 rounded-[28px] font-black uppercase text-[11px] tracking-widest shadow-2xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
                >
                  <Plus size={20} /> Add Component
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50 text-slate-400 border-b border-slate-100">
                      <th className="px-12 py-7 text-[10px] font-black uppercase tracking-widest">Component Desc.</th>
                      <th className="px-12 py-7 text-[10px] font-black uppercase tracking-widest">Spec/Qty</th>
                      <th className="px-12 py-7 text-[10px] font-black uppercase tracking-widest">Process Flow</th>
                      {isAdmin && <th className="px-12 py-7 text-[10px] font-black uppercase tracking-widest text-right">Value</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white">
                    {selectedMachine.parts.map(part => (
                      <tr key={part.id} className="hover:bg-white/70 transition-all">
                        <td className="px-12 py-8">
                          <p className="font-black text-slate-900 uppercase tracking-tight text-sm">{part.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-tighter">SKU: {part.sku}</p>
                        </td>
                        <td className="px-12 py-8 font-black text-slate-700">
                          {part.qty} <span className="text-[10px] text-slate-400 font-black">{part.uom}</span>
                        </td>
                        <td className="px-12 py-8">
                          <div className="flex flex-wrap gap-2">
                            {part.requiredProcesses.map(proc => (
                              <span key={proc} className="px-3 py-1.5 bg-white text-slate-700 rounded-xl text-[9px] font-black uppercase border border-slate-200 shadow-sm">
                                {proc}
                              </span>
                            ))}
                          </div>
                        </td>
                        {isAdmin && <td className="px-12 py-8 text-right font-black text-slate-900 text-sm tracking-tight">{formatCurrency(part.unitPrice)}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white/60 backdrop-blur-xl p-10 rounded-[56px] border border-white shadow-xl">
               <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10 flex items-center gap-4 px-2">
                 <div className="p-2.5 bg-slate-50 rounded-2xl text-slate-400 border border-slate-100"><Settings size={14} /></div> Asset Management
               </h4>
               <div className="space-y-4">
                  {isAdmin && (
                    <button 
                      onClick={() => handleEditMachine(null, selectedMachine)}
                      className="w-full py-6 bg-slate-900 text-white rounded-[32px] font-black text-[11px] uppercase tracking-[0.2em] transition-all hover:bg-blue-600 shadow-2xl shadow-slate-200 flex items-center justify-center gap-4"
                    >
                      <Edit3 size={18} /> Edit Product Details
                    </button>
                  )}
                  <button className="w-full py-6 bg-white text-slate-700 rounded-[32px] font-black text-[11px] uppercase tracking-[0.2em] transition-all border border-slate-100 shadow-sm hover:bg-slate-50 flex items-center justify-center gap-4">
                    <Download size={18} strokeWidth={2.5} /> Export XML Registry
                  </button>
                  {isAdmin && (
                    <button 
                      onClick={(e) => handleDeleteMachine(e, selectedMachine.id)}
                      className="w-full py-6 bg-red-50 text-red-600 rounded-[32px] font-black text-[11px] uppercase tracking-[0.2em] transition-all border border-red-100 hover:bg-red-600 hover:text-white flex items-center justify-center gap-4"
                    >
                      <Trash2 size={18} /> Discard Asset
                    </button>
                  )}
               </div>
            </div>

            <div className="bg-white/40 backdrop-blur-3xl p-10 rounded-[56px] border border-white shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 blur-[80px]"></div>
               <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-12 px-2">Valuation Audit</h4>
               <div className="space-y-10">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-3 tracking-widest">Aggregate BOM Value</p>
                    <p className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
                      {formatCurrency(selectedMachine.parts.reduce((sum, p) => sum + (p.unitPrice * p.qty), 0))}
                    </p>
                  </div>
                  <div className="pt-10 border-t border-slate-100 flex items-center justify-between">
                     <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Registry Size</p>
                        <p className="text-xl font-black text-slate-900">{selectedMachine.parts.length} <span className="text-[10px] text-blue-500 font-black">Lines</span></p>
                     </div>
                     <span className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-2xl text-[9px] font-black uppercase tracking-widest border border-emerald-100 shadow-sm">Integrity Pass</span>
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Modal Design - Pure Frosted Light */}
        {showAddPartModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-3xl animate-in fade-in">
            <div className="bg-white/90 backdrop-blur-2xl rounded-[64px] w-full max-w-xl overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] animate-in zoom-in-95 border border-white">
              <div className="p-12 bg-slate-900 text-white flex justify-between items-center border-b border-white/10">
                <div className="flex items-center gap-6">
                   <div className="p-4 bg-blue-600 rounded-[28px] shadow-2xl"><Layers size={28} strokeWidth={2.5} /></div>
                   <h3 className="text-2xl font-black uppercase tracking-tighter italic">BOM Component</h3>
                </div>
                <button onClick={() => setShowAddPartModal(false)} className="p-4 bg-white/10 rounded-full hover:bg-white/20 transition-colors"><X size={32} /></button>
              </div>
              <div className="p-14 space-y-10">
                <div className="space-y-8">
                  <div className="space-y-3 px-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Component Trade Name</label>
                    <input className="w-full px-8 py-6 bg-white rounded-[32px] border border-slate-100 font-black text-slate-900 outline-none shadow-sm focus:ring-8 focus:ring-blue-50 transition-all" placeholder="Enter name..." value={newPartForm.name} onChange={e => setNewPartForm({...newPartForm, name: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-3 px-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Qty Required</label>
                       <input type="number" className="w-full px-8 py-6 bg-white rounded-[32px] border border-slate-100 font-black text-slate-900 outline-none shadow-sm" value={newPartForm.qty} onChange={e => setNewPartForm({...newPartForm, qty: Number(e.target.value)})} />
                    </div>
                    <div className="space-y-3 px-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit (UOM)</label>
                       <input className="w-full px-8 py-6 bg-white rounded-[32px] border border-slate-100 font-black text-slate-900 outline-none shadow-sm" value={newPartForm.uom} onChange={e => setNewPartForm({...newPartForm, uom: e.target.value})} />
                    </div>
                  </div>
                </div>
                <button onClick={handleAddPart} className="w-full bg-blue-600 text-white py-7 rounded-[36px] font-black uppercase tracking-[0.2em] text-[11px] shadow-2xl shadow-blue-100 active:scale-95 transition-all">Append To Registry</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 px-2">
        <div>
          <h1 className="text-4xl font-black text-slate-900 flex items-center gap-6 tracking-tighter uppercase leading-none italic">
            <div className="p-4 bg-slate-900 rounded-[32px] text-white shadow-2xl"><Cpu size={32} strokeWidth={2.5} /></div>
            Workshop Control
          </h1>
          <p className="text-slate-400 font-bold text-sm tracking-[0.1em] mt-4 uppercase ml-2">Mechanical Engineering Asset Management</p>
        </div>
        <button 
          onClick={openAddMachine}
          className="bg-blue-600 text-white px-10 py-5 rounded-[28px] font-black text-[11px] uppercase tracking-[0.2em] shadow-2xl shadow-blue-100 hover:bg-blue-700 transition-all flex items-center gap-3 border border-blue-400"
        >
          <Plus size={20} strokeWidth={2.5} /> Provision New Machine
        </button>
      </div>

      <div className="flex bg-white/40 backdrop-blur-xl p-2 rounded-[32px] w-fit border border-white shadow-sm">
        <button 
          onClick={() => setActiveTab('machines')}
          className={`px-12 py-4 rounded-[26px] text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-3 transition-all ${activeTab === 'machines' ? 'bg-white text-blue-600 shadow-md border border-slate-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <LayoutGrid size={17} /> Asset Catalog
        </button>
        <button 
          onClick={() => setActiveTab('process')}
          className={`px-12 py-4 rounded-[26px] text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-3 transition-all ${activeTab === 'process' ? 'bg-white text-blue-600 shadow-md border border-slate-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <TrendingUp size={17} /> Workshop WIP
        </button>
      </div>

      {activeTab === 'machines' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {machineCatalog.map(item => (
            <div 
              key={item.id} 
              onClick={() => setSelectedMachine(item)}
              className="bg-white/60 backdrop-blur-xl rounded-[56px] border border-white shadow-xl overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group cursor-pointer relative"
            >
              {isAdmin && (
                <div className="absolute top-6 right-6 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                  <button onClick={(e) => handleCopyMachine(e, item)} className="p-4 bg-white/90 backdrop-blur-md rounded-[20px] text-blue-600 shadow-xl hover:bg-blue-600 hover:text-white transition-all border border-slate-50"><Copy size={17} /></button>
                  <button onClick={(e) => handleEditMachine(e, item)} className="p-4 bg-white/90 backdrop-blur-md rounded-[20px] text-slate-700 shadow-xl hover:bg-slate-900 hover:text-white transition-all border border-slate-50"><Edit3 size={17} /></button>
                  <button onClick={(e) => handleDeleteMachine(e, item.id)} className="p-4 bg-white/90 backdrop-blur-md rounded-[20px] text-red-600 shadow-xl hover:bg-red-600 hover:text-white transition-all border border-slate-50"><Trash2 size={17} /></button>
                </div>
              )}
              <div className="h-64 bg-slate-50 relative overflow-hidden">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent flex items-end p-10">
                  <span className="px-5 py-2 bg-white/20 backdrop-blur-md rounded-2xl text-[10px] font-black text-white uppercase tracking-[0.2em] border border-white/20 shadow-sm">
                    Verified Engineering
                  </span>
                </div>
              </div>
              <div className="p-10">
                <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase group-hover:text-blue-600 transition-colors duration-300">{item.name}</h3>
                <div className="mt-8 flex flex-col gap-3">
                  <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                     <span>Design Series</span>
                     <span className="text-slate-900 bg-slate-50 px-4 py-1.5 rounded-xl border border-slate-100">{item.modelNo}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                     <span>BOM Depth</span>
                     <span className="text-blue-600 font-black">{item.parts.length} Materials</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {productionJobs.map(job => {
            const progress = calculateProgress(job.processes);
            return (
              <div key={job.id} className="bg-white/60 backdrop-blur-2xl rounded-[56px] border border-white shadow-xl overflow-hidden flex flex-col hover:shadow-2xl transition-all duration-500">
                <div className="p-10 bg-white/40 border-b border-white flex justify-between items-center">
                  <div className="flex items-center gap-7">
                    <div className="w-16 h-16 bg-white rounded-[28px] flex items-center justify-center border border-slate-100 text-blue-600 shadow-xl group-hover:rotate-12 transition-all">
                      <Gauge size={32} strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-1.5 tracking-[0.2em]">{job.jobId}</p>
                      <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-none">{job.machineModel}</h3>
                      <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mt-3 flex items-center gap-2">
                        <User size={12} strokeWidth={3} /> {job.customer}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                     <span className="text-5xl font-black text-slate-900 tracking-tighter">{progress}%</span>
                  </div>
                </div>
                <div className="p-12 space-y-12">
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden shadow-inner border border-white">
                    <div className="h-full bg-slate-900 transition-all duration-1000 shadow-[0_0_20px_rgba(15,23,42,0.3)]" style={{ width: `${progress}%` }}></div>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {job.processes.map(proc => (
                      <div 
                        key={proc.id} 
                        onClick={() => handleToggleProcess(job.id, proc.id)}
                        className={`p-6 rounded-[32px] border transition-all cursor-pointer flex items-center justify-between ${proc.isCompleted ? 'bg-emerald-50 border-emerald-100 shadow-sm' : 'bg-white border-slate-100 hover:border-blue-200'}`}
                      >
                        <div className="flex items-center gap-5">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm ${proc.isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-50 text-slate-300'}`}>
                            {proc.isCompleted ? <CheckCircle2 size={20} /> : <Box size={20} />}
                          </div>
                          <p className={`font-black text-xs uppercase tracking-tight ${proc.isCompleted ? 'text-emerald-900' : 'text-slate-700'}`}>{proc.name}</p>
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-widest ${proc.isCompleted ? 'text-emerald-500' : 'text-slate-300'}`}>
                          {proc.isCompleted ? 'Authorized' : 'Queued'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Machine Registry Modal */}
      {showAddMachineModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/50 backdrop-blur-3xl animate-in fade-in duration-500">
           <div className="bg-white/95 backdrop-blur-2xl rounded-[72px] w-full max-w-6xl max-h-[92vh] overflow-hidden flex flex-col shadow-[0_60px_120px_-30px_rgba(0,0,0,0.25)] border border-white animate-in zoom-in-95 duration-300">
              <div className="p-14 bg-slate-900 text-white flex justify-between items-center shrink-0">
                 <div className="flex items-center space-x-7">
                    <div className="w-20 h-20 bg-blue-600 rounded-[32px] flex items-center justify-center shadow-2xl border border-white/10"><Settings size={36} /></div>
                    <div>
                       <h2 className="text-4xl font-black uppercase tracking-tighter leading-[0.8]">
                         {editingMachineId ? 'Update Matrix' : 'New Configuration'}
                       </h2>
                       <p className="text-blue-400 text-[11px] font-black uppercase tracking-[0.4em] mt-4">Authorized Design Center</p>
                    </div>
                 </div>
                 <button onClick={() => { setShowAddMachineModal(false); setEditingMachineId(null); }} className="p-5 bg-white/5 rounded-full hover:bg-white/10 transition-colors"><X size={36} /></button>
              </div>

              <div className="p-16 space-y-12 overflow-y-auto bg-white/60">
                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
                    <div className="space-y-12">
                       <div className="space-y-4 px-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Trade Name / Designation</label>
                          <input className="w-full px-8 py-6 bg-white rounded-[36px] border border-slate-100 font-black text-xl outline-none shadow-sm focus:ring-[12px] focus:ring-blue-50 transition-all duration-300" placeholder="e.g. Fiber Master..." value={newMachineForm.name} onChange={e => setNewMachineForm({...newMachineForm, name: e.target.value})} />
                       </div>
                       <div className="grid grid-cols-2 gap-8">
                          <div className="space-y-4 px-2">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Model Index</label>
                             <input className="w-full px-8 py-6 bg-white rounded-[36px] border border-slate-100 font-black outline-none shadow-sm" placeholder="ID-X40" value={newMachineForm.modelNo} onChange={e => setNewMachineForm({...newMachineForm, modelNo: e.target.value})} />
                          </div>
                          <div className="space-y-4 px-2">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cap. Specs</label>
                             <input className="w-full px-8 py-6 bg-white rounded-[36px] border border-slate-100 font-black outline-none shadow-sm" placeholder="e.g. 4kW" value={newMachineForm.capacity} onChange={e => setNewMachineForm({...newMachineForm, capacity: e.target.value})} />
                          </div>
                       </div>
                       <div className="space-y-4 px-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Render</label>
                          <div className="flex items-center gap-8 bg-white p-6 rounded-[44px] border border-slate-50 shadow-sm">
                             <div className="w-28 h-28 bg-slate-50 rounded-[32px] border-4 border-dashed border-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                                {newMachineForm.image ? <img src={newMachineForm.image} className="w-full h-full object-cover" /> : <ImageIcon className="text-slate-200" size={36} />}
                             </div>
                             <div className="flex-1 space-y-3">
                                <button onClick={() => fileInputRef.current?.click()} className="w-full py-5 bg-blue-600 text-white rounded-[28px] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-blue-50 transition-all active:scale-95">
                                   <Upload size={18} strokeWidth={3} /> {newMachineForm.image ? 'Replace Asset' : 'Ingest Image'}
                                </button>
                                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageBrowse} />
                             </div>
                          </div>
                       </div>
                    </div>
                    <div className="space-y-12">
                       <div className="space-y-4 px-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assembly Protocols</label>
                          <textarea className="w-full px-8 py-6 bg-white rounded-[44px] border border-slate-100 font-bold text-slate-600 outline-none shadow-sm min-h-[180px] focus:ring-[12px] focus:ring-blue-50" placeholder="Production notes..." value={newMachineForm.manufacturingNotes} onChange={e => setNewMachineForm({...newMachineForm, manufacturingNotes: e.target.value})} />
                       </div>
                       <div className="space-y-4 px-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Technical Matrix (Mono)</label>
                          <textarea className="w-full px-8 py-6 bg-slate-900 rounded-[44px] border border-white/10 font-mono text-blue-400 outline-none shadow-2xl min-h-[180px] text-xs leading-[1.8]" placeholder="Parameters..." value={newMachineForm.technicalDatasheet} onChange={e => setNewMachineForm({...newMachineForm, technicalDatasheet: e.target.value})} />
                       </div>
                    </div>
                 </div>
              </div>

              <div className="p-16 bg-white/40 border-t border-white flex justify-end gap-6 shrink-0 px-24">
                 <button onClick={() => { setShowAddMachineModal(false); setEditingMachineId(null); }} className="px-14 py-6 text-[12px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-red-600 transition-colors">Abort Matrix</button>
                 <button onClick={handleAddMachineSubmit} className="bg-slate-900 text-white px-24 py-6 rounded-[36px] font-black uppercase tracking-[0.2em] text-[12px] shadow-2xl shadow-slate-200 active:scale-95 transition-all flex items-center gap-4">
                   {editingMachineId ? 'Authorize Update' : 'Register Asset'} <CheckCircle2 size={20} strokeWidth={2.5} />
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default WorkshopModule;

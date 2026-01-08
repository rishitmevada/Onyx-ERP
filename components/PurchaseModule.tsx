
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  Plus, Search, FileText, Trash2, X, ShieldCheck, ShoppingCart, Building2, 
  Layers, Eye, Calendar, Download, CheckCircle, Printer, Mail, Edit3,
  UploadCloud, Truck, Percent, Globe, MapPin, Save, UserPlus, Phone, Mail as MailIcon,
  ChevronDown, AlertCircle, Loader2, Sparkles, FileSearch
} from 'lucide-react';
import { PurchaseOrder, User, Item } from '../types';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { GoogleGenAI, Type } from "@google/genai";

const formatInr = (val: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
}).format(val);

interface PurchaseModuleProps {
  currentUser: User;
  adminThreshold: number;
}

const DEFAULT_TC = '1. Subject to Ahmedabad Jurisdiction.\n2. Goods once sold will not be taken back.\n3. Payment terms: 45 days from GRN.\n4. Delivery at Onyx Works, Odhav.';

type VendorLocation = 'Gujarat' | 'Other India' | 'Outside India';

interface Supplier {
  id: string;
  name: string;
  location: VendorLocation;
  gstin: string;
  contact: string;
  email: string;
  address: string;
}

const PurchaseModule: React.FC<PurchaseModuleProps> = ({ currentUser, adminThreshold }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showPOModal, setShowPOModal] = useState(false);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [editingPoId, setEditingPoId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isParsingPI, setIsParsingPI] = useState(false);
  const [isEditingVendor, setIsEditingVendor] = useState(false);
  const [isVendorDropdownOpen, setIsVendorDropdownOpen] = useState(false);
  const [vendorSearchQuery, setVendorSearchQuery] = useState('');
  
  const [suppliers, setSuppliers] = useState<Supplier[]>([
    { id: 's1', name: 'Bharat Steels Ltd', location: 'Gujarat', gstin: '24AAAAA0000A1Z5', contact: 'Rajesh Shah', email: 'sales@bharatsteels.com', address: 'Plot 45, GIDC Naroda, Ahmedabad' },
    { id: 's2', name: 'RELIANCE FASTENERS', location: 'Other India', gstin: '27BBBBB1111B2Z6', contact: 'Amit Verma', email: 'info@reliancefasteners.com', address: 'Phase 2, MIDC, Bhosari, Pune' },
    { id: 's3', name: 'Z-Global Exports', location: 'Outside India', gstin: 'N/A', contact: 'John Doe', email: 'export@zglobal.com', address: 'Level 10, Silicon Tower, Dubai, UAE' }
  ]);

  const serviceTaxRates = [0, 5, 12, 18, 28];

  const [poForm, setPoForm] = useState<{
    supplier: string;
    location: VendorLocation;
    items: { name: string; qty: number; rate: number; category: 'Goods' | 'Service'; taxRateOverride?: number }[];
    orderDate: string;
    dispatchDate: string;
    termsAndConditions: string;
    transportCharges: number;
    attachedFileName: string | null;
  }>({
    supplier: '',
    location: 'Gujarat',
    items: [{ name: '', qty: 1, rate: 0, category: 'Goods' }],
    orderDate: new Date().toISOString().split('T')[0],
    dispatchDate: '',
    termsAndConditions: DEFAULT_TC,
    transportCharges: 0,
    attachedFileName: null
  });

  const [pos, setPos] = useState<PurchaseOrder[]>([
    {
      id: '1',
      poNumber: 'PO-2024-ONYX-001',
      supplier: 'BHARAT STEELS LTD',
      status: 'Approved',
      items: [{ itemId: '1', name: 'MS Plate 12mm', qty: 500, rate: 55 }],
      totalValue: 27500,
      createdAt: '2024-05-10'
    }
  ]);

  const handlePIFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingPI(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [
            {
              parts: [
                { inlineData: { data: base64Data, mimeType: file.type } },
                { text: "Extract the following details from this Performa Invoice: Supplier Name, Items (Name, Quantity, Rate), and Transport Charges. Return as JSON only." }
              ]
            }
          ],
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                supplier: { type: Type.STRING },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      qty: { type: Type.NUMBER },
                      rate: { type: Type.NUMBER }
                    },
                    required: ["name", "qty", "rate"]
                  }
                },
                transportCharges: { type: Type.NUMBER }
              },
              required: ["supplier", "items"]
            }
          }
        });

        const parsedData = JSON.parse(response.text || '{}');
        
        // Find matching supplier fuzzy
        const matchedSupplier = suppliers.find(s => 
          s.name.toLowerCase().includes(parsedData.supplier?.toLowerCase() || '')
        );

        setPoForm(prev => ({
          ...prev,
          supplier: matchedSupplier?.name || parsedData.supplier || prev.supplier,
          location: matchedSupplier?.location || prev.location,
          items: parsedData.items.map((item: any) => ({
            name: item.name,
            qty: item.qty,
            rate: item.rate,
            category: 'Goods',
            taxRateOverride: 18
          })),
          transportCharges: parsedData.transportCharges || 0,
          attachedFileName: file.name
        }));
        
        if (matchedSupplier) setVendorSearchQuery(matchedSupplier.name);
        setIsParsingPI(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Failed to parse PI:", error);
      setIsParsingPI(false);
    }
  };

  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId) {
      const existingPo = pos.find(p => p.id === editId);
      if (existingPo) {
        const vendor = suppliers.find(s => s.name === existingPo.supplier);
        setPoForm({
          ...poForm,
          supplier: existingPo.supplier,
          location: vendor?.location || 'Gujarat',
          items: existingPo.items.map(i => ({ ...i, category: 'Goods' })),
          orderDate: existingPo.createdAt
        });
        setVendorSearchQuery(existingPo.supplier);
        setEditingPoId(existingPo.id);
        setShowPOModal(true);
      }
    }
  }, [searchParams, pos, suppliers]);

  const [newVendorForm, setNewVendorForm] = useState<Omit<Supplier, 'id'>>({
    name: '',
    location: 'Gujarat',
    gstin: '',
    contact: '',
    email: '',
    address: ''
  });

  const selectedVendor = useMemo(() => 
    suppliers.find(s => s.name === poForm.supplier),
  [poForm.supplier, suppliers]);

  const filteredSuppliers = useMemo(() => {
    if (!vendorSearchQuery) return suppliers;
    return suppliers.filter(s => s.name.toLowerCase().includes(vendorSearchQuery.toLowerCase()));
  }, [vendorSearchQuery, suppliers]);

  const subtotal = useMemo(() => 
    poForm.items.reduce((sum, item) => sum + (item.qty * item.rate), 0),
  [poForm.items]);

  const taxBreakdown = useMemo(() => {
    if (poForm.location === 'Outside India') return { cgst: 0, sgst: 0, igst: 0, totalTax: 0 };
    let totalTaxAmount = 0;
    poForm.items.forEach(item => {
      const lineTotal = item.qty * item.rate;
      const effectiveRate = item.category === 'Service' ? (item.taxRateOverride || 18) : 18;
      totalTaxAmount += lineTotal * (effectiveRate / 100);
    });
    if (poForm.transportCharges > 0) totalTaxAmount += poForm.transportCharges * 0.18;

    if (poForm.location === 'Gujarat') {
      return { cgst: totalTaxAmount / 2, sgst: totalTaxAmount / 2, igst: 0, totalTax: totalTaxAmount };
    } else {
      return { cgst: 0, sgst: 0, igst: totalTaxAmount, totalTax: totalTaxAmount };
    }
  }, [poForm.items, poForm.location, poForm.transportCharges]);

  const grandTotal = subtotal + taxBreakdown.totalTax + Number(poForm.transportCharges);

  const startNewPo = () => {
    setEditingPoId(null);
    setPoForm({
      supplier: '',
      location: 'Gujarat',
      items: [{ name: '', qty: 1, rate: 0, category: 'Goods' }],
      orderDate: new Date().toISOString().split('T')[0],
      dispatchDate: '',
      termsAndConditions: DEFAULT_TC,
      transportCharges: 0,
      attachedFileName: null
    });
    setVendorSearchQuery('');
    setShowPOModal(true);
  };

  const updateVendorInState = (field: keyof Supplier, value: any) => {
    if (!selectedVendor) return;
    const updated = { ...selectedVendor, [field]: value };
    setSuppliers(suppliers.map(s => s.id === updated.id ? updated : s));
  };

  const handleCreateVendor = () => {
    const id = `s${Date.now()}`;
    const vendor: Supplier = { ...newVendorForm, id };
    setSuppliers([...suppliers, vendor]);
    setPoForm({ ...poForm, supplier: vendor.name, location: vendor.location });
    setVendorSearchQuery(vendor.name);
    setShowVendorModal(false);
  };

  const savePO = () => {
    if (!poForm.supplier || poForm.items.some(i => !i.name || i.qty <= 0)) return;
    const po: PurchaseOrder = {
      id: editingPoId || Date.now().toString(),
      poNumber: editingPoId ? pos.find(p => p.id === editingPoId)!.poNumber : `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      supplier: poForm.supplier,
      items: poForm.items.map((item, idx) => ({ ...item, itemId: idx.toString() })),
      totalValue: grandTotal,
      status: 'Draft',
      createdAt: poForm.orderDate,
    };
    if (editingPoId) {
      setPos(pos.map(p => p.id === editingPoId ? po : p));
    } else {
      setPos([po, ...pos]);
    }
    setShowPOModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center">
            <ShoppingCart className="mr-2 text-blue-600" size={24} /> Purchase Management
          </h1>
          <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Purchase Order Registry & Tracking</p>
        </div>
        <button onClick={startNewPo} className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-sm shadow-xl hover:bg-blue-700 transition-all">
          <Plus size={18} className="inline mr-2" /> New Purchase Order
        </button>
      </div>

      <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden min-h-[500px]">
        <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
           <div className="relative w-full max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search Active Purchase Orders..." 
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
           </div>
        </div>

        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-100">
            <tr>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">PO Identification</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Supplier Legal Name</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Aggregate Total (Inc. Tax)</th>
              <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Action Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {pos.filter(p => p.supplier.toLowerCase().includes(searchQuery.toLowerCase()) || p.poNumber.toLowerCase().includes(searchQuery.toLowerCase())).map(po => (
              <tr key={po.id} className="hover:bg-slate-50/80 transition-all cursor-pointer" onClick={() => {
                const vendor = suppliers.find(s => s.name === po.supplier);
                setPoForm({
                  ...poForm,
                  supplier: po.supplier,
                  location: vendor?.location || 'Gujarat',
                  items: po.items.map(i => ({ ...i, category: 'Goods' })),
                  orderDate: po.createdAt
                });
                setVendorSearchQuery(po.supplier);
                setEditingPoId(po.id);
                setShowPOModal(true);
              }}>
                <td className="px-8 py-6">
                  <p className="font-black text-slate-900 uppercase tracking-tight">{po.poNumber}</p>
                  <p className="text-[10px] text-slate-400 font-bold">{po.createdAt}</p>
                </td>
                <td className="px-8 py-6 font-bold text-slate-700">{po.supplier}</td>
                <td className="px-8 py-6 font-black text-slate-900">{formatInr(po.totalValue)}</td>
                <td className="px-8 py-6 text-right">
                   <div className="flex items-center justify-end space-x-2" onClick={(e) => e.stopPropagation()}>
                      <button className="p-2.5 bg-white border border-slate-100 text-slate-400 hover:text-blue-600 rounded-xl"><Eye size={16} /></button>
                      <button className="p-2.5 bg-white border border-slate-100 text-slate-400 hover:text-red-600 rounded-xl" onClick={() => setPos(pos.filter(p => p.id !== po.id))}><Trash2 size={16} /></button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showPOModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-[40px] w-full max-w-7xl h-[95vh] overflow-hidden flex flex-col shadow-2xl relative border border-white/20">
            {/* Modal Header */}
            <div className="p-8 bg-slate-900 text-white shrink-0 flex justify-between items-center">
              <div className="flex items-center space-x-6">
                <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl"><ShoppingCart size={28} /></div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight">{editingPoId ? 'Update Purchase Order' : 'Create Purchase Order'}</h2>
                  <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest mt-1">Operational Governance Window</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <input type="file" ref={fileInputRef} hidden accept="image/*,.pdf" onChange={handlePIFileUpload} />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-3 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 border bg-blue-600 border-blue-500 text-white hover:bg-blue-500 transition-all shadow-lg animate-pulse"
                >
                  <Sparkles size={16} /> Add PI (AI Scan)
                </button>
                <button onClick={() => setShowPOModal(false)} className="p-3 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden flex bg-slate-50/30 relative">
              {isParsingPI && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-[200] flex flex-col items-center justify-center space-y-4 animate-in fade-in">
                   <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl animate-bounce">
                      <FileSearch size={32} className="text-white" />
                   </div>
                   <div className="text-center">
                      <h3 className="text-xl font-black text-slate-900 uppercase">Scanning Performa Invoice</h3>
                      <p className="text-sm font-bold text-slate-400 flex items-center gap-2 justify-center mt-2">
                        <Loader2 className="animate-spin" size={16} /> Gemini AI extracting data...
                      </p>
                   </div>
                </div>
              )}

              {/* Sidebar: Vendor & Config */}
              <div className="w-96 border-r border-slate-200 p-8 space-y-6 overflow-y-auto bg-white">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase text-slate-400 flex items-center tracking-widest"><Building2 size={12} className="mr-2 text-blue-600" /> Vendor Search & Selection</label>
                  </div>
                  
                  <div className="relative">
                    <div className="flex items-center bg-slate-50 rounded-xl border border-slate-200 overflow-hidden pr-3 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                      <input 
                        placeholder="Search for Vendor Name..." 
                        className="w-full px-4 py-4 bg-transparent font-black text-sm outline-none"
                        value={vendorSearchQuery} 
                        onFocus={() => setIsVendorDropdownOpen(true)}
                        onChange={(e) => {
                          setVendorSearchQuery(e.target.value);
                          setIsVendorDropdownOpen(true);
                        }}
                      />
                      <button 
                        onClick={() => {
                          setVendorSearchQuery(''); 
                          setIsVendorDropdownOpen(!isVendorDropdownOpen);
                        }} 
                        className="text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        <ChevronDown size={20} className={`transition-transform duration-300 ${isVendorDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {isVendorDropdownOpen && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 z-[100] max-h-60 overflow-y-auto overflow-x-hidden p-2 animate-in fade-in slide-in-from-top-2">
                        <button 
                          onClick={() => { setShowVendorModal(true); setIsVendorDropdownOpen(false); }}
                          className="w-full text-left p-3 rounded-xl bg-blue-50 text-blue-600 font-black text-[10px] uppercase flex items-center gap-2 hover:bg-blue-100 transition-colors mb-2 sticky top-0 z-10"
                        >
                          <UserPlus size={14} /> + REGISTER NEW VENDOR
                        </button>
                        {filteredSuppliers.map(s => (
                          <button 
                            key={s.id} 
                            onClick={() => {
                              setPoForm({...poForm, supplier: s.name, location: s.location});
                              setVendorSearchQuery(s.name);
                              setIsVendorDropdownOpen(false);
                            }}
                            className={`w-full text-left p-3 rounded-xl hover:bg-slate-50 font-bold text-sm transition-colors flex flex-col ${poForm.supplier === s.name ? 'bg-blue-50/50 ring-1 ring-blue-100' : 'text-slate-700'}`}
                          >
                            <span>{s.name}</span>
                            <span className="text-[9px] text-slate-400 uppercase tracking-tighter">{s.gstin} • {s.location}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {selectedVendor && (
                    <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-sm animate-in slide-in-from-top-4">
                      <div className="p-4 bg-slate-100/50 flex justify-between items-center border-b border-slate-200">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Vendor Profile</span>
                        <button onClick={() => setIsEditingVendor(!isEditingVendor)} className="p-1.5 bg-white rounded-lg text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-slate-100">
                          {isEditingVendor ? <Save size={14} /> : <Edit3 size={14} />}
                        </button>
                      </div>
                      <div className="p-5 space-y-4">
                        {isEditingVendor ? (
                          <div className="space-y-3">
                            <div>
                              <label className="text-[8px] font-black text-slate-400 uppercase ml-1">GSTIN Identification</label>
                              <input className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold" value={selectedVendor.gstin} onChange={e => updateVendorInState('gstin', e.target.value)} />
                            </div>
                            <div>
                              <label className="text-[8px] font-black text-slate-400 uppercase ml-1">Contact Name</label>
                              <input className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold" value={selectedVendor.contact} onChange={e => updateVendorInState('contact', e.target.value)} />
                            </div>
                            <div>
                              <label className="text-[8px] font-black text-slate-400 uppercase ml-1">Official Email</label>
                              <input className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold" value={selectedVendor.email} onChange={e => updateVendorInState('email', e.target.value)} />
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div><p className="text-[8px] font-black text-slate-400 uppercase mb-0.5">GSTIN Registered</p><p className="text-xs font-black text-slate-900">{selectedVendor.gstin}</p></div>
                            <div className="grid grid-cols-2 gap-2">
                               <div><p className="text-[8px] font-black text-slate-400 uppercase mb-0.5">Primary Contact</p><p className="text-xs font-bold text-slate-700">{selectedVendor.contact}</p></div>
                               <div><p className="text-[8px] font-black text-slate-400 uppercase mb-0.5">Region</p><span className="inline-block px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-[9px] font-black">{selectedVendor.location}</span></div>
                            </div>
                            <div><p className="text-[8px] font-black text-slate-400 uppercase mb-0.5">Official Mail</p><p className="text-xs font-medium text-slate-500 truncate">{selectedVendor.email}</p></div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase text-slate-400 flex items-center tracking-widest"><MapPin size={12} className="mr-2 text-blue-600" /> Taxation Region Selection</label>
                  <div className="grid grid-cols-1 gap-2">
                    {(['Gujarat', 'Other India', 'Outside India'] as VendorLocation[]).map(loc => (
                      <button key={loc} onClick={() => setPoForm({...poForm, location: loc})} className={`flex items-center justify-between px-4 py-3 rounded-xl border font-black text-xs transition-all ${poForm.location === loc ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-white'}`}>
                        {loc} {poForm.location === loc && <CheckCircle size={14} />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase text-slate-400 flex items-center tracking-widest"><Truck size={12} className="mr-2 text-blue-600" /> Transportation Charges (₹)</label>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 relative group">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-black">₹</span>
                    <input type="number" placeholder="0.00" value={poForm.transportCharges || ''} className="bg-transparent font-black text-lg outline-none w-full pl-6 text-slate-900" onChange={(e) => setPoForm({...poForm, transportCharges: Number(e.target.value)})} />
                  </div>
                </div>

                {poForm.attachedFileName && (
                   <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center gap-3 animate-in slide-in-from-left-2">
                      <div className="w-8 h-8 bg-emerald-500 text-white rounded-lg flex items-center justify-center shrink-0">
                         <FileText size={16} />
                      </div>
                      <div className="overflow-hidden">
                         <p className="text-[10px] font-black text-emerald-600 uppercase">Linked Performa Invoice</p>
                         <p className="text-xs font-bold text-emerald-900 truncate">{poForm.attachedFileName}</p>
                      </div>
                   </div>
                )}
              </div>

              {/* Main Workspace: Line Items */}
              <div className="flex-1 p-10 overflow-y-auto bg-white">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center"><Layers size={14} className="mr-2 text-blue-600" /> Bill of Materials / Line Items</h3>
                  <button onClick={() => setPoForm({...poForm, items: [...poForm.items, { name: '', qty: 1, rate: 0, category: 'Goods' }]})} className="bg-blue-50 text-blue-600 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-colors">+ Append New Item</button>
                </div>

                <div className="space-y-6 mb-12">
                  {poForm.items.map((item, idx) => (
                    <div key={idx} className="flex flex-col p-8 bg-slate-50/50 rounded-[32px] border border-slate-200 hover:bg-white hover:shadow-xl transition-all duration-300">
                      <div className="flex gap-6 items-center mb-6">
                        <div className="flex-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 block px-1">Description of Item / Scope of Service</label>
                          <input 
                            type="text" placeholder="Enter Product Name..." 
                            className="w-full px-5 py-4 bg-white rounded-2xl border border-slate-200 font-black text-sm outline-none shadow-sm focus:ring-2 focus:ring-blue-100 transition-all" 
                            value={item.name} 
                            onChange={(e) => { const itms = [...poForm.items]; itms[idx].name = e.target.value; setPoForm({...poForm, items: itms}); }} 
                          />
                        </div>
                        <div className="w-48">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 block px-1 text-center">Category</label>
                          <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
                            {(['Goods', 'Service'] as const).map(cat => (
                              <button 
                                key={cat} 
                                onClick={() => { 
                                  const itms = [...poForm.items]; 
                                  itms[idx].category = cat; 
                                  setPoForm({...poForm, items: itms}); 
                                }} 
                                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${item.category === cat ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-6 items-end">
                        <div className="col-span-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 block px-1">Quantity</label>
                          <input type="number" className="w-full px-5 py-4 bg-white rounded-2xl border border-slate-200 font-black text-sm" value={item.qty} onChange={(e) => { const itms = [...poForm.items]; itms[idx].qty = Number(e.target.value); setPoForm({...poForm, items: itms}); }} />
                        </div>
                        <div className="col-span-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 block px-1">Unit Rate (₹)</label>
                          <input type="number" className="w-full px-5 py-4 bg-white rounded-2xl border border-slate-200 font-black text-sm text-blue-600 shadow-sm" value={item.rate || ''} onChange={(e) => { const itms = [...poForm.items]; itms[idx].rate = Number(e.target.value); setPoForm({...poForm, items: itms}); }} />
                        </div>
                        <div className="col-span-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 block px-1">Tax Rate (%)</label>
                          <select 
                            className="w-full px-5 py-4 bg-white rounded-2xl border border-slate-200 font-black text-sm outline-none appearance-none"
                            value={item.taxRateOverride || 18}
                            onChange={(e) => { const itms = [...poForm.items]; itms[idx].taxRateOverride = Number(e.target.value); setPoForm({...poForm, items: itms}); }}
                          >
                            {serviceTaxRates.map(rate => <option key={rate} value={rate}>{rate}% GST</option>)}
                          </select>
                        </div>
                        <div className="col-span-1 flex items-center justify-between pl-4">
                           <div className="text-right">
                              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Row Total</p>
                              <p className="text-base font-black text-slate-900">{formatInr(item.qty * item.rate)}</p>
                           </div>
                           <button onClick={() => setPoForm({...poForm, items: poForm.items.filter((_, i) => i !== idx)})} disabled={poForm.items.length === 1} className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"><Trash2 size={22} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="max-w-md ml-auto bg-slate-900 p-8 rounded-[48px] text-white shadow-2xl space-y-5 animate-in slide-in-from-right-10">
                  <div className="flex justify-between text-[11px] font-black text-slate-500 uppercase tracking-widest"><span>Taxable Net Subtotal</span><span>{formatInr(subtotal)}</span></div>
                  <div className="flex justify-between text-[11px] font-black text-slate-500 uppercase tracking-widest"><span>Transport & Handling</span><span>{formatInr(poForm.transportCharges)}</span></div>
                  <div className="h-px bg-white/10 my-4"></div>
                  
                  {poForm.location === 'Gujarat' ? (
                    <>
                      <div className="flex justify-between text-[11px] font-black text-emerald-400 uppercase tracking-widest"><span>CGST Share</span><span>{formatInr(taxBreakdown.cgst)}</span></div>
                      <div className="flex justify-between text-[11px] font-black text-emerald-400 uppercase tracking-widest"><span>SGST Share</span><span>{formatInr(taxBreakdown.sgst)}</span></div>
                    </>
                  ) : (
                    <div className="flex justify-between text-[11px] font-black text-amber-400 uppercase tracking-widest"><span>IGST Aggregate</span><span>{formatInr(taxBreakdown.igst)}</span></div>
                  )}

                  <div className="h-px bg-white/10 my-4"></div>
                  <div className="flex justify-between items-end pt-2">
                    <div>
                      <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-2">Grand Aggregate PO Value</p>
                      <h4 className="text-4xl font-black tracking-tighter">{formatInr(grandTotal)}</h4>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="p-8 bg-white border-t border-slate-100 shrink-0 flex justify-end gap-3 px-10 items-center">
               <div className="flex-1 text-slate-400 flex items-center gap-2">
                  <CheckCircle size={14} className="text-emerald-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest italic">System Validated Order</span>
               </div>
               
               <button onClick={() => setShowPOModal(false)} className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-red-500 transition-colors flex items-center gap-2">
                 <Trash2 size={16} /> Cancel
               </button>
               
               <button onClick={savePO} className="bg-blue-600 text-white px-10 py-4 rounded-[20px] font-black uppercase tracking-widest text-[11px] shadow-xl hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-3 ml-2">
                  authorize release <CheckCircle size={18} />
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Vendor Registration Modal */}
      {showVendorModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-[48px] w-full max-w-2xl overflow-hidden flex flex-col shadow-2xl border border-white/20">
            <div className="p-10 bg-slate-900 text-white flex justify-between items-center">
              <div className="flex items-center space-x-5">
                <div className="w-16 h-16 bg-blue-600 rounded-[20px] flex items-center justify-center"><Building2 size={32}/></div>
                <div><h3 className="text-3xl font-black tracking-tight">Vendor Onboarding</h3><p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-1">Legal Entity Registration</p></div>
              </div>
              <button onClick={() => setShowVendorModal(false)} className="p-3 hover:bg-white/10 rounded-full transition-colors"><X size={28}/></button>
            </div>
            
            <div className="p-10 space-y-8 bg-slate-50/50">
              <div className="grid grid-cols-2 gap-8">
                <div className="col-span-2">
                  <label className="text-[11px] font-black text-slate-500 uppercase mb-3 block">Legal Entity Trade Name</label>
                  <input className="w-full px-6 py-5 bg-white rounded-3xl border border-slate-200 font-black outline-none focus:ring-4 focus:ring-blue-100" placeholder="Company Name..." value={newVendorForm.name} onChange={e => setNewVendorForm({...newVendorForm, name: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-500 uppercase mb-3 block">GSTIN</label>
                  <input className="w-full px-6 py-5 bg-white rounded-3xl border border-slate-200 font-black uppercase" placeholder="24XXXXXXXXXXXXX" value={newVendorForm.gstin} onChange={e => setNewVendorForm({...newVendorForm, gstin: e.target.value})} />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-500 uppercase mb-3 block">Region Type</label>
                  <select className="w-full px-6 py-5 bg-white rounded-3xl border border-slate-200 font-black outline-none appearance-none" value={newVendorForm.location} onChange={e => setNewVendorForm({...newVendorForm, location: e.target.value as VendorLocation})}>
                    <option value="Gujarat">Gujarat (Intrastate)</option>
                    <option value="Other India">Other India (Interstate)</option>
                    <option value="Outside India">Outside India</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-[11px] font-black text-slate-500 uppercase mb-3 block">Site Address</label>
                  <textarea className="w-full px-6 py-5 bg-white rounded-3xl border border-slate-200 font-black min-h-[100px]" placeholder="Address..." value={newVendorForm.address} onChange={e => setNewVendorForm({...newVendorForm, address: e.target.value})} />
                </div>
              </div>
              <button onClick={handleCreateVendor} className="w-full bg-slate-900 text-white py-6 rounded-[32px] font-black uppercase tracking-widest text-sm shadow-2xl">Onboard Entity</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseModule;

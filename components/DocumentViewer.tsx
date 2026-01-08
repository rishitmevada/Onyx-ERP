
import React, { useState, useMemo } from 'react';
import { 
  FileText, Download, Printer, Share2, Search, Filter, 
  Calendar, Eye, Edit3, Trash2, ArrowLeft, ChevronRight, 
  CheckCircle, Clock, AlertTriangle, Building2, User as UserIcon,
  LayoutList, CalendarDays, MoreHorizontal
} from 'lucide-react';
import { User, Role } from '../types';
import { useNavigate } from 'react-router-dom';

const formatInr = (val: number) => new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2 }).format(val);

interface DocumentRecord {
  id: string;
  docNumber: string;
  type: 'Purchase Order' | 'Work Order' | 'QC Report' | 'Dispatch Memo';
  date: string;
  creator: string;
  creatorId: string;
  status: 'Draft' | 'Authorized' | 'Pending' | 'Closed';
  amount?: number;
  recipient: string;
}

const MOCK_DOCS: DocumentRecord[] = [
  { id: '1', docNumber: 'PO-2023-11-882', type: 'Purchase Order', date: '2024-05-20', creator: 'Rajesh Sharma', creatorId: '2', status: 'Authorized', amount: 49265, recipient: 'ACME Steel Fabricators' },
  { id: '2', docNumber: 'WO-2024-05-102', type: 'Work Order', date: '2024-05-10', creator: 'admin_onyx', creatorId: '1', status: 'Pending', recipient: 'Shop Floor - Line A' },
  { id: '3', docNumber: 'QC-2024-05-001', type: 'QC Report', date: '2024-05-18', creator: 'Amit V.', creatorId: '3', status: 'Authorized', recipient: 'Inbound - MS Plate' },
  { id: '4', docNumber: 'PO-2024-05-015', type: 'Purchase Order', date: '2024-05-22', creator: 'Rajesh Sharma', creatorId: '2', status: 'Draft', amount: 125000, recipient: 'Bharat Steels Ltd' },
  { id: '5', docNumber: 'DS-2024-05-002', type: 'Dispatch Memo', date: '2024-05-23', creator: 'admin_onyx', creatorId: '1', status: 'Authorized', recipient: 'Tata Motors - Pune' }
];

interface DocumentViewerProps {
  currentUser: User;
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({ currentUser }) => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'list' | 'datewise' | 'detail'>('list');
  const [selectedDoc, setSelectedDoc] = useState<DocumentRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [docs, setDocs] = useState<DocumentRecord[]>(MOCK_DOCS);

  const isAdmin = currentUser.role === Role.ADMIN;

  const filteredDocs = useMemo(() => {
    return docs.filter(doc => {
      // Role-based visibility: Users only see their own docs, Admins see all
      const visibilityMatch = isAdmin || doc.creatorId === currentUser.id;
      
      const searchMatch = 
        doc.docNumber.toLowerCase().includes(searchQuery.toLowerCase()) || 
        doc.recipient.toLowerCase().includes(searchQuery.toLowerCase());
      
      const dateMatch = !dateFilter || doc.date === dateFilter;

      return visibilityMatch && searchMatch && dateMatch;
    });
  }, [docs, searchQuery, dateFilter, isAdmin, currentUser.id]);

  // Grouped docs for datewise view
  const groupedDocs = useMemo(() => {
    const groups: Record<string, DocumentRecord[]> = {};
    filteredDocs.sort((a, b) => b.date.localeCompare(a.date)).forEach(doc => {
      if (!groups[doc.date]) groups[doc.date] = [];
      groups[doc.date].push(doc);
    });
    return groups;
  }, [filteredDocs]);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to permanently delete this document from the registry?')) {
      setDocs(docs.filter(d => d.id !== id));
    }
  };

  const handleEdit = (doc: DocumentRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    // Navigate to respective module with edit query
    let path = '/';
    switch(doc.type) {
      case 'Purchase Order': path = '/purchase'; break;
      case 'Work Order': path = '/workshop'; break;
      case 'QC Report': path = '/qc'; break;
      case 'Dispatch Memo': path = '/dispatch'; break;
    }
    navigate(`${path}?edit=${doc.id}`);
  };

  const handlePrint = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    window.print();
  };

  if (viewMode === 'detail' && selectedDoc) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
        <div className="flex justify-between items-center no-print">
          <button 
            onClick={() => setViewMode('list')}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-black uppercase text-[10px] tracking-widest transition-all"
          >
            <ArrowLeft size={16} /> Back to Registry
          </button>
          <div className="flex gap-3">
            <button onClick={() => window.print()} className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-xl hover:bg-slate-800 transition-all">
              <Printer size={16} /> Print Document
            </button>
            <button className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-xl hover:bg-blue-700 transition-all">
              <Download size={16} /> Download PDF
            </button>
          </div>
        </div>

        <div className="bg-white p-12 rounded-[48px] shadow-2xl border border-slate-100 relative overflow-hidden max-w-5xl mx-auto min-h-[1000px]">
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none rotate-[35deg] opacity-[0.02]">
            <span className="text-[12rem] font-black whitespace-nowrap">ONYX MACHINERR</span>
          </div>

          {/* Document Header */}
          <div className="flex justify-between items-start border-b-4 border-slate-900 pb-10 mb-12">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl text-white">
                  <FileText size={32} />
                </div>
                <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">{selectedDoc.type}</h2>
              </div>
              <div className="text-sm text-slate-500 leading-relaxed font-medium">
                <p className="font-black text-slate-900 text-lg uppercase">Onyx Machinerr Private Limited</p>
                <p>40, Uday Industrial Estate, Opp. GIDC,</p>
                <p>Odhav, Ahmedabad - 382 415, Gujarat, India.</p>
                <p className="mt-2 font-black text-slate-700 uppercase tracking-widest">GSTIN: 24AACCO7920N1Z6</p>
              </div>
            </div>
            <div className="text-right">
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 inline-block text-right mb-6">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Control Number</p>
                <p className="text-2xl font-black text-slate-900">{selectedDoc.docNumber}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-black text-slate-900"><span className="text-slate-400 uppercase text-[10px] tracking-widest mr-2">Issue Date:</span> {selectedDoc.date}</p>
                <p className="text-sm font-black text-slate-900"><span className="text-slate-400 uppercase text-[10px] tracking-widest mr-2">Issued By:</span> {selectedDoc.creator}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-16 mb-16">
            <div className="bg-slate-50/50 p-8 rounded-[32px] border border-slate-100">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Consignee / Recipient</h4>
              <p className="text-xl font-black text-slate-900 uppercase mb-2">{selectedDoc.recipient}</p>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">Phase 2, Industrial Sector B, Bhosari Pune, Maharashtra, 411026. India.</p>
            </div>
            <div className="bg-slate-50/50 p-8 rounded-[32px] border border-slate-100">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Internal Reference</h4>
              <p className="text-sm font-bold text-slate-600 mb-2">Project: <span className="text-slate-900">Standard Chassis V2 Expansion</span></p>
              <p className="text-sm font-bold text-slate-600">Priority: <span className="text-blue-600 uppercase font-black tracking-widest">Immediate Release</span></p>
            </div>
          </div>

          <table className="w-full mb-12 border-collapse overflow-hidden rounded-2xl shadow-sm">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest">Item / Task</th>
                <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest">Quantity</th>
                <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-widest">Aggregate Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 border-b border-slate-100 text-sm">
              <tr className="font-bold text-slate-700">
                <td className="px-6 py-6">Material Procurement: MS Plate - Grade 250 (12mm)</td>
                <td className="px-6 py-6 text-center">1,250 KG</td>
                <td className="px-6 py-6 text-right font-black text-slate-900">{formatInr(selectedDoc.amount || 41750)}</td>
              </tr>
              <tr className="font-bold text-slate-700">
                <td className="px-6 py-6">Freight and Logistics Management</td>
                <td className="px-6 py-6 text-center">1 Unit</td>
                <td className="px-6 py-6 text-right font-black text-slate-900">{formatInr(1500)}</td>
              </tr>
            </tbody>
          </table>

          <div className="flex justify-end mb-24">
            <div className="w-80 space-y-3 bg-slate-50 p-8 rounded-[32px] border border-slate-100">
              <div className="flex justify-between text-xs font-black text-slate-400 uppercase tracking-widest"><span>Subtotal</span><span>{formatInr(selectedDoc.amount || 43250)}</span></div>
              <div className="flex justify-between text-xs font-black text-slate-400 uppercase tracking-widest"><span>Applied Tax (18%)</span><span>{formatInr((selectedDoc.amount || 43250) * 0.18)}</span></div>
              <div className="h-px bg-slate-200 my-4"></div>
              <div className="flex justify-between items-baseline pt-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Grand Total</span>
                <span className="text-2xl font-black text-slate-900 tracking-tighter">{formatInr((selectedDoc.amount || 43250) * 1.18)}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-20 mt-32">
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-12">Customer Acknowledgement</p>
              <div className="border-t border-slate-200 w-full pt-4">
                <p className="text-[10px] font-black text-slate-300 uppercase italic">Signature & Seal</p>
              </div>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8">For ONYX MACHINERR PVT LTD</p>
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 bg-slate-50 border border-slate-200 rounded-full flex items-center justify-center mb-4 text-slate-200 italic text-[8px] font-black uppercase text-center p-4">
                  Digital Authentication Verified
                </div>
                <div className="border-t border-slate-200 w-full pt-4">
                  <p className="text-[10px] font-black text-slate-900 uppercase">Authorized Signatory</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-20 text-center">
             <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">Electronically Generated Document • Valid without physical signature</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 px-2">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3 tracking-tight uppercase">
            <FileText size={32} className="text-blue-600" /> Document Registry
          </h1>
          <p className="text-slate-500 font-bold text-sm tracking-wide mt-1 uppercase opacity-60">System Generated Vouchers & Compliance Archives</p>
        </div>
        
        {/* View Switcher */}
        <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
           <button 
             onClick={() => setViewMode('list')}
             className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 transition-all ${viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
           >
              <LayoutList size={14} /> Registry List
           </button>
           <button 
             onClick={() => setViewMode('datewise')}
             className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 transition-all ${viewMode === 'datewise' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
           >
              <CalendarDays size={14} /> Chronological
           </button>
        </div>
      </header>

      {/* Registry Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-center bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input 
            type="text" 
            placeholder="Search by Document ID or Recipient..." 
            className="w-full pl-14 pr-6 py-4 bg-slate-50 rounded-2xl border-none outline-none font-black text-sm text-slate-900"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="relative">
          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={18} />
          <input 
            type="date" 
            className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl border-none outline-none font-black text-sm text-slate-900 appearance-none"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>
        <button 
          onClick={() => { setSearchQuery(''); setDateFilter(''); }}
          className="py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
        >
          <Filter size={14} /> Clear Active Filters
        </button>
      </div>

      {viewMode === 'list' ? (
        <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Identification & Type</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Consignee / Recipient</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Status</th>
                  {isAdmin && <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Creator</th>}
                  <th className="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredDocs.map((doc) => (
                  <tr 
                    key={doc.id} 
                    className="hover:bg-slate-50/80 transition-all cursor-pointer group"
                    onClick={() => { setSelectedDoc(doc); setViewMode('detail'); }}
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-200 text-blue-600 shadow-sm group-hover:scale-110 transition-transform">
                          <FileText size={18} />
                        </div>
                        <div>
                          <p className="font-black text-slate-900 uppercase tracking-tight">{doc.docNumber}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            <Clock size={10} className="text-blue-500" /> {doc.date} • {doc.type}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <Building2 size={14} className="text-slate-300" />
                        <p className="font-black text-slate-700 text-sm">{doc.recipient}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        doc.status === 'Authorized' ? 'bg-emerald-100 text-emerald-700' :
                        doc.status === 'Draft' ? 'bg-slate-100 text-slate-500' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {doc.status}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <UserIcon size={14} className="text-blue-400" />
                          <p className="text-xs font-black text-slate-600">{doc.creator}</p>
                        </div>
                      </td>
                    )}
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => { setSelectedDoc(doc); setViewMode('detail'); }} className="p-3 hover:bg-white hover:text-blue-600 text-slate-400 rounded-xl transition-all"><Eye size={16} /></button>
                        <button onClick={(e) => handleEdit(doc, e)} className="p-3 hover:bg-white hover:text-indigo-600 text-slate-400 rounded-xl transition-all"><Edit3 size={16} /></button>
                        <button onClick={handlePrint} className="p-3 hover:bg-white hover:text-emerald-600 text-slate-400 rounded-xl transition-all"><Printer size={16} /></button>
                        <button onClick={(e) => handleDelete(doc.id, e)} className="p-3 hover:bg-white hover:text-red-600 text-slate-400 rounded-xl transition-all"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Fix: Explicitly cast Object.entries to resolve 'unknown' type errors for 'items' */}
          {(Object.entries(groupedDocs) as [string, DocumentRecord[]][]).map(([date, items]) => (
            <div key={date} className="relative">
              <div className="sticky top-0 z-10 bg-slate-50/90 backdrop-blur-sm py-4 mb-6 border-b border-slate-200">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-3">
                  <CalendarDays size={20} className="text-blue-600" /> {new Date(date).toLocaleDateString('en-GB', { dateStyle: 'long' })}
                  <span className="text-[10px] bg-slate-200 px-3 py-1 rounded-full text-slate-500 uppercase tracking-widest ml-auto">{items.length} Documents</span>
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map(doc => (
                  <div key={doc.id} className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-xl transition-all group flex flex-col justify-between" onClick={() => { setSelectedDoc(doc); setViewMode('detail'); }}>
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-blue-600 border border-slate-100"><FileText size={24} /></div>
                        <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${doc.status === 'Authorized' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{doc.status}</span>
                      </div>
                      <h4 className="text-lg font-black text-slate-900 mb-1">{doc.docNumber}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{doc.type}</p>
                      <div className="flex items-center gap-2 mb-2">
                        <Building2 size={14} className="text-slate-300" />
                        <p className="text-sm font-bold text-slate-700 truncate">{doc.recipient}</p>
                      </div>
                      {isAdmin && (
                        <div className="flex items-center gap-2">
                          <UserIcon size={14} className="text-blue-400" />
                          <p className="text-[10px] font-black text-slate-500 uppercase">Creator: {doc.creator}</p>
                        </div>
                      )}
                    </div>
                    <div className="mt-8 flex items-center justify-between pt-4 border-t border-slate-50" onClick={e => e.stopPropagation()}>
                       <div className="flex gap-1">
                          <button onClick={() => { setSelectedDoc(doc); setViewMode('detail'); }} className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-white border border-transparent hover:border-slate-100 transition-all"><Eye size={16}/></button>
                          <button onClick={(e) => handleEdit(doc, e)} className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-white border border-transparent hover:border-slate-100 transition-all"><Edit3 size={16}/></button>
                       </div>
                       <button onClick={(e) => handleDelete(doc.id, e)} className="p-2.5 text-slate-300 hover:text-red-500 transition-all"><Trash2 size={16}/></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredDocs.length === 0 && (
        <div className="bg-white rounded-[40px] p-24 text-center border border-slate-100 shadow-sm">
           <div className="max-w-xs mx-auto space-y-4">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto border-2 border-dashed border-slate-200">
                <AlertTriangle className="text-slate-300" size={40} />
              </div>
              <h4 className="text-xl font-black text-slate-900 uppercase tracking-widest">No matching records</h4>
              <p className="text-sm text-slate-400 font-medium">Try adjusting your filters or search keywords to find the documents you need.</p>
           </div>
        </div>
      )}
      
      <div className="flex items-center justify-between px-6 pt-4 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
        <p>Registry Integrity: High</p>
        <p>Aggregate Index: {isAdmin ? docs.length : 'All Personal'} Records</p>
        <div className="flex items-center gap-2">
          <CheckCircle size={14} className="text-emerald-500" /> Fully Indexed
        </div>
      </div>
    </div>
  );
};

export default DocumentViewer;

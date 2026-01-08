
import React, { useState } from 'react';
import { Truck, MapPin, Package, FileText, CheckCircle, Search, ClipboardCheck, Box, Send } from 'lucide-react';

const DispatchModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'shipped'>('pending');

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center">
            <Truck className="mr-2 text-orange-600" size={24} />
            Dispatch & Logistics
          </h1>
          <p className="text-slate-500">Manage packing lists, carrier assignments, and PODs.</p>
        </div>
        <div className="flex space-x-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button 
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${activeTab === 'pending' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500'}`}
          >
            Picking / Packing
          </button>
          <button 
            onClick={() => setActiveTab('shipped')}
            className={`px-4 py-2 rounded-lg text-xs font-black transition-all ${activeTab === 'shipped' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500'}`}
          >
            In-Transit / POD
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 space-y-6">
           {/* Active Dispatch Cards */}
           {[
             { id: 'DS-2210', cust: 'Tata Motors', items: 12, status: 'Picking', urgency: 'High' },
             { id: 'DS-2211', cust: 'L&T Defense', items: 4, status: 'Packed', urgency: 'Normal' }
           ].map(d => (
             <div key={d.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col md:flex-row">
                <div className="p-6 md:w-1/3 bg-slate-50 border-r border-slate-100">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-xs font-black text-slate-400 tracking-widest">{d.id}</span>
                    {d.urgency === 'High' && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-black">URGENT</span>}
                  </div>
                  <h3 className="text-xl font-black text-slate-900">{d.cust}</h3>
                  <div className="mt-4 flex items-center text-slate-500 text-sm">
                    <MapPin size={14} className="mr-1" /> Pune Plant 2
                  </div>
                </div>
                
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inventory Allocation</p>
                      <div className="flex items-center space-x-2 text-emerald-600 font-bold text-sm">
                        <ClipboardCheck size={16} />
                        <span>All {d.items} items reserved (FIFO)</span>
                      </div>
                    </div>
                    <div className="text-right">
                       <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase ${
                         d.status === 'Picking' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                       }`}>{d.status}</span>
                    </div>
                  </div>

                  <div className="mt-8 flex gap-3">
                    <button className="flex-1 bg-white border border-slate-200 py-2.5 rounded-xl text-xs font-black text-slate-600 flex items-center justify-center space-x-2 hover:bg-slate-50">
                       <FileText size={16} />
                       <span>Packing List</span>
                    </button>
                    {d.status === 'Picking' ? (
                       <button className="flex-1 bg-orange-600 text-white py-2.5 rounded-xl text-xs font-black flex items-center justify-center space-x-2 shadow-lg shadow-orange-100">
                         <Box size={16} />
                         <span>Complete Packing</span>
                       </button>
                    ) : (
                       <button className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-xs font-black flex items-center justify-center space-x-2 shadow-lg shadow-blue-100">
                         <Send size={16} />
                         <span>Confirm Dispatch</span>
                       </button>
                    )}
                  </div>
                </div>
             </div>
           ))}
        </div>

        <div className="space-y-6">
           <div className="bg-slate-900 p-6 rounded-3xl text-white shadow-xl">
             <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6">Logistics Overview</h3>
             <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                   <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg"><Box size={18} /></div>
                      <span className="text-xs font-bold text-slate-300 uppercase">Ready</span>
                   </div>
                   <span className="text-xl font-black">18</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                   <div className="flex items-center space-x-3">
                      <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg"><CheckCircle size={18} /></div>
                      <span className="text-xs font-bold text-slate-300 uppercase">Delivered</span>
                   </div>
                   <span className="text-xl font-black">102</span>
                </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DispatchModule;

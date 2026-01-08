
import React from 'react';
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight,
  ShoppingCart,
  Cpu,
  ShieldCheck,
  Truck
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const data = [
  { name: 'Mon', po: 4, jobs: 6, dispatch: 2 },
  { name: 'Tue', po: 3, jobs: 8, dispatch: 5 },
  { name: 'Wed', po: 7, jobs: 12, dispatch: 8 },
  { name: 'Thu', po: 5, jobs: 10, dispatch: 6 },
  { name: 'Fri', po: 8, jobs: 15, dispatch: 12 },
  { name: 'Sat', po: 2, jobs: 5, dispatch: 4 },
];

const StatCard = ({ title, value, change, icon: Icon, color }: any) => (
  <div className="bg-white/60 backdrop-blur-xl p-8 rounded-[40px] shadow-[0_15px_35px_-10px_rgba(0,0,0,0.03)] border border-white group hover:shadow-2xl hover:-translate-y-1 transition-all duration-500">
    <div className="flex justify-between items-start">
      <div className="space-y-1">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{title}</p>
        <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none">{value}</h3>
      </div>
      <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center text-white shadow-xl group-hover:rotate-12 transition-all`}>
        <Icon size={24} strokeWidth={2.5} />
      </div>
    </div>
    <div className="flex items-center mt-8 text-[10px]">
      <div className="flex items-center px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg font-black uppercase tracking-widest border border-emerald-100">
        <ArrowUpRight size={14} className="mr-1" />
        {change}
      </div>
      <span className="text-slate-400 ml-3 font-bold uppercase tracking-widest">Active Growth</span>
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 px-2">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none italic">Industrial <span className="text-blue-600">Intelligence</span></h1>
          <p className="text-slate-400 font-bold text-sm tracking-[0.1em] mt-3 uppercase ml-1">Live Operational Telemetry</p>
        </div>
        <div className="bg-white/60 backdrop-blur-md px-8 py-4 rounded-[24px] border border-white shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Global Timestamp</p>
          <p className="text-lg font-black text-slate-900 uppercase tracking-tight">{new Date().toLocaleDateString('en-GB', { dateStyle: 'long' })}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard title="Open Procurement" value="12" change="+2.5%" icon={ShoppingCart} color="bg-blue-600" />
        <StatCard title="Production Load" value="38" change="+12%" icon={Cpu} color="bg-indigo-600" />
        <StatCard title="Pass Rate" value="98.2%" change="+0.4%" icon={ShieldCheck} color="bg-emerald-500" />
        <StatCard title="Outbound Flow" value="07" change="+3" icon={Truck} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white/60 backdrop-blur-xl p-10 rounded-[48px] shadow-sm border border-white">
          <div className="flex justify-between items-center mb-10 px-2">
             <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center">
               <div className="p-3 bg-blue-50 rounded-2xl text-blue-600 mr-4 border border-blue-100"><TrendingUp size={22} /></div>
               Aggregate Output
             </h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} barGap={10}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.02)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} />
                <Tooltip 
                  cursor={{fill: 'rgba(59,130,246,0.03)', radius: 12}}
                  contentStyle={{ borderRadius: '28px', border: '1px solid white', background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(30px)', boxShadow: '0 25px 50px rgba(0,0,0,0.05)', padding: '20px' }}
                />
                <Bar dataKey="po" name="Procurement" fill="#3b82f6" radius={[6, 6, 6, 6]} barSize={12} />
                <Bar dataKey="jobs" name="Workshop" fill="#6366f1" radius={[6, 6, 6, 6]} barSize={12} />
                <Bar dataKey="dispatch" name="Logistics" fill="#f59e0b" radius={[6, 6, 6, 6]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-xl p-10 rounded-[48px] shadow-sm border border-white flex flex-col">
          <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-10 flex items-center px-2">
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 mr-4 border border-indigo-100"><Package size={22} /></div>
            Flow Integrity
          </h3>
          <div className="space-y-6 flex-1">
            <div className="flex items-center justify-between p-6 bg-red-50 rounded-[32px] border border-red-100">
              <div className="flex items-center space-x-5">
                <div className="p-3 bg-red-500 rounded-2xl text-white shadow-xl shadow-red-200">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <p className="font-black text-red-900 uppercase text-[10px] tracking-widest">Inventory Conflict</p>
                  <p className="text-sm font-bold text-red-700 mt-1 uppercase">05 SKUs below threshold</p>
                </div>
              </div>
              <button className="bg-white px-6 py-2.5 rounded-xl font-black text-[10px] text-red-600 uppercase tracking-widest border border-red-100 shadow-sm hover:bg-red-600 hover:text-white transition-all">Audit</button>
            </div>

            <div className="space-y-3">
              {[
                { label: 'GRN #1092 Verified', time: '2h ago', icon: CheckCircle2, color: 'text-emerald-500' },
                { label: 'Job #JO-882 Finished', time: '4h ago', icon: Cpu, color: 'text-blue-500' },
                { label: 'QC Violation: PO #8821', time: '1d ago', icon: ShieldCheck, color: 'text-red-500' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-5 bg-white/50 backdrop-blur-sm rounded-[24px] border border-white hover:bg-white transition-all shadow-sm">
                  <div className="flex items-center space-x-4">
                    <item.icon size={16} className={item.color} strokeWidth={3} />
                    <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{item.label}</span>
                  </div>
                  <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{item.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

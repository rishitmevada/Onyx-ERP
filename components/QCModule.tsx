
import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Settings, 
  Plus, 
  Microscope, 
  FileWarning, 
  History, 
  CheckSquare, 
  MoreHorizontal, 
  X, 
  Zap, 
  Beaker, 
  Warehouse, 
  Hammer, 
  Search, 
  ChevronRight, 
  Check, 
  Image as ImageIcon, 
  FileText, 
  CheckCircle2, 
  Save
} from 'lucide-react';
import { QCReport } from '../types';
import { useSearchParams, useNavigate } from 'react-router-dom';

interface InspectionTemplate {
  id: string;
  name: string;
  type: 'Dimensions' | 'Material' | 'Surface' | 'Functional';
  params: { name: string; type: 'numeric' | 'boolean'; min?: number; max?: number; unit?: string }[];
}

const QCModule: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pending' | 'ncr' | 'history'>('pending');
  const [showNewInspection, setShowNewInspection] = useState(false);
  
  const [formStep, setFormStep] = useState(1);
  const [newInspection, setNewInspection] = useState({
    targetType: 'GRN' as 'GRN' | 'WO',
    targetId: '',
    templateId: '',
    results: {} as Record<string, any>,
    finalStatus: 'Hold' as 'Pass' | 'Fail' | 'Hold',
    notes: '',
    attachments: [] as string[]
  });

  const [templates] = useState<InspectionTemplate[]>([
    {
      id: 'T-MS-PLT',
      name: 'MS Plate Grade 250 Standard',
      type: 'Dimensions',
      params: [
        { name: 'Thickness Tolerance', type: 'numeric', min: 11.8, max: 12.2, unit: 'mm' },
        { name: 'Surface Pitting Check', type: 'boolean' },
        { name: 'Edge Flatness', type: 'numeric', min: 0, max: 0.5, unit: 'mm' }
      ]
    },
    {
      id: 'T-CNC-BND',
      name: 'CNC Bending Protocol V4',
      type: 'Functional',
      params: [
        { name: 'Bend Angle', type: 'numeric', min: 89.5, max: 90.5, unit: '°' },
        { name: 'Surface Finish', type: 'boolean' }
      ]
    }
  ]);

  const [pendingChecks] = useState<Partial<QCReport>[]>([
    { id: '3', qcNumber: 'QC-2024-05-001', targetId: 'GRN-8821', targetType: 'GRN', status: 'Hold', date: '2024-05-18' },
    { id: 'QC-2024-001', qcNumber: 'QC-GRN-8821', targetId: 'GRN-8821', targetType: 'GRN', status: 'Hold', date: '2024-05-21' },
    { id: 'QC-2024-002', qcNumber: 'QC-WO-1022', targetId: 'WO-1022', targetType: 'WO', status: 'Hold', date: '2024-05-21' }
  ]);

  // Cross-module Edit handler
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId) {
      const exists = pendingChecks.find(p => p.id === editId);
      if (exists) {
        setNewInspection({
          ...newInspection,
          targetId: exists.targetId || '',
          targetType: exists.targetType || 'GRN',
          templateId: 'T-MS-PLT'
        });
        setShowNewInspection(true);
        setFormStep(2); // Jump straight to results entry
      }
    }
  }, [searchParams, pendingChecks]);

  const activeTemplate = templates.find(t => t.id === newInspection.templateId);

  const handleValueChange = (paramName: string, value: any) => {
    setNewInspection(prev => ({
      ...prev,
      results: { ...prev.results, [paramName]: value }
    }));
  };

  const getParamStatus = (param: any, value: any) => {
    if (value === undefined || value === '') return 'pending';
    if (param.type === 'boolean') return value ? 'pass' : 'fail';
    const num = parseFloat(value);
    if (isNaN(num)) return 'pending';
    return (num >= (param.min || 0) && num <= (param.max || Infinity)) ? 'pass' : 'fail';
  };

  const resetModal = () => {
    setShowNewInspection(false);
    setFormStep(1);
    setNewInspection({
      targetType: 'GRN',
      targetId: '',
      templateId: '',
      results: {},
      finalStatus: 'Hold',
      notes: '',
      attachments: []
    });
    navigate('/qc', { replace: true });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center uppercase tracking-tight">
            <ShieldCheck className="mr-2 text-emerald-600" size={28} />
            Quality Control & Compliance
          </h1>
          <p className="text-slate-500 font-medium text-sm uppercase tracking-wider">Protocol Enforcement Registry</p>
        </div>
        <div className="flex gap-2">
           <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-bold flex items-center space-x-2 hover:bg-slate-50 transition-all shadow-sm">
             <Settings size={18} />
             <span>Templates</span>
           </button>
           <button 
             onClick={() => setShowNewInspection(true)}
             className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center space-x-2 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
           >
             <Plus size={20} />
             <span>New Inspection</span>
           </button>
        </div>
      </div>

      <div className="flex space-x-1 bg-slate-100 p-1 rounded-2xl w-fit border border-slate-200">
        {[
          { id: 'pending', label: 'Inspection Queue', icon: Microscope },
          { id: 'ncr', label: 'Non-Compliance', icon: FileWarning },
          { id: 'history', label: 'QC History', icon: History }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center space-x-2 ${activeTab === tab.id ? 'bg-white text-emerald-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <tab.icon size={16} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'pending' && (
            <div className="space-y-6">
              {pendingChecks.map(check => (
                <div key={check.id} className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden flex flex-col group hover:border-emerald-200 transition-all">
                  <div className="p-8 bg-slate-50 border-b border-slate-100 flex justify-between items-start">
                    <div className="flex items-center space-x-4">
                      <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center border border-slate-200 text-emerald-600 shadow-sm">
                        <CheckSquare size={28} />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{check.qcNumber}</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-100 text-amber-700">Awaiting Analysis</span>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">Report: {check.targetId}</h3>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{check.targetType} Target</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Issue Date</p>
                       <p className="text-sm font-black text-slate-900">{check.date}</p>
                    </div>
                  </div>
                  <div className="p-8 flex gap-4">
                     <button onClick={() => { setNewInspection({...newInspection, targetId: check.targetId || '', targetType: check.targetType as any}); setShowNewInspection(true); setFormStep(2); }} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20 active:scale-95 transition-all">Begin Field Inspection</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showNewInspection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[48px] w-full max-w-6xl h-full flex flex-col shadow-2xl animate-in slide-in-from-bottom-8 duration-500 border border-white/20 overflow-hidden">
            <div className="flex border-b border-slate-100 shrink-0">
               <div className="flex-1 p-8 bg-slate-900 text-white flex justify-between items-center relative overflow-hidden">
                  <div className="flex items-center space-x-5 relative z-10">
                    <div className="w-16 h-16 bg-emerald-500 rounded-3xl flex items-center justify-center shadow-2xl">
                      <Microscope size={32} />
                    </div>
                    <div>
                      <h2 className="text-3xl font-black tracking-tight">{searchParams.get('edit') ? 'Update QC Analysis' : 'Conduct QC Analysis'}</h2>
                      <p className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] flex items-center mt-1">Live QA Protocol Enforcement</p>
                    </div>
                  </div>
               </div>
               <div className="p-8 bg-white flex items-center space-x-8">
                  <button onClick={resetModal} className="p-3 hover:bg-slate-100 rounded-full transition-all text-slate-400">
                    <X size={28} />
                  </button>
               </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 bg-slate-50/30">
               <div className="max-w-2xl mx-auto space-y-10 py-10 text-center">
                  {formStep === 1 && (
                    <div className="space-y-10 animate-in fade-in zoom-in-95 duration-300 text-left">
                       <h3 className="text-3xl font-black text-slate-900 tracking-tight text-center uppercase">Target Definition</h3>
                       <div className="grid grid-cols-2 gap-6">
                          {(['GRN', 'WO'] as const).map(type => (
                            <button key={type} onClick={() => setNewInspection({...newInspection, targetType: type})} className={`p-8 rounded-[40px] text-left border-4 transition-all ${newInspection.targetType === type ? 'bg-white border-emerald-500 shadow-2xl' : 'bg-slate-50 border-transparent hover:bg-white'}`}>
                               <h5 className="text-xl font-black text-slate-900 mb-2">{type === 'GRN' ? 'Material Receipt' : 'Production Job'}</h5>
                               <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">{type === 'GRN' ? 'Inbound Logistics' : 'Shop Floor Output'}</p>
                            </button>
                          ))}
                       </div>
                       <div className="space-y-6">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Selection & Template</label>
                          <select className="w-full px-5 py-4 bg-white rounded-3xl border border-slate-200 outline-none font-black text-slate-900" value={newInspection.targetId} onChange={(e) => setNewInspection({...newInspection, targetId: e.target.value})}>
                             <option value="">Select ID...</option>
                             <option value="GRN-8821">GRN-8821 (Bharat Steels)</option>
                             <option value="WO-1022">WO-1022 (Main Chassis)</option>
                          </select>
                          <select className="w-full px-5 py-4 bg-white rounded-3xl border border-slate-200 outline-none font-black text-slate-900" value={newInspection.templateId} onChange={(e) => setNewInspection({...newInspection, templateId: e.target.value})}>
                             <option value="">Select Template...</option>
                             {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                          </select>
                       </div>
                    </div>
                  )}

                  {formStep === 2 && activeTemplate && (
                    <div className="space-y-8 animate-in slide-in-from-right-10 duration-500 text-left">
                       <h3 className="text-3xl font-black text-slate-900 tracking-tight text-center uppercase">Audit Metrics</h3>
                       <div className="grid gap-4">
                          {activeTemplate.params.map((param, idx) => {
                             const val = newInspection.results[param.name];
                             const status = getParamStatus(param, val);
                             return (
                                <div key={idx} className={`p-6 rounded-[28px] border-2 flex items-center justify-between gap-6 transition-all ${status === 'pass' ? 'bg-emerald-50 border-emerald-100' : status === 'fail' ? 'bg-red-50 border-red-100' : 'bg-white border-slate-100'}`}>
                                   <div>
                                      <h5 className="font-black text-slate-900 leading-tight">{param.name}</h5>
                                      {param.type === 'numeric' && <p className="text-[9px] font-black text-slate-400 mt-1 uppercase tracking-tighter italic">Required: {param.min}-{param.max} {param.unit}</p>}
                                   </div>
                                   {param.type === 'numeric' ? (
                                      <input type="number" className="w-32 px-4 py-3 bg-white rounded-xl border border-slate-200 outline-none font-black text-lg text-slate-900" value={val || ''} onChange={(e) => handleValueChange(param.name, e.target.value)} />
                                   ) : (
                                      <div className="flex bg-slate-200 p-1 rounded-xl">
                                         <button onClick={() => handleValueChange(param.name, true)} className={`px-5 py-2 rounded-lg text-[9px] font-black uppercase ${val === true ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400'}`}>Pass</button>
                                         <button onClick={() => handleValueChange(param.name, false)} className={`px-5 py-2 rounded-lg text-[9px] font-black uppercase ${val === false ? 'bg-red-500 text-white shadow-sm' : 'text-slate-400'}`}>Fail</button>
                                      </div>
                                   )}
                                </div>
                             );
                          })}
                       </div>
                    </div>
                  )}

                  {formStep === 3 && (
                    <div className="space-y-8 animate-in zoom-in-95 duration-300">
                       <h3 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Final Disposition</h3>
                       <div className="grid gap-3 pt-6">
                          {(['Pass', 'Hold', 'Fail'] as const).map(status => (
                            <button key={status} onClick={() => setNewInspection({...newInspection, finalStatus: status})} className={`p-6 rounded-3xl flex items-center justify-between border-4 transition-all ${newInspection.finalStatus === status ? `bg-white border-slate-900 shadow-2xl` : 'bg-slate-50 border-transparent text-slate-400'}`}>
                               <h5 className="font-black uppercase tracking-widest">{status === 'Pass' ? 'Authorize Release' : status === 'Hold' ? 'Quarantine Item' : 'Reject Material'}</h5>
                               {newInspection.finalStatus === status && <CheckCircle2 className="text-slate-900" size={24} />}
                            </button>
                          ))}
                       </div>
                    </div>
                  )}
               </div>
            </div>

            <div className="p-10 bg-white border-t border-slate-100 shrink-0 flex justify-end gap-4 px-12">
               <button onClick={resetModal} className="px-10 py-5 text-xs font-black uppercase tracking-widest text-slate-400">Abort</button>
               {formStep > 1 && <button onClick={() => setFormStep(formStep - 1)} className="px-8 py-5 bg-slate-100 text-slate-600 rounded-3xl font-black uppercase tracking-widest text-xs">Previous Step</button>}
               {formStep < 3 ? (
                 <button onClick={() => setFormStep(formStep + 1)} className="bg-slate-900 text-white px-12 py-5 rounded-3xl font-black uppercase tracking-widest text-xs">Next Phase <ChevronRight size={18} className="ml-2" /></button>
               ) : (
                 <button onClick={resetModal} className="bg-emerald-600 text-white px-16 py-5 rounded-3xl font-black uppercase tracking-widest text-xs shadow-2xl active:scale-95 transition-all flex items-center gap-2">
                   Commit Audit Results <Save size={18} />
                 </button>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QCModule;

import React, { useState } from 'react';
import { Search, Wifi, MessageSquare, Phone, Loader2, AlertTriangle, Clock, Car } from 'lucide-react';
import { Driver, DriverStatus } from '../types';
import { analyzeDriverIssue } from '../services/geminiService';

interface DriverListProps {
  drivers: Driver[];
  selectedDriverId: string | null;
  onSelectDriver: (id: string) => void;
  onCallDriver: (driver: Driver) => void;
}

const DriverList: React.FC<DriverListProps> = ({ drivers, selectedDriverId, onSelectDriver, onCallDriver }) => {
  const [filter, setFilter] = useState<'ALL' | 'DRIVING' | 'PARKED'>('ALL');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  const filteredDrivers = drivers.filter(d => {
    if (filter === 'ALL') return true;
    if (filter === 'DRIVING') return d.status === DriverStatus.DRIVING || d.status === DriverStatus.ON_TIME || d.status === DriverStatus.ISSUE;
    if (filter === 'PARKED') return d.status === DriverStatus.PARKED;
    return true;
  });

  const selectedDriver = drivers.find(d => d.id === selectedDriverId);

  const handleAnalyze = async () => {
    if (!selectedDriver) return;
    setIsAnalyzing(true);
    setAiAnalysis(null);
    const result = await analyzeDriverIssue(selectedDriver);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="h-full w-[400px] bg-white border-r border-gray-200 flex flex-col shadow-sm z-10 shrink-0">
      {/* Header */}
      <div className="p-6 pb-2">
        <div className="text-xs font-medium text-gray-400 mb-1">Taxi!</div>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Drivers</h1>

        {/* Search */}
        <div className="relative mb-6">
          <input
            type="text"
            placeholder="Search"
            className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2.5 pl-4 pr-10 text-sm outline-none focus:border-blue-500 transition-colors"
          />
          <Search className="absolute right-3 top-2.5 text-gray-400" size={18} />
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <TabButton 
            label={`ALL (${drivers.length})`} 
            active={filter === 'ALL'} 
            onClick={() => setFilter('ALL')} 
          />
          <TabButton 
            label="DRIVING" 
            active={filter === 'DRIVING'} 
            onClick={() => setFilter('DRIVING')} 
          />
          <TabButton 
            label="PARKED" 
            active={filter === 'PARKED'} 
            onClick={() => setFilter('PARKED')} 
          />
        </div>
      </div>

      {/* List Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {/* If a driver is selected, show detailed view at top or as expanded card */}
        {selectedDriver && (
          <div className="bg-white border-b-4 border-gray-50 p-0 animate-in fade-in duration-300">
            <div className="p-5 border-b border-gray-100 bg-white">
                <div className="flex items-start gap-3 mb-4">
                    <img src={selectedDriver.avatar} alt={selectedDriver.name} className="w-12 h-12 rounded-full object-cover" />
                    <div className="flex-1">
                        <div className="flex justify-between items-start">
                             <h3 className="font-bold text-slate-900">{selectedDriver.name}</h3>
                             <button 
                                onClick={(e) => { e.stopPropagation(); onCallDriver(selectedDriver); }}
                                className="p-1.5 bg-green-50 text-green-600 rounded-full hover:bg-green-100 transition-colors"
                             >
                                <Phone size={14} fill="currentColor" />
                             </button>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                            <span className="flex items-center gap-1"><div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center text-[8px]">ID</div> {selectedDriver.id}</span>
                            <span className="flex items-center gap-1"><Car size={12}/> {selectedDriver.plateNumber}</span>
                        </div>
                    </div>
                </div>

                {selectedDriver.currentOrder && (
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="bg-gray-50 p-3 border-b border-gray-100">
                            <div className="text-xs font-semibold text-gray-900 mb-2">Order details</div>
                            {selectedDriver.currentOrder.status === 'issue' && (
                                <div className="bg-red-50 text-red-500 px-3 py-2 rounded-md text-xs font-bold flex items-center gap-2 mb-2">
                                    <AlertTriangle size={14} />
                                    {selectedDriver.currentOrder.issueDescription}
                                </div>
                            )}
                             <div className="flex justify-between items-center text-xs text-gray-500">
                                <span className="font-mono font-medium">{selectedDriver.currentOrder.id}</span>
                                <span className="flex items-center gap-1"><Clock size={12}/> {selectedDriver.currentOrder.time}</span>
                            </div>
                             <div className="text-xs text-gray-500 mt-1">
                                {selectedDriver.currentOrder.distance} | {selectedDriver.currentOrder.duration}
                            </div>
                        </div>
                        <div className="p-4 relative">
                            {/* Timeline Line */}
                            <div className="absolute left-[29px] top-[24px] bottom-[24px] w-0.5 bg-gray-200 border-l border-dashed border-gray-300"></div>
                            
                            <div className="flex gap-3 mb-4 relative z-10">
                                <div className="w-3 h-3 rounded-full border-2 border-slate-800 bg-white mt-1 shrink-0"></div>
                                <div>
                                    <p className="text-xs text-gray-500 max-w-[200px] leading-relaxed">{selectedDriver.currentOrder.pickup}</p>
                                </div>
                            </div>
                             <div className="flex gap-3 relative z-10">
                                <div className="w-3 h-3 rounded-full border-2 border-slate-800 bg-slate-800 mt-1 shrink-0"></div>
                                <div>
                                    <p className="text-xs text-gray-500 max-w-[200px] leading-relaxed">{selectedDriver.currentOrder.dropoff}</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-3 bg-gray-50 border-t border-gray-100 text-center">
                            {!aiAnalysis ? (
                                <button 
                                    onClick={handleAnalyze}
                                    disabled={isAnalyzing}
                                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center justify-center gap-2 w-full"
                                >
                                    {isAnalyzing ? <Loader2 size={14} className="animate-spin"/> : <MessageSquare size={14}/>}
                                    {isAnalyzing ? 'Analysing...' : 'Ask AI to Resolve Issue'}
                                </button>
                            ) : (
                                <div className="text-left">
                                    <div className="text-[10px] uppercase font-bold text-blue-600 mb-1">AI Suggestion</div>
                                    <p className="text-xs text-gray-700 leading-relaxed italic">"{aiAnalysis}"</p>
                                    <button onClick={() => setAiAnalysis(null)} className="text-[10px] text-gray-400 mt-2 hover:underline">Clear</button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
          </div>
        )}

        {filteredDrivers.map(driver => {
            if (driver.id === selectedDriverId) return null; // Skip currently selected (shown at top)
            
            let statusColor = 'bg-gray-100 text-gray-600';
            if (driver.status === DriverStatus.DRIVING) statusColor = 'bg-blue-50 text-blue-600';
            if (driver.status === DriverStatus.ON_TIME) statusColor = 'bg-blue-50 text-blue-600';
            if (driver.status === DriverStatus.ISSUE) statusColor = 'bg-red-50 text-red-500';

            return (
                <div 
                    key={driver.id}
                    onClick={() => onSelectDriver(driver.id)}
                    className="p-5 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors flex items-center justify-between group"
                >
                    <div className="flex items-center gap-3">
                        <img src={driver.avatar} alt={driver.name} className="w-10 h-10 rounded-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                        <div>
                            <h4 className="text-sm font-bold text-slate-700 group-hover:text-slate-900">{driver.name}</h4>
                             <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                                {/* Fake rating or secondary info */}
                                <span>4.9 ★</span>
                            </div>
                        </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${statusColor}`}>
                        {driver.status}
                    </span>
                </div>
            );
        })}
      </div>
    </div>
  );
};

const TabButton: React.FC<{ label: string; active?: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`pb-3 px-4 text-xs font-bold transition-all relative ${
      active ? 'text-slate-900' : 'text-gray-400 hover:text-gray-600'
    }`}
  >
    {label}
    {active && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-slate-900 rounded-t-full"></div>}
  </button>
);

export default DriverList;
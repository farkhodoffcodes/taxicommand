import React, { useEffect, useState } from 'react';
import { Phone, Mic, MicOff, VideoOff } from 'lucide-react';
import { Driver } from '../types';

interface CallOverlayProps {
  driver: Driver;
  onEndCall: () => void;
}

const CallOverlay: React.FC<CallOverlayProps> = ({ driver, onEndCall }) => {
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setDuration(p => p + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl p-8 w-80 flex flex-col items-center shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-50 to-white -z-10"></div>
        
        <div className="relative mb-6">
            <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-20"></div>
            <img src={driver.avatar} alt={driver.name} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg relative z-10" />
            <div className={`absolute bottom-1 right-1 w-5 h-5 border-2 border-white rounded-full z-20 ${driver.status === 'Issue' ? 'bg-red-500' : 'bg-green-500'}`}></div>
        </div>

        <h2 className="text-xl font-bold text-slate-900">{driver.name}</h2>
        <p className="text-sm text-gray-500 mb-2">{driver.phoneNumber}</p>
        <div className="text-lg font-mono font-medium text-slate-700 mb-8">{formatTime(duration)}</div>

        <div className="flex items-center gap-6 w-full justify-center">
            <button 
                onClick={() => setIsMuted(!isMuted)}
                className={`p-4 rounded-full transition-colors ${isMuted ? 'bg-slate-200 text-slate-600' : 'bg-gray-100 text-slate-900 hover:bg-gray-200'}`}
            >
                {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
            <button 
                onClick={onEndCall}
                className="p-4 rounded-full bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-200 transition-transform hover:scale-105"
            >
                <Phone size={28} className="rotate-[135deg]" />
            </button>
            <button className="p-4 rounded-full bg-gray-100 text-slate-900 hover:bg-gray-200 transition-colors">
                <VideoOff size={24} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default CallOverlay;
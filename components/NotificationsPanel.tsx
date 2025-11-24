import React from 'react';
import { Check, AlertTriangle, Info, Clock } from 'lucide-react';
import { Notification } from '../types';

interface NotificationsPanelProps {
  notifications: Notification[];
}

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ notifications }) => {
  return (
    <div className="h-full w-[400px] bg-white border-r border-gray-200 flex flex-col shadow-sm z-10 shrink-0">
      <div className="p-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            Notifications 
            <span className="text-xs font-normal bg-red-100 text-red-600 px-2 py-0.5 rounded-full">{notifications.filter(n => !n.read).length} new</span>
        </h1>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
        {notifications.map(note => (
            <div key={note.id} className={`p-4 rounded-xl border ${note.read ? 'bg-white border-gray-100' : 'bg-blue-50/50 border-blue-100'} transition-all hover:shadow-md animate-in slide-in-from-left-2 duration-300`}>
                <div className="flex gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 
                        ${note.type === 'warning' ? 'bg-red-100 text-red-500' : note.type === 'success' ? 'bg-green-100 text-green-500' : 'bg-blue-100 text-blue-500'}`}>
                        {note.type === 'warning' ? <AlertTriangle size={16}/> : note.type === 'success' ? <Check size={16}/> : <Info size={16}/>}
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-slate-900">{note.title}</h4>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{note.message}</p>
                        <div className="flex items-center gap-1 mt-2 text-[10px] text-gray-400">
                            <Clock size={10} /> {note.time}
                        </div>
                    </div>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};
export default NotificationsPanel;
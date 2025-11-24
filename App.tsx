import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DriverList from './components/DriverList';
import NotificationsPanel from './components/NotificationsPanel';
import MapComponent from './components/MapComponent';
import CallOverlay from './components/CallOverlay';
import { MOCK_DRIVERS, MOCK_NOTIFICATIONS } from './constants';
import { Driver } from './types';

const App: React.FC = () => {
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>('ID987623');
  const [currentView, setCurrentView] = useState<'drivers' | 'notifications'>('drivers');
  const [callingDriver, setCallingDriver] = useState<Driver | null>(null);

  return (
    <div className="flex h-screen w-screen bg-gray-100 overflow-hidden font-sans text-slate-900">
      <Sidebar 
        activeView={currentView} 
        onChangeView={setCurrentView}
      />
      
      <div className="flex flex-1 h-full relative">
        {/* Left Panel Area - Switches between Driver List and Notifications */}
        {currentView === 'drivers' ? (
          <DriverList 
            drivers={MOCK_DRIVERS} 
            selectedDriverId={selectedDriverId}
            onSelectDriver={setSelectedDriverId}
            onCallDriver={setCallingDriver}
          />
        ) : (
          <NotificationsPanel notifications={MOCK_NOTIFICATIONS} />
        )}

        {/* Map Area */}
        <MapComponent 
          drivers={MOCK_DRIVERS}
          selectedDriverId={selectedDriverId}
          onSelectDriver={setSelectedDriverId}
          onCallDriver={setCallingDriver}
        />
        
        {/* Call Overlay */}
        {callingDriver && (
            <CallOverlay 
                driver={callingDriver} 
                onEndCall={() => setCallingDriver(null)} 
            />
        )}
      </div>
    </div>
  );
};

export default App;
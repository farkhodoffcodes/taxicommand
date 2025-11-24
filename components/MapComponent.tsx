import React, { useEffect, useRef, useState } from 'react';
import { Driver, DriverStatus } from '../types';
import { MAP_CENTER } from '../constants';
import { MessageSquare, Phone, MapPin, Layers, Satellite, Sun, Moon } from 'lucide-react';

interface MapComponentProps {
  drivers: Driver[];
  selectedDriverId: string | null;
  onSelectDriver: (id: string) => void;
  onCallDriver: (driver: Driver) => void;
}

declare global {
  interface Window {
    L: any;
  }
}

const MapComponent: React.FC<MapComponentProps> = ({ drivers, selectedDriverId, onSelectDriver, onCallDriver }) => {
  const mapRef = useRef<any>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const mapContainerId = 'leaflet-map-container';
  const [popupPosition, setPopupPosition] = useState<{x: number, y: number} | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [mapMode, setMapMode] = useState<'light' | 'dark' | 'satellite'>('light');

  useEffect(() => {
    if (!window.L) return;

    // Initialize Map
    if (!mapRef.current) {
      mapRef.current = window.L.map(mapContainerId, {
        zoomControl: false,
        attributionControl: false
      }).setView([MAP_CENTER.lat, MAP_CENTER.lng], 15);

      // Custom Zoom Control bottom left
      window.L.control.zoom({
        position: 'bottomleft'
      }).addTo(mapRef.current);
    }

    const map = mapRef.current;
    
    // Clean up previous layers
    map.eachLayer((layer: any) => {
        if (layer instanceof window.L.TileLayer) {
            map.removeLayer(layer);
        }
    });

    // Update Tile Layer based on mode
    let tileUrl = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
    if (mapMode === 'dark') tileUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    if (mapMode === 'satellite') tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

    window.L.tileLayer(tileUrl, {
        maxZoom: 20
    }).addTo(map);

  }, [mapMode]);

  // Update Markers
  useEffect(() => {
    if (!mapRef.current || !window.L) return;

    drivers.forEach(driver => {
      const isSelected = driver.id === selectedDriverId;
      
      const rotationStyle = `transform: rotate(${driver.rotation}deg);`;
      let labelColorClass = 'bg-slate-800 text-white';
      if (driver.status === DriverStatus.ISSUE) labelColorClass = 'bg-red-500 text-white';
      if (driver.status === DriverStatus.DRIVING) labelColorClass = 'bg-yellow-400 text-slate-900';

      const labelHtml = `
        <div class="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-md text-[10px] font-bold shadow-sm ${labelColorClass} ${isSelected ? 'z-50' : 'z-0'}">
            ${driver.plateNumber}
        </div>
      `;

      const carIconHtml = `
        <div class="relative w-12 h-12 flex items-center justify-center taxi-icon-wrapper group">
            ${labelHtml}
            <div class="w-8 h-10 bg-yellow-400 rounded-lg shadow-md border border-yellow-500 flex flex-col items-center justify-center transition-transform" style="${rotationStyle}">
                 <div class="w-6 h-2 bg-slate-800 rounded-sm mb-1 opacity-20"></div>
                 <div class="w-6 h-3 bg-slate-800 rounded-sm opacity-80"></div>
            </div>
            ${isSelected ? '<div class="absolute w-16 h-16 bg-blue-500 rounded-full opacity-20 animate-ping"></div>' : ''}
        </div>
      `;

      const icon = window.L.divIcon({
        className: 'custom-marker',
        html: carIconHtml,
        iconSize: [48, 48],
        iconAnchor: [24, 24]
      });

      if (markersRef.current[driver.id]) {
        markersRef.current[driver.id].setIcon(icon);
        markersRef.current[driver.id].setLatLng([driver.location.lat, driver.location.lng]);
        markersRef.current[driver.id].setZIndexOffset(isSelected ? 1000 : 0);
      } else {
        const marker = window.L.marker([driver.location.lat, driver.location.lng], { icon })
          .addTo(mapRef.current)
          .on('click', () => onSelectDriver(driver.id));
        
        markersRef.current[driver.id] = marker;
      }
    });
  }, [drivers, selectedDriverId, onSelectDriver]);

  // Pan to selected driver
  useEffect(() => {
    if (selectedDriverId && mapRef.current && markersRef.current[selectedDriverId]) {
       const driver = drivers.find(d => d.id === selectedDriverId);
       if(driver) {
           mapRef.current.flyTo([driver.location.lat, driver.location.lng], 16, {
               duration: 1.5
           });
       }
    }
  }, [selectedDriverId, drivers]);

  // Update Popup Position Logic
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    const updatePosition = () => {
        if (selectedDriverId) {
            const driver = drivers.find(d => d.id === selectedDriverId);
            if (driver) {
                // Get container point (x,y on screen)
                const point = map.latLngToContainerPoint([driver.location.lat, driver.location.lng]);
                setPopupPosition(point);
            }
        } else {
            setPopupPosition(null);
        }
    };

    map.on('move', updatePosition);
    map.on('zoom', updatePosition);
    map.on('moveend', updatePosition);
    
    // Initial call to set position if driver is already selected
    updatePosition();

    return () => {
        map.off('move', updatePosition);
        map.off('zoom', updatePosition);
        map.off('moveend', updatePosition);
    };
  }, [selectedDriverId, drivers]);


  const selectedDriver = drivers.find(d => d.id === selectedDriverId);

  return (
    <div className="relative flex-1 h-full bg-gray-200 overflow-hidden group">
      <div id={mapContainerId} className="w-full h-full z-0" />
      
      {/* Map Settings Toggle */}
      <div className="absolute top-4 right-4 z-[400] flex flex-col items-end gap-2">
         <div className="flex gap-2">
            <button 
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 rounded-lg shadow-sm transition-all ${showSettings ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
                <Layers size={18} />
            </button>
         </div>
         
         {/* Settings Panel */}
         {showSettings && (
             <div className="bg-white rounded-xl shadow-xl p-3 w-48 animate-in slide-in-from-top-2 duration-200">
                <div className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Map Style</div>
                <div className="space-y-1">
                    <button 
                        onClick={() => setMapMode('light')}
                        className={`w-full text-left px-3 py-2 text-sm rounded-lg flex items-center gap-2 ${mapMode === 'light' ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50 text-slate-700'}`}
                    >
                        <Sun size={14} /> Light
                    </button>
                    <button 
                        onClick={() => setMapMode('dark')}
                        className={`w-full text-left px-3 py-2 text-sm rounded-lg flex items-center gap-2 ${mapMode === 'dark' ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50 text-slate-700'}`}
                    >
                        <Moon size={14} /> Dark
                    </button>
                    <button 
                        onClick={() => setMapMode('satellite')}
                        className={`w-full text-left px-3 py-2 text-sm rounded-lg flex items-center gap-2 ${mapMode === 'satellite' ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50 text-slate-700'}`}
                    >
                        <Satellite size={14} /> Satellite
                    </button>
                </div>
             </div>
         )}
      </div>

      {selectedDriver && popupPosition && (
        <div 
            className="absolute z-[500]"
            style={{ 
                left: popupPosition.x, 
                top: popupPosition.y,
                transform: 'translate(-50%, -100%)',
                marginTop: '-40px' // Offset to sit above marker
            }}
        >
             <div className="bg-white rounded-2xl shadow-xl p-4 w-[280px] animate-in fade-in zoom-in duration-300 relative">
                {/* Close / Info icon top right */}
                 <div className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 cursor-pointer" onClick={(e) => { e.stopPropagation(); onSelectDriver(''); }}>
                     <div className="w-4 h-4 border border-current rounded-full flex items-center justify-center text-[10px] font-serif">x</div>
                 </div>

                 <div className="flex items-center gap-3 mb-3">
                    <div className="relative">
                         <img src={selectedDriver.avatar} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"/>
                         <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${selectedDriver.status === DriverStatus.ISSUE ? 'bg-red-500' : 'bg-green-500'}`}></div>
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 leading-tight">{selectedDriver.name}</h3>
                         <div className="flex items-center mt-1">
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                                <div className="w-7 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-slate-900"></div>
                                <span className="ml-2 text-[10px] font-medium text-gray-500">Show the route</span>
                            </label>
                        </div>
                    </div>
                 </div>

                 <div className="space-y-1 mb-4">
                     <div className="flex items-center text-xs text-gray-500">
                         <span className="w-4 flex justify-center mr-2">@</span>
                         {selectedDriver.id}
                     </div>
                     <div className="flex items-center text-xs text-gray-500">
                         <span className="w-4 flex justify-center mr-2 font-serif font-bold">#</span>
                         {selectedDriver.currentOrder?.id || 'No active order'}
                     </div>
                     <div className="flex items-center text-xs text-gray-500">
                         <MapPin size={12} className="mr-2 ml-0.5"/>
                         {selectedDriver.location.lat.toFixed(4)}°N {selectedDriver.location.lng.toFixed(4)}°W
                     </div>
                 </div>

                 <div className="flex gap-2">
                     <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-slate-700 py-2 rounded-lg flex items-center justify-center transition-colors">
                         <MessageSquare size={16} />
                     </button>
                     <button 
                        onClick={() => onCallDriver(selectedDriver)}
                        className="flex-[2] bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg flex items-center justify-center transition-colors font-semibold text-sm shadow-md shadow-green-200"
                    >
                         <Phone size={16} className="mr-2 fill-current"/> Call
                     </button>
                 </div>
             </div>
             {/* Triangle pointer */}
             <div className="w-4 h-4 bg-white transform rotate-45 absolute bottom-[-8px] left-1/2 -translate-x-1/2 shadow-sm z-[499]"></div>
        </div>
      )}
    </div>
  );
};

export default MapComponent;
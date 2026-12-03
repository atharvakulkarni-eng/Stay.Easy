import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Property } from '../../types/index.ts';
import { MapPin, GraduationCap } from 'lucide-react';

interface InteractiveMapProps {
  properties: Property[];
  selectedProperty?: Property | null;
  onSelectProperty: (property: Property) => void;
  activeLocality?: string;
  onSelectLocality?: (locality: string) => void;
}

// Full set of PCMC & Pune student colleges
const PUNE_PCMC_COLLEGES = [
  { name: 'Indira College of Engg (ICEM) Tathawade', lat: 18.6142, lng: 73.7480, area: 'Tathawade' },
  { name: 'JSPM Imperial College Tathawade', lat: 18.6198, lng: 73.7512, area: 'Tathawade' },
  { name: 'PCCOER Ravet, PCMC', lat: 18.6472, lng: 73.7431, area: 'Ravet' },
  { name: 'PCCOE Akurdi, PCMC', lat: 18.6530, lng: 73.7620, area: 'Pimpri/Akurdi' },
  { name: 'Dr. D.Y. Patil Institute of Tech Pimpri', lat: 18.6250, lng: 73.8050, area: 'Pimpri' },
  { name: 'Dr. D.Y. Patil College of Engg Akurdi', lat: 18.6512, lng: 73.7612, area: 'Akurdi' },
  { name: 'Balaji University (BIMM) Wakad', lat: 18.6012, lng: 73.7543, area: 'Wakad' },
  { name: 'Symbiosis Infotech Hinjewadi', lat: 18.5912, lng: 73.7389, area: 'Hinjewadi' },
  { name: 'Dr. D.Y. Patil Parandwadi', lat: 18.7231, lng: 73.6845, area: 'Parandwadi' },
  { name: 'Nutan Maharashtra / MIMER Talegaon', lat: 18.7324, lng: 73.6789, area: 'Talegaon' },
];

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  properties,
  selectedProperty,
  onSelectProperty,
  activeLocality,
  onSelectLocality,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Initialize Leaflet map centered on PCMC / Tathawade / Ravet student cluster
      const map = L.map(mapContainerRef.current, {
        center: [18.630, 73.755],
        zoom: 12,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear previous markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Add College landmark markers for Indira, JSPM, PCCOER, PCCOE, etc.
    PUNE_PCMC_COLLEGES.forEach((college) => {
      const collegeIcon = L.divIcon({
        className: 'college-map-pin',
        html: `
          <div style="background-color: #0f172a; color: #38bdf8; padding: 4px 8px; border-radius: 8px; font-size: 11px; font-weight: bold; border: 1.5px solid #0284c7; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,0.25); display: flex; align-items: center; gap: 4px;">
            🎓 <span>${college.name}</span>
          </div>
        `,
        iconSize: [140, 30],
        iconAnchor: [70, 15],
      });

      const marker = L.marker([college.lat, college.lng], { icon: collegeIcon })
        .addTo(map)
        .bindPopup(`<b>${college.name}</b><br><span style="font-size: 11px; color: #64748b;">${college.area}, Pune / PCMC</span>`);
      
      markersRef.current.push(marker);
    });

    // Add Property accommodation markers
    properties.forEach((prop) => {
      const isSelected = selectedProperty?.id === prop.id;
      const categoryColor = prop.category === 'mess' ? '#ea580c' : prop.category === 'pg' ? '#0d9488' : prop.category === 'hostel' ? '#2563eb' : '#059669';

      const propIcon = L.divIcon({
        className: 'property-map-pin',
        html: `
          <div style="background-color: ${isSelected ? '#0f172a' : 'white'}; color: ${isSelected ? 'white' : '#0f172a'}; padding: 4px 8px; border-radius: 9999px; font-size: 11px; font-weight: bold; border: 2px solid ${categoryColor}; white-space: nowrap; box-shadow: 0 4px 10px rgba(0,0,0,0.2); cursor: pointer;">
            ₹${prop.price.toLocaleString('en-IN')}/mo
          </div>
        `,
        iconSize: [85, 28],
        iconAnchor: [42, 14],
      });

      const marker = L.marker([prop.coordinates.lat, prop.coordinates.lng], { icon: propIcon })
        .addTo(map)
        .on('click', () => {
          onSelectProperty(prop);
        });

      // Bind detailed preview popup
      marker.bindPopup(`
        <div style="min-width: 190px; font-family: inherit;">
          <img src="${prop.images[0]}" style="width: 100%; height: 95px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;" />
          <div style="font-weight: bold; font-size: 13px; margin-bottom: 2px;">${prop.title}</div>
          <div style="color: #64748b; font-size: 11px; margin-bottom: 4px;">${prop.locality}, PCMC</div>
          <div style="font-weight: bold; color: #0f172a; font-size: 14px;">₹${prop.price.toLocaleString('en-IN')}<span style="font-size: 10px; font-weight: normal; color: #64748b;"> / mo</span></div>
        </div>
      `);

      markersRef.current.push(marker);
    });

    // Pan to selected property if given
    if (selectedProperty) {
      map.flyTo([selectedProperty.coordinates.lat, selectedProperty.coordinates.lng], 14, {
        duration: 1.2,
      });
    }
  }, [properties, selectedProperty, onSelectProperty]);

  const localities = ['All Localities', 'Tathawade', 'Ravet', 'Wakad', 'Pimpri', 'Parandwadi', 'Hinjewadi', 'Talegaon'];

  return (
    <div className="relative w-full h-[550px] rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-100 flex flex-col">
      {/* Quick locality chips over map */}
      <div className="absolute top-3 left-3 right-3 z-40 flex items-center gap-1.5 overflow-x-auto bg-white/95 backdrop-blur-md p-1.5 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-1 px-2 text-xs font-semibold text-slate-700 shrink-0">
          <MapPin className="w-3.5 h-3.5 text-teal-600" />
          <span>Localities:</span>
        </div>
        {localities.map((loc) => {
          const isSelected = (!activeLocality && loc === 'All Localities') || activeLocality === loc;
          return (
            <button
              key={loc}
              type="button"
              onClick={() => onSelectLocality && onSelectLocality(loc === 'All Localities' ? 'all' : loc)}
              className={`px-3 py-1 text-xs font-medium rounded-lg whitespace-nowrap cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {loc}
            </button>
          );
        })}
      </div>

      {/* Map view container */}
      <div ref={mapContainerRef} className="w-full flex-1" style={{ minHeight: '400px' }} />

      {/* Map legend */}
      <div className="bg-white px-4 py-2 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
            <span>PG</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <span>Hostel</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-600" />
            <span>Mess</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <span>Flat</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-800 font-bold">🎓 College Landmark (Indira, JSPM, PCCOE)</span>
          </div>
        </div>
        <div>
          <span>Click any marker to view details and rent</span>
        </div>
      </div>
    </div>
  );
};

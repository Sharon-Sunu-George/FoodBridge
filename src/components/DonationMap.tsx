import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import type { DonationItem } from '../types/foodbridge';

interface DonationMapProps {
  donations: DonationItem[];
}

export const DonationMap: React.FC<DonationMapProps> = ({ donations }) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        center: [12.9616, 77.6346],
        zoom: 12,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;

    // Clear existing circle markers
    map.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      }
    });

    donations.forEach((item) => {
      const marker = L.circleMarker([item.lat, item.lng], {
        radius: 9,
        fillColor: item.status === 'Available' ? '#A91D24' : '#6B655E',
        color: '#FFFFFF',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.95,
      }).addTo(map);

      const popupContent = document.createElement('div');
      popupContent.className = 'text-xs space-y-1 min-w-[160px]';
      popupContent.innerHTML = `
        <div class="font-semibold text-[#1E1E1E]">${item.foodName}</div>
        <div class="text-[#6B655E]">${item.quantity} ${item.unit} • ${item.locationName}</div>
        <div class="text-[#A91D24] font-medium pt-0.5 cursor-pointer">Tap to view details →</div>
      `;
      popupContent.addEventListener('click', () => {
        navigate(`/donations/${item.id}`);
      });

      marker.bindPopup(popupContent);
    });

    return () => {
      // Keep map instance alive across filter updates; clean up on unmount
    };
  }, [donations, navigate]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="rounded-2xl overflow-hidden border border-[#EAE3D7] shadow-xs bg-white">
      <div ref={mapContainerRef} className="w-full h-80 md:h-[480px] z-10" />
    </div>
  );
};

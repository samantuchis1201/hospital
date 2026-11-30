import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function HospitalMap({ hospitals = [], selectedId = null, onSelect }) {
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    mapRef.current = L.map(mapEl.current, { scrollWheelZoom: false }).setView([19.4326, -99.18], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(mapRef.current);
    layerRef.current = L.layerGroup().addTo(mapRef.current);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !layerRef.current || !hospitals.length) return;
    layerRef.current.clearLayers();

    hospitals.forEach((h) => {
      const active = h.id === selectedId;
      const icon = L.divIcon({
        className: 'valmont-pin',
        html: `<div style="background:${active ? '#C5A059' : '#0B1F3A'};color:${active ? '#0B1F3A' : '#fff'};width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-weight:700;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.35);font-family:Georgia,serif;">V</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([h.lat, h.lng], { icon })
        .addTo(layerRef.current)
        .bindPopup(
          `<strong>${h.name}</strong><br/><small>${h.address}</small><br/><small>Tel: ${h.phone}</small>`
        );

      marker.on('click', () => {
        if (onSelect) onSelect(h);
      });
    });

    const target = hospitals.find((h) => h.id === selectedId);
    if (target) {
      mapRef.current.flyTo([target.lat, target.lng], 13, { duration: 0.7 });
    } else {
      const cdmx = hospitals.filter((h) => h.lat < 20 && h.lat > 19);
      const pts = (cdmx.length ? cdmx : hospitals).map((h) => [h.lat, h.lng]);
      mapRef.current.fitBounds(pts, { padding: [30, 30] });
    }
  }, [hospitals, selectedId, onSelect]);

  return (
    <div
      ref={mapEl}
      style={{
        height: '380px',
        width: '100%',
        borderRadius: '16px',
        border: '1px solid #E5E7EB',
        zIndex: 1,
      }}
      aria-label="Mapa interactivo de Hospitales Valmont"
    />
  );
}

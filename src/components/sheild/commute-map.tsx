import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useSafety } from './safety-provider';

export default function CommuteMap() {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.CircleMarker | null>(null);
  const line = useRef<L.Polyline | null>(null);
  const { position, route } = useSafety();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!container.current) return;
    const m = L.map(container.current, { zoomControl: false }).setView([28.6139,77.209], 13); map.current = m;
    L.control.zoom({ position: 'topright' }).addTo(m);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors', maxZoom: 19 }).on('tileerror', () => setFailed(true)).addTo(m);
    const styles = getComputedStyle(document.documentElement); const color = styles.getPropertyValue('--map-route').trim();
    line.current = L.polyline([], { color, weight: 5 }).addTo(m);
    marker.current = L.circleMarker([28.6139,77.209], { radius: 9, color, fillColor: color, fillOpacity: .8 }).bindPopup('Illustrative map centre — enable your location').addTo(m);
    const observer = new ResizeObserver(() => m.invalidateSize()); observer.observe(container.current);
    return () => { observer.disconnect(); m.remove(); map.current = null; };
  }, []);
  useEffect(() => { if (!position || !map.current) return; marker.current?.setLatLng([position.lat,position.lng]).bindPopup('Your last known location'); map.current.setView([position.lat,position.lng], 15); }, [position]);
  useEffect(() => { line.current?.setLatLngs(route.map(p => [p.lat,p.lng])); }, [route]);
  return <div className="map-wrap"><div ref={container} className="commute-map" aria-label="OpenStreetMap commute map" />{failed && <div className="map-offline">Some map tiles are unavailable. Last known GPS remains saved.</div>}<span className="map-caption">{position ? 'Your location · recorded trip path' : 'New Delhi preview · location not enabled'}</span></div>;
}
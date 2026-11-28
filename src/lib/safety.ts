export const CANCEL_SECONDS = 15;
export const HELPLINES = [
  { number: '112', label: 'Emergency', hi: 'आपातकाल' },
  { number: '181', label: 'Women’s helpline', hi: 'महिला हेल्पलाइन' },
  { number: '1091', label: 'Women’s police', hi: 'महिला पुलिस' },
  { number: '14454', label: 'Tele-Law', hi: 'टेली-लॉ' },
] as const;
export type Position = { lat: number; lng: number };
export function voiceAction(text: string): 'alert' | 'cancel' | null {
  const normalized = text.toLowerCase().trim();
  if (normalized.includes('main surakshit hoon') || normalized.includes('मैं सुरक्षित हूँ') || normalized.includes('मैं सुरक्षित हूं') || normalized.includes('i am safe')) return 'cancel';
  if (normalized.includes('madad chahiye') || normalized.includes('मदद चाहिए') || normalized.includes('help me')) return 'alert';
  return null;
}
export function smsPayload(position: Position | null, battery: number | null) {
  return `SHEild: I need help. Last known GPS: ${position ? `${position.lat.toFixed(6)}, ${position.lng.toFixed(6)} https://maps.google.com/?q=${position.lat},${position.lng}` : 'unavailable'}. Battery: ${battery === null ? 'unavailable' : `${Math.round(battery * 100)}%`}. Please call me or 112.`;
}
export function remainingSeconds(end: number, now: number) { return Math.max(0, Math.ceil((end - now) / 1000)); }
export function formatTime(seconds: number) { return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`; }
export function distanceMeters(a: Position, b: Position) {
  const r = Math.PI / 180;
  const v = Math.sin((b.lat-a.lat)*r/2)**2 + Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lng-a.lng)*r/2)**2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(v), Math.sqrt(1-v));
}
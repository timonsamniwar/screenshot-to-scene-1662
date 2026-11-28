import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { get, set } from 'idb-keyval';
import { CANCEL_SECONDS, remainingSeconds, smsPayload, voiceAction, type Position } from '@/lib/safety';

type Contact = { name: string; phone: string };
type Preferences = { language: 'en' | 'hi'; contacts: Contact[]; pin: string; contrast: boolean; motion: boolean; setup: boolean };
type SpeechInstance = { lang: string; continuous: boolean; onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } }; resultIndex: number }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; stop: () => void };
type SafetyContext = {
  prefs: Preferences; updatePrefs: (p: Partial<Preferences>) => void; position: Position | null; route: Position[]; online: boolean;
  locationStatus: string; requestLocation: () => Promise<boolean>; tripEnd: number | null; seconds: number; startTrip: (minutes: number) => Promise<boolean>; endTrip: () => void;
  alert: 'idle' | 'countdown' | 'active'; countdown: number; trigger: () => void; cancel: () => void; message: string; setMessage: (s: string) => void;
  battery: number | null; sms: string; listening: boolean; toggleVoice: () => void; disguise: boolean; setDisguise: (s: boolean) => void;
  fakeCall: boolean; setFakeCall: (s: boolean) => void; hydrated: boolean; recording: boolean; toggleRecording: () => Promise<void>; evidenceCount: number;
};
const Context = createContext<SafetyContext | null>(null);
const defaults: Preferences = { language: 'en', contacts: [], pin: '', contrast: false, motion: false, setup: false };
export function SafetyProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(defaults);
  const [hydrated, setHydrated] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const [route, setRoute] = useState<Position[]>([]);
  const [locationStatus, setLocationStatus] = useState('Not enabled');
  const [tripEnd, setTripEnd] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [alert, setAlert] = useState<'idle' | 'countdown' | 'active'>('idle');
  const [deadline, setDeadline] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(CANCEL_SECONDS);
  const [online, setOnline] = useState(true);
  const [battery, setBattery] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [listening, setListening] = useState(false);
  const speech = useRef<SpeechInstance | null>(null);
  const [disguise, setDisguise] = useState(false);
  const [fakeCall, setFakeCall] = useState(false);
  const [recording, setRecording] = useState(false);
  const [evidenceCount, setEvidenceCount] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const updatePrefs = (p: Partial<Preferences>) => setPrefs(prev => ({ ...prev, ...p }));
  const trigger = () => { setAlert(prev => { if (prev !== 'idle') return prev; setDeadline(Date.now() + CANCEL_SECONDS * 1000); setCountdown(CANCEL_SECONDS); navigator.vibrate?.([200, 100, 200]); return 'countdown'; }); };
  const cancel = () => { setAlert('idle'); setDeadline(null); setMessage('Alert cancelled. You’re safe.'); };
  useEffect(() => {
    void get<Preferences>('sheild-preferences').then(p => { if (p) setPrefs({ ...defaults, ...p }); }).catch(() => {}).finally(() => setHydrated(true));
    void get<{ end: number | null; position: Position | null; route: Position[] }>('sheild-trip').then(t => { if (t) { setTripEnd(t.end); setPosition(t.position); setRoute(t.route); } }).catch(() => {});
    void get<number>('sheild-evidence-count').then(n => setEvidenceCount(n ?? 0)).catch(() => {});
    const status = () => setOnline(navigator.onLine); status(); window.addEventListener('online', status); window.addEventListener('offline', status);
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; addEventListener: (name: string, fn: () => void) => void; removeEventListener: (name: string, fn: () => void) => void }> };
    let cleanupBattery = () => {};
    void nav.getBattery?.().then(b => { const update = () => setBattery(b.level); update(); b.addEventListener('levelchange', update); cleanupBattery = () => b.removeEventListener('levelchange', update); });
    return () => { window.removeEventListener('online', status); window.removeEventListener('offline', status); cleanupBattery(); speech.current?.stop(); recorder.current?.stream.getTracks().forEach(t => t.stop()); };
  }, []);
  useEffect(() => { if (hydrated) void set('sheild-preferences', prefs).catch(() => setMessage('Device storage is unavailable. Preferences will not survive closing.')); document.documentElement.classList.toggle('high-contrast', prefs.contrast); document.documentElement.lang = prefs.language === 'hi' ? 'hi' : 'en'; }, [prefs, hydrated]);
  useEffect(() => { if (hydrated) void set('sheild-trip', { end: tripEnd, position, route }).catch(() => {}); }, [tripEnd, position, route, hydrated]);
  useEffect(() => { const id = window.setInterval(() => {
    if (tripEnd !== null) { const left = remainingSeconds(tripEnd, Date.now()); setSeconds(left); if (left === 0) { setTripEnd(null); trigger(); } }
    if (deadline !== null) { const left = remainingSeconds(deadline, Date.now()); setCountdown(left); if (left === 0) { setAlert('active'); setDeadline(null); setMessage('Alert active locally. No SMS has been sent. Call 112 or open your SMS app.'); } }
  }, 250); return () => clearInterval(id); }, [tripEnd, deadline]);
  const acceptPosition = (p: GeolocationPosition) => { const next = { lat: p.coords.latitude, lng: p.coords.longitude }; setPosition(next); setLocationStatus('Location enabled'); setRoute(prev => [...prev.slice(-199), next]); };
  const requestLocation = () => new Promise<boolean>(resolve => {
    if (!navigator.geolocation) { setLocationStatus('GPS unavailable'); resolve(false); return; }
    setLocationStatus('Finding your location…');
    navigator.geolocation.getCurrentPosition(p => { acceptPosition(p); resolve(true); }, () => { setLocationStatus('Location permission needed'); setMessage('Enable location to start a commute. Emergency calls still work.'); resolve(false); }, { enableHighAccuracy: true, timeout: 15000 });
  });
  useEffect(() => { if (tripEnd === null && alert !== 'active') return; const id = navigator.geolocation.watchPosition(acceptPosition, () => setLocationStatus('Using last known GPS'), { enableHighAccuracy: true, maximumAge: 5000 }); return () => navigator.geolocation.clearWatch(id); }, [tripEnd, alert]);
  useEffect(() => {
    if (!prefs.motion) return;
    let freeFall = 0; let lastShake = 0; let shakes = 0;
    const motion = (e: DeviceMotionEvent) => { const a = e.accelerationIncludingGravity; if (!a) return; const magnitude = Math.sqrt((a.x ?? 0)**2 + (a.y ?? 0)**2 + (a.z ?? 0)**2); const now = Date.now(); if (magnitude < 2) freeFall = now; if (magnitude > 25 && freeFall > 0 && now - freeFall < 1200) { trigger(); freeFall = 0; } if (magnitude > 30) { shakes = now - lastShake < 600 ? shakes + 1 : 1; lastShake = now; if (shakes >= 3) { trigger(); shakes = 0; } } };
    window.addEventListener('devicemotion', motion); return () => window.removeEventListener('devicemotion', motion);
  }, [prefs.motion]);
  const startTrip = async (minutes: number) => { if (!Number.isFinite(minutes) || minutes < 1 || minutes > 240) return false; if (!await requestLocation()) return false; setRoute([]); setTripEnd(Date.now() + minutes * 60000); setSeconds(minutes * 60); updatePrefs({ setup: true }); return true; };
  const toggleVoice = () => {
    if (listening) { speech.current?.stop(); setListening(false); return; }
    const w = window as typeof window & { SpeechRecognition?: new () => SpeechInstance; webkitSpeechRecognition?: new () => SpeechInstance };
    const Constructor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Constructor) { setMessage('Voice recognition is unavailable in this browser. Use the SOS button.'); return; }
    const instance = new Constructor(); instance.lang = prefs.language === 'hi' ? 'hi-IN' : 'en-IN'; instance.continuous = true;
    instance.onresult = e => { const action = voiceAction(e.results[e.resultIndex]?.[0]?.transcript ?? ''); if (action === 'alert') trigger(); if (action === 'cancel') cancel(); };
    instance.onerror = () => { setListening(false); setMessage('Voice listening stopped. Check microphone permission and internet connection.'); };
    instance.onend = () => setListening(false); speech.current = instance;
    try { instance.start(); setListening(true); } catch { setMessage('Could not start voice listening.'); }
  };
  const toggleRecording = async () => {
    if (recording) { recorder.current?.stop(); setRecording(false); return; }
    try { const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const rec = new MediaRecorder(stream); const chunks: BlobPart[] = []; rec.ondataavailable = e => chunks.push(e.data); rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); void (async () => { const blob = new Blob(chunks, { type: rec.mimeType }); const bytes = await blob.arrayBuffer(); const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt','decrypt']); const iv = crypto.getRandomValues(new Uint8Array(12)); const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes); const id = Date.now(); await set(`sheild-evidence-${id}`, { encrypted, key: await crypto.subtle.exportKey('jwk', key), iv, created: id }); setEvidenceCount(n => { void set('sheild-evidence-count', n+1); return n+1; }); setMessage('Encrypted audio saved on this device. Remote upload is not connected.'); })().catch(() => setMessage('Recording could not be saved.')); }; recorder.current = rec; rec.start(); setRecording(true); } catch { setMessage('Microphone access unavailable. Recording did not start.'); }
  };
  return <Context.Provider value={{ prefs, updatePrefs, position, route, online, locationStatus, requestLocation, tripEnd, seconds, startTrip, endTrip: () => { setTripEnd(null); setSeconds(0); setMessage('Commute completed.'); }, alert, countdown, trigger, cancel, message, setMessage, battery, sms: smsPayload(position, battery), listening, toggleVoice, disguise, setDisguise, fakeCall, setFakeCall, hydrated, recording, toggleRecording, evidenceCount }}>{children}</Context.Provider>;
}
export function useSafety() { const ctx = useContext(Context); if (!ctx) throw new Error('SafetyProvider is required'); return ctx; }
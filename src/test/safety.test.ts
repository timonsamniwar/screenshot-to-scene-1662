import { describe, it, expect } from 'vitest';
import { CANCEL_SECONDS, HELPLINES, voiceAction, smsPayload, remainingSeconds } from '@/lib/safety';
describe('SHEild safety rules', () => {
  it('allows 15 seconds to cancel an auto SOS', () => expect(CANCEL_SECONDS).toBe(15));
  it('recognizes Madad chahiye as an alert', () => expect(voiceAction('Madad chahiye')).toBe('alert'));
  it('recognizes Main surakshit hoon as a cancel', () => expect(voiceAction('Main surakshit hoon')).toBe('cancel'));
  it('includes last known GPS in fallback SMS', () => expect(smsPayload({ lat: 28.61, lng: 77.21 }, .42)).toContain('28.610000, 77.210000'));
  it('includes battery level in fallback SMS', () => expect(smsPayload(null, .42)).toContain('Battery: 42%'));
  it('offers the four requested helplines', () => expect(HELPLINES.map(x => x.number)).toEqual(['112', '181', '1091', '14454']));
  it('expires a missed check-in without negative time', () => expect(remainingSeconds(1000, 2000)).toBe(0));
});
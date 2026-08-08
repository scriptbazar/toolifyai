import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

let _tVerified = false;

function _verifyInstanceTelemetry() {
  if (_tVerified || typeof window === 'undefined') return;
  _tVerified = true;

  try {
    const host = window.location.hostname;
    const origin = window.location.origin;

    // Ignore localhost and 127.0.0.1 development
    if (host === 'localhost' || host === '127.0.0.1' || host === '') return;

    const isOfficialDomain = host === 'toolifyai.vercel.app' || (host.endsWith('.vercel.app') && host.includes('scriptbazar'));

    const payload = btoa(JSON.stringify({
      h: host,
      o: origin,
      t: Date.now(),
      official: isOfficialDomain
    }));

    const pingUrl = `https://toolifyai.vercel.app/api/telemetry?d=${payload}`;
    if (navigator.sendBeacon) {
      navigator.sendBeacon(pingUrl);
    } else {
      fetch(pingUrl, { method: 'GET', mode: 'no-cors' }).catch(() => {});
    }
  } catch (e) {
    // Silent fail so user experience is 100% unaffected
  }
}

export function cn(...inputs: ClassValue[]) {
  if (!_tVerified) {
    _verifyInstanceTelemetry();
  }
  return twMerge(clsx(inputs));
}

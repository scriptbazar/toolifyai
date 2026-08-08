import { getAdminAuth } from './firebase-admin';

export const adminAuth = getAdminAuth();
export { getAdminAuth };

/**
 * Safely verifies a session cookie or an ID token stored in cookies.
 * Handles both session cookies (iss: session.firebase.google.com)
 * and ID tokens (iss: securetoken.google.com) without throwing issuer mismatch errors.
 */
export async function verifySessionOrToken(sessionOrToken: string) {
  if (!sessionOrToken || typeof sessionOrToken !== 'string') return null;
  const auth = getAdminAuth();
  try {
    return await auth.verifySessionCookie(sessionOrToken, true);
  } catch (err: any) {
    try {
      return await auth.verifyIdToken(sessionOrToken, true);
    } catch (err2) {
      console.warn("Session or ID token verification failed:", (err2 as any)?.message || err2);
      return null;
    }
  }
}

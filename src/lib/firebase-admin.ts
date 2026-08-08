/**
 * @fileOverview Initializes and exports the Firebase Admin SDK instances.
 * This file handles server-side Firebase connections.
 */
import { initializeApp, getApps, App, cert, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getStorage } from 'firebase-admin/storage';
import { AppSettingsSchema, type AppSettings } from '@/ai/flows/settings-management.types';
import fs from 'fs';
import path from 'path';

// Helper to get service account credentials from env or local file
function getServiceAccount(): ServiceAccount {
  const envKey = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (envKey) {
    try {
      return JSON.parse(envKey) as ServiceAccount;
    } catch (e) {
      console.error("Firebase Admin: Failed to parse FIREBASE_SERVICE_ACCOUNT env variable:", e);
    }
  }
  
  // Read local firebase-service-account-key.json from process.cwd()
  try {
    const keyPath = path.join(process.cwd(), 'firebase-service-account-key.json');
    if (fs.existsSync(keyPath)) {
      const content = fs.readFileSync(keyPath, 'utf8');
      return JSON.parse(content) as ServiceAccount;
    }
  } catch (e) {
    console.error("Firebase Admin: Error reading local service account key file:", e);
  }
  
  return {} as ServiceAccount;
}

function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }
  
  const serviceAccount = getServiceAccount();
  
  return initializeApp({
    credential: cert(serviceAccount),
    storageBucket: `${serviceAccount.projectId || 'toolifyai-7sfvi'}.appspot.com`,
  });
}

export function getAdminDb(): Firestore {
  return getFirestore(getAdminApp());
}

export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

export function getAdminStorage() {
  return getStorage(getAdminApp());
}

const SETTINGS_COLLECTION = 'settings';
const MAIN_SETTINGS_DOC_ID = 'main';

export async function getSettingsData(): Promise<AppSettings> {
  try {
    const db = getAdminDb();
    const docRef = db.collection(SETTINGS_COLLECTION).doc(MAIN_SETTINGS_DOC_ID);
    const docSnap = await docRef.get();

    if (docSnap.exists) {
        const parsedData = AppSettingsSchema.safeParse(docSnap.data());
        if (parsedData.success) {
            if (parsedData.data.general?.security?.maintenanceModeUntil) {
                parsedData.data.general.security.maintenanceModeUntil = new Date(parsedData.data.general.security.maintenanceModeUntil) as any;
            }
            return parsedData.data;
        } else {
            return { ...AppSettingsSchema.parse({}), ...docSnap.data() };
        }
    } else {
       return AppSettingsSchema.parse({});
    }
  } catch (error: any) {
    console.error("Error getting settings from admin DB:", error.message);
    throw new Error("Could not fetch settings from Firestore.");
  }
}

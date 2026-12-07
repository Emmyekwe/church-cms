import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

declare global {
  var churchFlowFirestore: Firestore | undefined;
}

const MISSING_CONFIG_MESSAGE =
  "Firebase is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env (see README).";

function createFirebaseApp(): App {
  const projectId = process.env.FIREBASE_PROJECT_ID;

  // The Admin SDK talks to the emulator without credentials when FIRESTORE_EMULATOR_HOST is set.
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({ projectId: projectId || "demo-churchflow" });
  }

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  // .env files store the key on one line with literal "\n" sequences.
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!projectId || !clientEmail || !privateKey) throw new Error(MISSING_CONFIG_MESSAGE);

  return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }), projectId });
}

/**
 * Returns the shared Firestore client, initialising Firebase Admin on first use.
 * Initialisation is lazy so builds and static pages work without credentials.
 */
export function getDb(): Firestore {
  if (globalThis.churchFlowFirestore) return globalThis.churchFlowFirestore;

  const app = getApps()[0] ?? createFirebaseApp();
  const firestore = getFirestore(app);
  // Cached on globalThis so dev hot reloads don't re-initialise the SDK.
  globalThis.churchFlowFirestore = firestore;
  return firestore;
}

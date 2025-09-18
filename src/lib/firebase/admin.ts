import { getApps, initializeApp, cert, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

let adminApp: App | undefined;

const getAdminConfig = () => {
  const credentials = process.env.FIREBASE_ADMIN_CREDENTIALS;
  if (!credentials) {
    throw new Error("FIREBASE_ADMIN_CREDENTIALS is not set. Provide a base64 encoded service account JSON.");
  }
  const decoded = Buffer.from(credentials, "base64").toString("utf8");
  const parsed = JSON.parse(decoded);
  return {
    projectId: parsed.project_id,
    clientEmail: parsed.client_email,
    privateKey: parsed.private_key,
  };
};

export const initAdminApp = () => {
  if (adminApp) return adminApp;
  if (!getApps().length) {
    const { projectId, clientEmail, privateKey } = getAdminConfig();
    adminApp = initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
  } else {
    adminApp = getApps()[0];
  }
  return adminApp;
};

export const adminDb = () => getFirestore(initAdminApp());
export const adminAuth = () => getAuth(initAdminApp());

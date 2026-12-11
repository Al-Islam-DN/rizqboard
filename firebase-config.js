// ============================================================
// RizqBoard Firebase config — legacy project ummahworks-al-islam-md
// (project ID, auth domain, accounts, and listings are unchanged).
// The Firebase web apiKey is a public project identifier, not a
// secret; access is controlled by firestore.rules.
// ============================================================
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyABweyOsjgiAtgxNhvP310TvUjFsTAx36I",
  authDomain: "ummahworks-al-islam-md.firebaseapp.com",
  projectId: "ummahworks-al-islam-md",
  storageBucket: "ummahworks-al-islam-md.firebasestorage.app",
  messagingSenderId: "1089347542836",
  appId: "1:1089347542836:web:31beae60ca98e3071c4f61"
};

export function isFirebaseConfigured(config = FIREBASE_CONFIG) {
  return Boolean(
    config &&
    config.apiKey &&
    config.projectId &&
    config.appId &&
    !String(config.apiKey).startsWith("REPLACE_") &&
    !String(config.projectId).startsWith("REPLACE_") &&
    !String(config.appId).startsWith("REPLACE_")
  );
}

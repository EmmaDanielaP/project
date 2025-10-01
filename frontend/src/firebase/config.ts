// src/firebase/config.ts
import { initializeApp, type FirebaseApp } from "firebase/app";

// OJO: Analytics sólo en navegador. Lo dejamos opcional.
let analytics: import("firebase/analytics").Analytics | null = null;

const firebaseConfig = {
  apiKey: "AIzaSyDtRf1mc1d7uahcDEBhITDSy7EEAPispDU",
  authDomain: "gestion-337f0.firebaseapp.com",
  projectId: "gestion-337f0",
  storageBucket: "gestion-337f0.firebasestorage.app",
  messagingSenderId: "308489909661",
  appId: "1:308489909661:web:785fe251a62c68d86f2b74",
  measurementId: "G-50QZPJSQV8",
};

const app: FirebaseApp = initializeApp(firebaseConfig);

// Carga segura de analytics (sólo cuando hay window y es compatible)
if (typeof window !== "undefined") {
  import("firebase/analytics").then(async ({ getAnalytics, isSupported }) => {
    if (await isSupported()) {
      analytics = getAnalytics(app);
    }
  });
}

export default app;
export { analytics };

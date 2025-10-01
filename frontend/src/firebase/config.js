// filepath: frontend-app/src/firebase/config.js
import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyDUWfL6CHlfVbXSK2Aqbpu3r40hgxxqHrI",
  authDomain: "pw2024-c3f6d.firebaseapp.com",
  projectId: "pw2024-c3f6d",
  storageBucket: "pw2024-c3f6d.firebasestorage.app",
  messagingSenderId: "335750199445",
  appId: "1:335750199445:web:aa60a62da2f687c42c439c",
};

const app = initializeApp(firebaseConfig);

export default app;
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD3XEXZ4-BCAS5ptJE3R8VLfyLZODKiXPE",
  authDomain: "edubridgeai-7984e.firebaseapp.com",
  projectId: "edubridgeai-7984e",
  storageBucket: "edubridgeai-7984e.firebasestorage.app",
  messagingSenderId: "943982463537",
  appId: "1:943982463537:web:0d3496682a79aec91c2310",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
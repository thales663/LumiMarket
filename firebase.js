// =============================================
// FIREBASE CONFIG — LumiMarket (Site Público)
// =============================================
// Cole aqui as configurações do seu projeto Firebase.
// Acesse: https://console.firebase.google.com
// → Seu projeto → Configurações → Adicionar app Web

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDR_bTQhwEM84NFY2F2vuIzvN3wv3gz0nw",
  authDomain: "device-streaming-2616f150.firebaseapp.com",
  projectId: "device-streaming-2616f150",
  storageBucket: "device-streaming-2616f150.firebasestorage.app",
  messagingSenderId: "589834308017",
  appId: "1:589834308017:web:4ac1a70651bb7ff1289590"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

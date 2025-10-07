// firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// As suas credenciais do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBx1iAdqncUnPFgSGk7Wdo1a5eXsM8A9gM",
  authDomain: "loja-de-ovos-app.firebaseapp.com",
  projectId: "loja-de-ovos-app",
  storageBucket: "loja-de-ovos-app.firebasestorage.app",
  messagingSenderId: "461348731403",
  appId: "1:461348731403:web:d6194d165f416bb670e50e",
  measurementId: "G-1B4ZSFEFTQ"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app); // Obtém a instância de autenticação

export { auth }; // Exporta a instância para ser usada em outras telas
// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-analytics.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAZ8GsyxajfmnxZRXM2A3KR2IEyCn84Xhk",
    authDomain: "ecommerce-site-94491.firebaseapp.com",
    projectId: "ecommerce-site-94491",
    storageBucket: "ecommerce-site-94491.firebasestorage.app",
    messagingSenderId: "368099569558",
    appId: "1:368099569558:web:42026b5c3696055713b7b7",
    measurementId: "G-W5ETV885DG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

// Export the initialized instances for use in other files
export { app, auth, db, analytics };

// auth.js
// Handles user registration, login, and session state using Firebase

import { auth } from './firebase-config.js';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup
} from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";

// Initialize Google Auth Provider
const googleProvider = new GoogleAuthProvider();

const Auth = {
    // Register a new user
    register: async function (email, password) {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            return { success: true, message: 'Registration successful', user: userCredential.user };
        } catch (error) {
            let message = error.message;
            if (error.code === 'auth/email-already-in-use') {
                message = 'Email is already registered!';
            } else if (error.code === 'auth/weak-password') {
                message = 'Password should be at least 6 characters.';
            } else if (error.code === 'auth/configuration-not-found') {
                message = 'Firebase Error: Email/Password login is not enabled in your Firebase Console. Please follow instructions to enable it.';
            }
            return { success: false, message: message };
        }
    },

    // Log a user in
    login: async function (email, password) {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            return { success: true, message: 'Login successful', user: userCredential.user };
        } catch (error) {
            let message = 'Invalid email or password';
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                message = 'Invalid email or password.';
            }
            return { success: false, message: message };
        }
    },

    // Sign in with Google
    signInWithGoogle: async function () {
        try {
            const userCredential = await signInWithPopup(auth, googleProvider);
            // You can extract the Google access token if needed:
            // const credential = GoogleAuthProvider.credentialFromResult(userCredential);
            // const token = credential.accessToken;
            return { success: true, message: 'Google Login successful', user: userCredential.user };
        } catch (error) {
            console.error("Google Sign-In Error:", error);
            let message = error.message;
            if (error.code === 'auth/popup-closed-by-user') {
                message = 'Google login popup was closed before completion.';
            } else if (error.code === 'auth/configuration-not-found') {
                message = 'Firebase Error: Google Sign-In is not enabled in your Firebase Console.';
            }
            return { success: false, message: message };
        }
    },

    // Log the user out
    logout: async function () {
        try {
            await signOut(auth);
            return { success: true };
        } catch (error) {
            console.error("Logout Error:", error);
            return { success: false, message: error.message };
        }
    },

    // Updates UI navigation based on login status
    updateNavUI: function (user) {
        const guestLinks = document.getElementById('guest-links');
        const authLinks = document.getElementById('auth-links');
        const userGreeting = document.getElementById('user-greeting');

        if (user) {
            if (guestLinks) guestLinks.classList.add('hidden');
            if (authLinks) authLinks.classList.remove('hidden');
            if (userGreeting) userGreeting.textContent = `Hi, ${user.email.split('@')[0]}`;
        } else {
            if (guestLinks) guestLinks.classList.remove('hidden');
            if (authLinks) authLinks.classList.add('hidden');
        }
    }
};

// Start listening to auth state changes immediately
onAuthStateChanged(auth, (user) => {
    // Update local storage representation to ease migration of non-async code if needed
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify({ email: user.email, uid: user.uid }));
    } else {
        localStorage.removeItem('currentUser');
    }

    // Always dispatch event so that other scripts know auth state has loaded
    const event = new CustomEvent('auth-state-changed', { detail: { user } });
    document.dispatchEvent(event);

    Auth.updateNavUI(user);
});


// Setup universal logout link functionality globally
document.addEventListener("DOMContentLoaded", () => {
    // Setup universal logout link
    const logoutLink = document.getElementById('logout-link');
    if (logoutLink) {
        logoutLink.addEventListener('click', async (e) => {
            e.preventDefault();
            await Auth.logout();
            // Redirect to index or refresh UI
            const pathSegments = window.location.pathname.split('/');
            if (pathSegments.includes('pages')) {
                window.location.href = 'login.html';
            } else {
                window.location.reload();
            }
        });
    }
});

// Since we are changing auth.js to a module, we need to expose the Auth object 
// to the global window object so HTML inline scripts can still call it 
// (or we convert HTML scripts to modules too. We'll attach it to window for simplicity first).
window.Auth = Auth;

export { Auth };

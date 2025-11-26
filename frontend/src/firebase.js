import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDKzltBXjAxtnexTvqDMuWblyR7KXvhfuQ",
  authDomain: "ai-resume-optimizer-a72fb.firebaseapp.com",
  projectId: "ai-resume-optimizer-a72fb",
  storageBucket: "ai-resume-optimizer-a72fb.firebasestorage.app",
  messagingSenderId: "753714956902",
  appId: "1:753714956902:web:2554254532fd69f1b57ba7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// Export the login function for App.js to use
export const signInWithGoogle = () => {
  return signInWithPopup(auth, provider);
};
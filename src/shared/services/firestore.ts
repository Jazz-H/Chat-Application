import { getFirestore } from "firebase/firestore";
import { app } from "./firebase";

// Firestore is only imported by the chat (loaded on demand after sign-in), so
// the sign-in screen never downloads it.
export const db = getFirestore(app);

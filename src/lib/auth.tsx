import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "./firebase";
import bcrypt from "bcryptjs";

const AUTH_KEY = "hospitfin.auth";
const USERS_COLLECTION = "users";
const BCRYPT_SALT_ROUNDS = 10;

export type AuthUser = { email: string; name: string; role: string };

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  register: (
    email: string,
    password: string,
    name: string,
    role: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
};

const AuthCtx = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch {
        /* corrupted data – ignore */
      }
    }
    setLoading(false);
  }, []);

  /**
   * Login: fetch the user document from Firestore by email,
   * then compare the supplied password against the stored hash.
   */
  const login: AuthContextValue["login"] = async (email, password) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();

      // Query Firestore for the user by email
      const usersRef = collection(db, USERS_COLLECTION);
      const q = query(usersRef, where("email", "==", normalizedEmail));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        return { ok: false, error: "No account found with this email." };
      }

      const userDoc = snapshot.docs[0];
      const userData = userDoc.data();

      // Compare hashed password
      const passwordMatch = await bcrypt.compare(
        password,
        userData.passwordHash
      );
      if (!passwordMatch) {
        return { ok: false, error: "Invalid password. Please try again." };
      }

      const authUser: AuthUser = {
        email: userData.email,
        name: userData.name,
        role: userData.role,
      };

      localStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
      setUser(authUser);
      return { ok: true };
    } catch (err: any) {
      console.error("Login error:", err);
      return {
        ok: false,
        error: "Something went wrong. Please try again later.",
      };
    }
  };

  /**
   * Register: hash the password, then store the new user document in Firestore.
   * Prevents duplicate emails.
   */
  const register: AuthContextValue["register"] = async (
    email,
    password,
    name,
    role
  ) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();

      // Check if user already exists
      const usersRef = collection(db, USERS_COLLECTION);
      const q = query(usersRef, where("email", "==", normalizedEmail));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        return {
          ok: false,
          error: "An account with this email already exists.",
        };
      }

      // Hash the password
      const salt = await bcrypt.genSalt(BCRYPT_SALT_ROUNDS);
      const passwordHash = await bcrypt.hash(password, salt);

      // Create user document in Firestore
      const userDocRef = doc(collection(db, USERS_COLLECTION));
      await setDoc(userDocRef, {
        email: normalizedEmail,
        name: name.trim(),
        role: role.trim(),
        passwordHash,
        createdAt: new Date().toISOString(),
      });

      const authUser: AuthUser = {
        email: normalizedEmail,
        name: name.trim(),
        role: role.trim(),
      };

      localStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
      setUser(authUser);
      return { ok: true };
    } catch (err: any) {
      console.error("Registration error:", err);
      return {
        ok: false,
        error: "Something went wrong. Please try again later.",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  return (
    <AuthCtx.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import {
  extractReadableError,
  handleFirestoreError,
  OperationType,
} from '../lib/firestoreErrors';
import type { AdminInviteDoc, AdminUserDoc } from '../types/cms';

export const BOOTSTRAP_OWNER_EMAIL = 'ahishekaddi@gmail.com';

export function buildInviteDocId(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
}

interface AuthContextValue {
  user: User | null;
  adminProfile: AdminUserDoc | null;
  authReady: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  verificationPending: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithEmail: (
    email: string,
    password: string,
    rememberMe: boolean,
  ) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationAndProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUserDoc | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const resolveAdminAuthorization = useCallback(async (fbUser: User) => {
    const adminPath = `admins/${fbUser.uid}`;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
      if (adminSnap.exists()) {
        const data = adminSnap.data() as Omit<AdminUserDoc, 'id'>;
        if (data.status !== 'active') {
          setAdminProfile(null);
          setVerificationPending(false);
          setAuthError(
            'Your administrator access has been disabled. Contact a super-admin.',
          );
          await signOut(auth);
          return;
        }
        setAdminProfile({ id: adminSnap.id, ...data });
        setVerificationPending(false);
        setAuthError(null);
        return;
      }

      // No /admins/{uid} record yet: require verified email to bootstrap owner or claim invite
      if (!fbUser.emailVerified) {
        setAdminProfile(null);
        setVerificationPending(true);
        setAuthError(null);
        return;
      }

      const normalizedEmail = (fbUser.email || '').trim().toLowerCase();
      if (normalizedEmail === BOOTSTRAP_OWNER_EMAIL) {
        const newOwner: Record<string, unknown> = {
          uid: fbUser.uid,
          email: fbUser.email || BOOTSTRAP_OWNER_EMAIL,
          displayName: fbUser.displayName || 'Prith Infotech Owner',
          role: 'super_admin',
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        try {
          await setDoc(doc(db, 'admins', fbUser.uid), newOwner);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, adminPath);
        }
        const createdSnap = await getDoc(doc(db, 'admins', fbUser.uid));
        if (createdSnap.exists()) {
          const data = createdSnap.data() as Omit<AdminUserDoc, 'id'>;
          setAdminProfile({ id: createdSnap.id, ...data });
          setVerificationPending(false);
          setAuthError(null);
          return;
        }
      }

      // Check pending admin invite for verified email
      if (normalizedEmail) {
        const inviteId = buildInviteDocId(normalizedEmail);
        const inviteRef = doc(db, 'adminInvites', inviteId);
        let inviteSnap;
        try {
          inviteSnap = await getDoc(inviteRef);
        } catch {
          inviteSnap = null;
        }

        if (inviteSnap && inviteSnap.exists()) {
          const invite = inviteSnap.data() as Omit<AdminInviteDoc, 'id'>;
          if (
            invite.status === 'pending' &&
            invite.email.toLowerCase() === normalizedEmail
          ) {
            const batch = writeBatch(db);
            batch.set(doc(db, 'admins', fbUser.uid), {
              uid: fbUser.uid,
              email: fbUser.email || invite.email,
              displayName:
                fbUser.displayName || invite.displayName || 'Admin User',
              role: invite.role,
              status: 'active',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            batch.update(inviteRef, {
              status: 'claimed',
              updatedAt: serverTimestamp(),
            });
            await batch.commit();

            const claimedSnap = await getDoc(doc(db, 'admins', fbUser.uid));
            if (claimedSnap.exists()) {
              const data = claimedSnap.data() as Omit<AdminUserDoc, 'id'>;
              setAdminProfile({ id: claimedSnap.id, ...data });
              setVerificationPending(false);
              setAuthError(null);
              return;
            }
          }
        }
      }

      // Not authorized: sign out immediately so unauthorized accounts cannot persist
      setAdminProfile(null);
      setVerificationPending(false);
      setAuthError(
        'Access denied. This account is not registered as an authorized Prith Infotech administrator.',
      );
      await signOut(auth);
    } catch (error) {
      setAdminProfile(null);
      setAuthError(
        extractReadableError(
          error,
          'Unable to verify administrator permissions.',
        ),
      );
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        await resolveAdminAuthorization(fbUser);
      } else {
        setAdminProfile(null);
        setVerificationPending(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [resolveAdminAuthorization]);

  const signInWithEmail = async (
    email: string,
    password: string,
    rememberMe: boolean,
  ) => {
    setAuthError(null);
    try {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence,
      );
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        throw new Error(
          'Email/Password sign-in is not yet enabled in Firebase Console -> Authentication -> Sign-in method. Enable it or use Google Sign-In.',
        );
      }
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        throw new Error('Invalid admin email or password.');
      }
      if (code === 'auth/user-disabled') {
        throw new Error('This Firebase account has been disabled.');
      }
      if (code === 'auth/too-many-requests') {
        throw new Error(
          'Too many failed attempts. Please wait a moment or reset your password.',
        );
      }
      throw new Error(extractReadableError(error, 'Sign-in failed.'));
    }
  };

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        throw new Error('Google sign-in popup was closed before completing.');
      }
      throw new Error(extractReadableError(error, 'Google sign-in failed.'));
    }
  };

  const sendPasswordReset = async (email: string) => {
    const trimmed = email.trim();
    if (!trimmed) {
      throw new Error('Please enter your admin email address first.');
    }
    try {
      await sendPasswordResetEmail(auth, trimmed);
    } catch (error) {
      throw new Error(
        extractReadableError(error, 'Unable to send password reset email.'),
      );
    }
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) {
      throw new Error('Please sign in first.');
    }
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (error) {
      throw new Error(
        extractReadableError(error, 'Unable to send verification email.'),
      );
    }
  };

  const refreshVerificationAndProfile = async () => {
    if (!auth.currentUser) return;
    await reload(auth.currentUser);
    await auth.currentUser.getIdToken(true);
    setUser(auth.currentUser);
    await resolveAdminAuthorization(auth.currentUser);
  };

  const logout = async () => {
    setAuthError(null);
    setVerificationPending(false);
    setAdminProfile(null);
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        authReady,
        isAdmin: Boolean(adminProfile && adminProfile.status === 'active'),
        isSuperAdmin: Boolean(
          adminProfile &&
            adminProfile.status === 'active' &&
            adminProfile.role === 'super_admin',
        ),
        verificationPending,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithEmail,
        signInWithGoogle,
        sendPasswordReset,
        resendVerificationEmail,
        refreshVerificationAndProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { toast } from '@/hooks/use-toast';
import { getFirestore, doc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

function getAuthErrorMessage(error: any): string {
    switch (error.code) {
        case 'auth/invalid-email':
            return 'Please enter a valid email address.';
        case 'auth/user-disabled':
            return 'This user account has been disabled.';
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
            return 'Invalid email or password.';
        case 'auth/email-already-in-use':
            return 'An account already exists with this email address.';
        case 'auth/weak-password':
            return 'The password is too weak. Please use a stronger password.';
        default:
            return 'An unexpected error occurred. Please try again.';
    }
}

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  signInAnonymously(authInstance)
    .catch((error) => {
        toast({
            variant: 'destructive',
            title: 'Anonymous Sign-In Failed',
            description: getAuthErrorMessage(error),
        });
    });
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  createUserWithEmailAndPassword(authInstance, email, password)
    .catch((error) => {
        toast({
            variant: 'destructive',
            title: 'Sign-Up Failed',
            description: getAuthErrorMessage(error),
        });
    });
}

/** Initiate email/password sign-in (non-blocking), or sign up if the user doesn't exist. */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  signInWithEmailAndPassword(authInstance, email, password)
    .catch((signInError) => {
        // If sign-in fails because the user is not found, try to create an account.
        if (signInError.code === 'auth/user-not-found' || signInError.code === 'auth/invalid-credential') {
            createUserWithEmailAndPassword(authInstance, email, password)
                .then(userCredential => {
                    // When a new user is created via the login page, create a corresponding user document
                    const user = userCredential.user;
                    const db = getFirestore(authInstance.app);
                    const userDocRef = doc(db, 'users', user.uid);
                    const newUserDoc = {
                        id: user.uid,
                        email: user.email,
                        username: user.email?.split('@')[0] || `user_${user.uid.substring(0,5)}`,
                        roleId: null, // Assign null role initially, admin can set it later
                    };
                    setDocumentNonBlocking(userDocRef, newUserDoc, {});
                })
                .catch((signUpError) => {
                    // If sign-up fails, it's likely the original error was correct (e.g. wrong password).
                    toast({
                        variant: 'destructive',
                        title: 'Login Failed',
                        description: getAuthErrorMessage(signInError),
                    });
                });
        } else {
            // For other specific sign-in errors, show the appropriate message.
            toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: getAuthErrorMessage(signInError),
            });
        }
    });
}


/** Initiate password reset email (non-blocking). */
export function initiatePasswordReset(authInstance: Auth, email: string): void {
  sendPasswordResetEmail(authInstance, email)
    .then(() => {
        toast({
            title: 'Password Reset Email Sent',
            description: 'Please check your inbox for instructions to reset your password.',
        });
    })
    .catch((error) => {
        toast({
            variant: 'destructive',
            title: 'Password Reset Failed',
            description: getAuthErrorMessage(error),
        });
    });
}

'use client';

import {
  Auth,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { toast } from '@/hooks/use-toast';
import type { Dictionary } from '@/get-dictionary';

function getAuthErrorMessage(error: any, dict: Dictionary): string {
    return dict.authErrors[error.code as keyof typeof dict.authErrors] || dict.authErrors.default;
}


/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string, dict: Dictionary): void {
  signInWithEmailAndPassword(authInstance, email, password)
    .catch((signInError) => {
        // For any sign-in error, show the appropriate message.
        // Do not attempt to create a new user from the login page. User creation should be handled by an admin.
        toast({
            variant: 'destructive',
            title: dict.signIn.failed,
            description: getAuthErrorMessage(signInError, dict),
        });
    });
}


/** Initiate password reset email (non-blocking). */
export function initiatePasswordReset(authInstance: Auth, email: string, dict: Dictionary): void {
  sendPasswordResetEmail(authInstance, email)
    .then(() => {
        toast({
            title: dict.passwordReset.emailSent,
            description: dict.passwordReset.emailSentDescription,
        });
    })
    .catch((error) => {
        toast({
            variant: 'destructive',
            title: dict.passwordReset.failed,
            description: getAuthErrorMessage(error, dict),
        });
    });
}

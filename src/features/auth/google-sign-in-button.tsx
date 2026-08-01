"use client";

import {
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { auth } from "@/lib/firebase/client";
import { ensureUserProfile } from "@/services/user-profile";

function getGoogleErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error
  ) {
    const code = String(error.code);

    if (code === "auth/popup-closed-by-user") {
      return "Google sign-in was canceled.";
    }

    if (code === "auth/popup-blocked") {
      return "Your browser blocked the Google sign-in window.";
    }

    if (code === "auth/account-exists-with-different-credential") {
      return "An account already exists with this email using another sign-in method.";
    }
  }

  return "Unable to sign in with Google. Please try again.";
}

export function GoogleSignInButton() {
  const router = useRouter();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(
    null,
  );

  async function handleGoogleSignIn() {
    setIsSigningIn(true);
    setSignInError(null);

    try {
      const provider = new GoogleAuthProvider();

      provider.setCustomParameters({
        prompt: "select_account",
      });

      const credential = await signInWithPopup(auth, provider);

      await ensureUserProfile(credential.user);

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Google sign-in failed:", error);
      setSignInError(getGoogleErrorMessage(error));
    } finally {
      setIsSigningIn(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isSigningIn}
        className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-sans text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
        >
          <path
            fill="#4285F4"
            d="M21.6 12.23c0-.71-.06-1.4-.18-2.06H12v3.9h5.38a4.6 4.6 0 0 1-1.99 3.02v2.53h3.22c1.89-1.74 2.99-4.3 2.99-7.39Z"
          />
          <path
            fill="#34A853"
            d="M12 22c2.7 0 4.96-.9 6.61-2.38l-3.22-2.53c-.9.6-2.04.96-3.39.96-2.61 0-4.82-1.76-5.61-4.13H3.06v2.61A10 10 0 0 0 12 22Z"
          />
          <path
            fill="#FBBC05"
            d="M6.39 13.92A6.02 6.02 0 0 1 6.08 12c0-.67.11-1.32.31-1.92V7.47H3.06A10 10 0 0 0 2 12c0 1.61.38 3.13 1.06 4.53l3.33-2.61Z"
          />
          <path
            fill="#EA4335"
            d="M12 5.95c1.47 0 2.78.5 3.82 1.49l2.86-2.86A9.62 9.62 0 0 0 12 2a10 10 0 0 0-8.94 5.47l3.33 2.61C7.18 7.71 9.39 5.95 12 5.95Z"
          />
        </svg>

        {isSigningIn
          ? "Connecting to Google..."
          : "Continue with Google"}
      </button>

      {signInError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {signInError}
        </div>
      )}
    </div>
  );
}
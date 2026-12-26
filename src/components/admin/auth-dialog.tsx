"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NoiseBackground } from "@/components/ui/noise-background";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ForgotPasswordForm, ResetPasswordForm, SignInForm } from "./forms";

export function AdminAuthDialog({ token, forgot, passwordReset }: {
  token?: string;
  forgot: boolean;
  passwordReset: boolean;
}) {
  const [view, setView] = useState(token ? "reset" : forgot ? "forgot" : "sign-in");
  const reset = view === "reset" && token;
  const showForgot = () => setView("forgot");
  const showSignIn = () => setView("sign-in");

  return (
    <main className="admin-auth-shell">
      <NoiseBackground animating={false} noiseIntensity={0.12} containerClassName="studio-auth-background"
        gradientColors={["#2c2240", "#151827", "#33241a"]} />
      <Dialog open>
        <DialogContent
          showCloseButton={false}
          onEscapeKeyDown={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto studio-auth-dialog p-6 shadow-2xl sm:max-w-md sm:p-8"
        >
          <p className="eyebrow mb-3">Portfolio admin</p>
          <DialogTitle className="text-3xl font-semibold tracking-tight">
            {reset ? "Reset password" : view === "forgot" ? "Forgot password?" : "Sign in"}
          </DialogTitle>
          <DialogDescription className="mt-2 mb-6 leading-relaxed">
            {reset ? "Choose a new password for your admin account." :
              view === "forgot" ? "Enter your admin email to request a reset link." :
                "Sign in to manage Rohit Yadav’s portfolio."}
          </DialogDescription>
          {reset ? <ResetPasswordForm token={token} onForgot={showForgot} /> :
            view === "forgot" ? <ForgotPasswordForm onSignIn={showSignIn} /> :
              <SignInForm passwordReset={passwordReset} onForgot={showForgot} />}
          <Link href="/" className="mt-6 inline-flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft size={14} aria-hidden="true" /> Back to portfolio
          </Link>
        </DialogContent>
      </Dialog>
    </main>
  );
}

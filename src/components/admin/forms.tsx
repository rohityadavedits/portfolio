"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { meetsPasswordPolicy, passwordLength, passwordRequirements } from "@/lib/auth/settings";

class AuthRequestError extends Error {
  constructor(readonly status: number) {
    super("Admin authentication request failed.");
  }
}

async function authRequest(path: string, body: Record<string, string | boolean> = {}) {
  const response = await fetch(`/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new AuthRequestError(response.status);
}

function useAdminForm(failure: string) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>, action: (form: FormData) => Promise<void>) {
    event.preventDefault();
    if (busy) return;

    setError("");
    setBusy(true);
    try {
      await action(new FormData(event.currentTarget));
    } catch (error) {
      if (!(error instanceof AuthRequestError)) {
        setError("Unable to connect. Please try again.");
      } else if (error.status === 429) {
        setError("Too many attempts. Wait a minute and try again.");
      } else if (error.status >= 500) {
        setError("This service is temporarily unavailable. Please try again later.");
      } else {
        setError(failure);
      }
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, setError, submit };
}

function Field({ name, label, type, autoComplete, newPassword }: {
  name: string;
  label: string;
  type: "email" | "password";
  autoComplete: string;
  newPassword?: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium" htmlFor={name}>
      {label}
      <input
        className="admin-input"
        id={name}
        name={name}
        type={type}
        required
        autoComplete={autoComplete}
        maxLength={type === "email" ? 254 : passwordLength.max}
        minLength={newPassword ? passwordLength.min : undefined}
        aria-describedby={newPassword ? "new-password-help" : undefined}
      />
    </label>
  );
}

function FormNotice({ children, error }: { children: ReactNode; error?: boolean }) {
  return <p role={error ? "alert" : "status"} className={`admin-notice${error ? " admin-notice-error" : ""}`}>{children}</p>;
}

function SignInLink({ onSignIn }: { onSignIn: () => void }) {
  return <button type="button" onClick={onSignIn} className="admin-link">Back to sign in</button>;
}

function NewPasswordFields() {
  return (
    <>
      <Field name="newPassword" label="New password" type="password" autoComplete="new-password" newPassword />
      <p id="new-password-help" className="-mt-2 text-xs text-muted-foreground">{passwordRequirements}</p>
      <Field name="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" newPassword />
    </>
  );
}

export function SignInForm({ passwordReset, onForgot }: { passwordReset: boolean; onForgot: () => void }) {
  const { busy, error, submit } = useAdminForm("The email or password is incorrect.");

  return (
    <form className="grid gap-4" onSubmit={(event) => submit(event, async (fields) => {
      await authRequest("sign-in/email", {
        email: String(fields.get("email")).trim().toLowerCase(),
        password: String(fields.get("password")),
        rememberMe: false,
      });
      window.location.replace("/admin");
    })}>
      {passwordReset && <FormNotice>Password reset successfully. Sign in with your new password.</FormNotice>}
      <Field name="email" label="Email" type="email" autoComplete="username" />
      <Field name="password" label="Password" type="password" autoComplete="current-password" />
      {error && <FormNotice error>{error}</FormNotice>}
      <Button className="min-h-10" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
      <button type="button" onClick={onForgot} className="admin-link">Forgot password?</button>
    </form>
  );
}

export function ForgotPasswordForm({ onSignIn }: { onSignIn: () => void }) {
  const [requested, setRequested] = useState(false);
  const { busy, error, submit } = useAdminForm("Enter a valid email address and try again.");

  if (requested) {
    return (
      <div className="grid gap-4">
        <FormNotice>If an admin account uses that email, you’ll receive a password reset link.</FormNotice>
        <SignInLink onSignIn={onSignIn} />
      </div>
    );
  }

  return (
    <form className="grid gap-4" onSubmit={(event) => submit(event, async (fields) => {
      await authRequest("request-password-reset", { email: String(fields.get("email")).trim().toLowerCase() });
      setRequested(true);
    })}>
      <Field name="email" label="Email" type="email" autoComplete="username" />
      {error && <FormNotice error>{error}</FormNotice>}
      <Button className="min-h-10" type="submit" disabled={busy}>{busy ? "Requesting link…" : "Send reset link"}</Button>
      <SignInLink onSignIn={onSignIn} />
    </form>
  );
}

export function ResetPasswordForm({ token, onForgot }: { token: string; onForgot: () => void }) {
  const { busy, error, setError, submit } = useAdminForm("This reset link is invalid or expired. Request a new link.");

  return (
    <form className="grid gap-4" onSubmit={(event) => submit(event, async (fields) => {
      const newPassword = String(fields.get("newPassword"));
      if (!meetsPasswordPolicy(newPassword)) {
        setError(passwordRequirements);
        return;
      }
      if (newPassword !== fields.get("confirmPassword")) {
        setError("The new passwords do not match.");
        return;
      }
      await authRequest("reset-password", { token, newPassword });
      window.location.replace("/admin?reset=1");
    })}>
      <NewPasswordFields />
      {error && <FormNotice error>{error}</FormNotice>}
      <Button className="min-h-10" type="submit" disabled={busy}>{busy ? "Resetting password…" : "Reset password"}</Button>
      <button type="button" onClick={onForgot} className="admin-link">Request a new link</button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [changed, setChanged] = useState(false);
  const { busy, error, setError, submit } = useAdminForm("Could not change your password. Check your current password and try again.");

  return (
    <form className="grid gap-4" onSubmit={(event) => {
      const form = event.currentTarget;
      setChanged(false);
      return submit(event, async (fields) => {
        const newPassword = String(fields.get("newPassword"));
        if (!meetsPasswordPolicy(newPassword)) {
          setError(passwordRequirements);
          return;
        }
        if (newPassword !== fields.get("confirmPassword")) {
          setError("The new passwords do not match.");
          return;
        }
        await authRequest("change-password", { currentPassword: String(fields.get("currentPassword")), newPassword, revokeOtherSessions: true });
        form.reset();
        setChanged(true);
      });
    }}>
      <Field name="currentPassword" label="Current password" type="password" autoComplete="current-password" />
      <NewPasswordFields />
      {error && <FormNotice error>{error}</FormNotice>}
      {changed && <FormNotice>Password changed. Your other sessions have been signed out.</FormNotice>}
      <Button className="min-h-10" type="submit" disabled={busy}>{busy ? "Changing password…" : "Change password"}</Button>
    </form>
  );
}

export function SignOutForm() {
  const { busy, error, submit } = useAdminForm("Could not sign out. Please try again.");

  return (
    <form className="grid gap-3" onSubmit={(event) => submit(event, async () => {
      await authRequest("sign-out");
      window.location.replace("/admin");
    })}>
      {error && <FormNotice error>{error}</FormNotice>}
      <Button variant="outline" className="min-h-10 justify-self-start" type="submit" disabled={busy}>{busy ? "Signing out…" : "Sign out"}</Button>
    </form>
  );
}

"use client";

import { createContext, useContext, useState, type FormEvent, type ReactNode } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const ContactContext = createContext(() => {});

export function useOpenContact() {
  return useContext(ContactContext);
}

export function ContactDialog({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || sent) return;
    setPending(true);
    setError("");
    const input = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "The message couldn’t be sent. Please try again.");
        return;
      }
      setSent(true);
    } catch {
      setError("The message couldn’t be sent. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <ContactContext.Provider value={() => { setSent(false); setError(""); setOpen(true); }}>
      {children}
      <Dialog open={open} onOpenChange={value => { if (!pending) setOpen(value); }}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-lg sm:p-7">
          <DialogTitle className="pr-5 text-2xl">{sent ? "Message sent" : "Email Rohit"}</DialogTitle>
          <DialogDescription>{sent ? "Rohit can reply directly to the email address you provided." : "Tell Rohit what you’re working on. He’ll reply to the email address you enter."}</DialogDescription>
          {sent ? <Button onClick={() => setOpen(false)} className="w-fit">Done</Button> : (
            <form className="grid gap-3" onSubmit={send}>
              <label className="admin-field">Name<input className="admin-input" name="name" autoComplete="name" maxLength={100} required /></label>
              <label className="admin-field">Email<input className="admin-input" name="email" type="email" autoComplete="email" maxLength={254} required /></label>
              <label className="admin-field">Phone (optional)<input className="admin-input" name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
              <label className="admin-field">Message<textarea className="admin-input resize-y" name="message" rows={5} minLength={10} maxLength={3000} required /></label>
              <div hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>
              {error && <p role="alert" className="text-destructive">{error}</p>}
              <Button type="submit" disabled={pending} className="mt-1 w-fit">
                <Send aria-hidden="true" /> {pending ? "Sending…" : "Send message"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </ContactContext.Provider>
  );
}

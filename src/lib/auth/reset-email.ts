import { Resend } from "resend";
import { resetExpiryMinutes } from "./settings";

export function isResetEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM_EMAIL?.trim());
}

export async function sendResetEmail(email: string, token: string, origin: string) {
  const link = new URL("/admin", origin);
  link.searchParams.set("token", token);

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: email,
      subject: "Reset your Rohit Yadav portfolio password",
      text: [
        "Use the link below to reset your portfolio admin password.",
        link.href,
        `The link expires in ${resetExpiryMinutes} minutes and can only be used once.`,
        "If you didn’t request a password reset, you can ignore this email.",
      ].join("\n\n"),
    });

    if (error) console.error("Resend rejected the portfolio password reset email.", error.name);
  } catch {
    console.error("Could not send the portfolio password reset email through Resend.");
  }
}

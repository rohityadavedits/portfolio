import { createHash } from "node:crypto";
import { Resend } from "resend";
import { z } from "zod";
import { getMongoConnection } from "@/lib/db/mongo";
import { portfolioContentId } from "@/lib/db/portfolio-models";
import { portfolioCollections } from "@/lib/db/portfolio-collections";

const contactMessage = z.strictObject({
  name: z.string().trim().min(1).max(100).regex(/^[^\r\n]+$/),
  email: z.email().trim().max(254),
  phone: z.string().trim().max(40).regex(/^[\d+(). -]*$/),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(200),
});

let limiter: Promise<void> | undefined;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || URL.parse(origin)?.host !== host || request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ error: "Open the contact form on the portfolio and try again." }, { status: 403 });
  }

  const reader = request.body?.getReader();
  if (!reader) return Response.json({ error: "Enter your contact details and message." }, { status: 400 });
  const decoder = new TextDecoder();
  let raw = "";
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 16_384) {
        await reader.cancel();
        return Response.json({ error: "Shorten your message and try again." }, { status: 413 });
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
  } catch {
    return Response.json({ error: "Couldn’t read the message." }, { status: 400 });
  }

  let input: unknown;
  try { input = JSON.parse(raw); } catch { input = undefined; }
  const result = contactMessage.safeParse(input);
  if (!result.success) return Response.json({ error: "Enter a valid name, email, and message of at least 10 characters." }, { status: 400 });
  const { name, email, phone, message, website } = result.data;
  if (website) return Response.json({ ok: true });

  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const unavailable = () => Response.json({ error: "The message couldn’t be sent. Please try again later." }, { status: 503 });
  if (!key || !from) return unavailable();

  try {
    const { db } = await getMongoConnection();
    const { content } = portfolioCollections(db);
    const entry = await content.findOne({ _id: portfolioContentId }, { projection: { contact: 1 } });
    const to = z.email().safeParse(entry?.contact.email);
    if (!entry?.contact.isVisible || !to.success) return unavailable();

    const limits = db.collection<{ _id: string; count: number; expiresAt: Date }>("contact_rate_limits");
    limiter ??= limits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).then(() => undefined).catch(error => {
      limiter = undefined;
      throw error;
    });
    await limiter;
    const hour = 60 * 60 * 1000;
    const windowStart = Math.floor(Date.now() / hour) * hour;
    const expiresAt = new Date(windowStart + hour * 2);
    const emailKey = createHash("sha256").update(email.toLowerCase()).digest("hex");
    for (const [scope, limit] of [[emailKey, 3], ["all", 40]] as const) {
      const count = await limits.findOneAndUpdate(
        { _id: `${windowStart}:${scope}` },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
        { upsert: true, returnDocument: "after" },
      );
      if (!count || count.count > limit) {
        return Response.json({ error: "Too many messages were sent recently. Please try again later." }, { status: 429 });
      }
    }

    const { error } = await new Resend(key).emails.send({
      from,
      to: to.data,
      replyTo: email,
      subject: "New message from your portfolio",
      text: [`From: ${name} <${email}>`, ...(phone ? [`Phone: ${phone}`] : []), "", message].join("\n"),
    });
    if (error) {
      console.error("Resend rejected a portfolio message.", error.name);
      return unavailable();
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Portfolio message could not be sent.", error instanceof Error ? error.name : "UnknownError");
    return unavailable();
  }
}

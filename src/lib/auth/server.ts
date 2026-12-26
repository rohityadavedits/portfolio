import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth/minimal";
import { admin } from "better-auth/plugins/admin";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { getSessionCookie } from "better-auth/cookies";
import { after } from "next/server";
import { getMongoConnection, openMongoConnection, type MongoConnection } from "../db/mongo";
import { sendResetEmail } from "./reset-email";
import { meetsPasswordPolicy, passwordLength, passwordRequirements, resetExpiryMinutes } from "./settings";

const cookiePrefix = "rohit-portfolio";

export function isAuthConfigured() {
  return Boolean(process.env.MONGO_URL?.trim() && process.env.BETTER_AUTH_URL &&
    (process.env.BETTER_AUTH_SECRET?.length ?? 0) >= 32);
}

async function createAuth({ client, db }: MongoConnection) {
  if (!isAuthConfigured()) {
    throw new Error("Set MONGO_URL, BETTER_AUTH_URL and a strong BETTER_AUTH_SECRET.");
  }

  const url = new URL(process.env.BETTER_AUTH_URL!);
  const secureCookies = url.protocol === "https:";
  const localHttp = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (!secureCookies && !localHttp) {
    throw new Error("BETTER_AUTH_URL must use HTTPS outside local development.");
  }

  const hello = await db.command({ hello: 1 });
  const supportsTransactions = Boolean(hello.setName || hello.msg === "isdbgrid");
  const database = mongodbAdapter(db, supportsTransactions ? { client } : {});

  const clientIpHeader = process.env.AUTH_TRUSTED_IP_HEADER?.trim();

  return betterAuth({
    appName: "Rohit Yadav Portfolio",
    baseURL: url.origin,
    secret: process.env.BETTER_AUTH_SECRET,
    database,
    plugins: [admin({ defaultRole: "user" })],
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: passwordLength.min,
      maxPasswordLength: passwordLength.max,
      resetPasswordTokenExpiresIn: resetExpiryMinutes * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }) => {
        if ("role" in user && user.role === "admin") {
          await sendResetEmail(user.email, token, url.origin);
        }
      },
    },
    verification: { storeIdentifier: "hashed" },
    session: {
      expiresIn: 60 * 60 * 24,
      updateAge: 60 * 60 * 4,
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/sign-in/email": { window: 60, max: 8 },
        "/request-password-reset": { window: 60, max: 4 },
        "/reset-password": { window: 60, max: 8 },
        "/change-password": { window: 60, max: 8 },
      },
    },
    advanced: {
      cookiePrefix,
      useSecureCookies: secureCookies,
      ipAddress: { ipAddressHeaders: clientIpHeader ? [clientIpHeader] : [] },
      backgroundTasks: { handler: (promise) => after(() => promise.then(() => {})) },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session, ctx) => {
            const user = await ctx?.context.internalAdapter.findUserById(session.userId);
            return Boolean(user && "role" in user && user.role === "admin");
          },
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/change-password" || ctx.path === "/reset-password") {
          const password = ctx.body?.newPassword;
          if (typeof password !== "string" || !meetsPasswordPolicy(password)) {
            throw new APIError("BAD_REQUEST", {
              code: "PASSWORD_POLICY",
              message: passwordRequirements,
            });
          }
        }

        if (ctx.path === "/change-password") {
          return { context: { ...ctx, body: { ...ctx.body, revokeOtherSessions: true } } };
        }
      }),
    },
  });
}

export async function openAuth() {
  const connection = await openMongoConnection();
  try {
    return { auth: await createAuth(connection), client: connection.client };
  } catch (error) {
    await connection.client.close();
    throw error;
  }
}

let authPromise: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  authPromise ??= getMongoConnection().then(createAuth).catch((error: unknown) => {
    authPromise = undefined;
    throw error;
  });
  return authPromise;
}

export async function getAdminSession(headers: Headers) {
  if (!isAuthConfigured() || !getSessionCookie(headers, { cookiePrefix })) return null;

  const auth = await getAuth();
  const session = await auth.api.getSession({ headers });
  return session?.user.role === "admin" ? session : null;
}

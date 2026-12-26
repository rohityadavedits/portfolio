import { getAdminSession, getAuth, isAuthConfigured } from "@/lib/auth/server";
import { isResetEmailConfigured } from "@/lib/auth/reset-email";

const publicEndpoints = new Set([
  "sign-in/email",
  "sign-out",
  "request-password-reset",
  "reset-password",
  "change-password",
]);

export async function POST(request: Request, context: RouteContext<"/api/auth/[...all]">) {
  const { all } = await context.params;
  const endpoint = all.join("/");

  if (!publicEndpoints.has(endpoint)) return new Response(null, { status: 404 });

  if (!isAuthConfigured() || (endpoint === "request-password-reset" && !isResetEmailConfigured())) {
    return Response.json({ code: "AUTH_UNAVAILABLE" }, { status: 503 });
  }

  const auth = await getAuth().catch(() => null);
  if (!auth) return Response.json({ code: "AUTH_UNAVAILABLE" }, { status: 503 });

  if (endpoint === "change-password" && !await getAdminSession(request.headers)) {
    return Response.json({ code: "UNAUTHORIZED" }, { status: 401 });
  }

  return auth.handler(request);
}

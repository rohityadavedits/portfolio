import { isAPIError } from "better-auth/api";
import { openAuth } from "../src/lib/auth/server";
import { meetsPasswordPolicy, passwordRequirements } from "../src/lib/auth/settings";

async function main() {
  const [email, ...name] = process.argv.slice(2);
  if (!email || !name.length) {
    console.error("Usage: bun run auth:create <email> <name>");
    process.exitCode = 1;
    return;
  }

  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!meetsPasswordPolicy(password)) {
    console.error(`Set ADMIN_PASSWORD. ${passwordRequirements}`);
    process.exitCode = 1;
    return;
  }

  const { auth, client } = await openAuth();
  try {
    await auth.api.createUser({ body: { email, name: name.join(" "), role: "admin", password } });
    console.log("Admin account created.");
  } finally {
    await client.close();
  }
}

main().catch((error: unknown) => {
  console.error(isAPIError(error) ? error.body?.code ?? "Admin setup failed." : error instanceof Error ? error.message : "Admin setup failed.");
  process.exitCode = 1;
});

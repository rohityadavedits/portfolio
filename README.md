# Rohit Yadav Portfolio

A Next.js App Router portfolio for Rohit Yadav’s video editing, motion design, and VFX work. The project content is in `src/lib/portfolio.ts`.

## Local development

Use Bun 1.5.0 or newer. The Next.js scripts run on the Bun runtime.

```bash
bun install --frozen-lockfile
bun run dev
```

Open [localhost:3000](http://localhost:3000). Use `bun run lint`, `bun run typecheck`, and `bun run build` to verify changes.

## Aceternity UI

The shadcn configuration registers `@aceternity`. The portfolio uses Raindrop Shader for the hero and Glowing Effect on project cards. The original hero image is displayed for reduced motion, without JavaScript, and when WebGPU is unavailable.

To enable the shadcn registry tools in Codex, run the following command and restart Codex.

```bash
codex mcp add shadcn -- npx -y shadcn@latest mcp
```

## Admin sign-in

The admin area lives at `/admin`. Admin accounts are provisioned from the terminal. The browser supports sign-in, sign-out, password reset, and password changes.

If `.env` does not exist, copy `.env.example` to that path. Set `BETTER_AUTH_URL` to the exact site origin, `BETTER_AUTH_SECRET` to a randomly generated secret, and `RESEND_API_KEY` and `RESEND_FROM_EMAIL` for a verified Resend sender. Use HTTPS for the deployed site. Disable click tracking on the sender domain so reset links go directly to the site.

Set `MONGO_URL` to the MongoDB connection string. Better Auth uses the `rohit_portfolio` database by default. Set `MONGO_DB_NAME` to override it. The MongoDB adapter creates the required indexes, so the application database user needs permission to create them. Set `AUTH_TRUSTED_IP_HEADER` only if your ingress overwrites that header and prevents direct access to the origin. By default the rate limiter uses a shared bucket for each endpoint.

Create the first admin from the project directory. Choose a password of 8 to 128 characters with an uppercase letter, a lowercase letter, a number, and a symbol.

```bash
read -rsp 'Admin password: ' ADMIN_PASSWORD
printf '\n'
ADMIN_PASSWORD="$ADMIN_PASSWORD" bun run auth:create admin@example.com "Portfolio Admin"
unset ADMIN_PASSWORD
```

The deployed app sends reset emails through the Resend SDK using its server-side API key.

## Portfolio content models

The portfolio shares the MongoDB connection with Better Auth. Run `bun run db:setup` to create the content collections and the index used for published project ordering. The setup command can be rerun.

- `portfolio_content` holds one document identified by `_id: "main"` for the hero, Resume reference, section settings, About, experience, education, toolkit, and contact. Embedded lists use array order.
- `portfolio_projects` holds one document per work item, with its title, description, media reference, visibility, and display order. Each project may include a cover image.

The Zod schemas in `src/lib/db/portfolio-models.ts` validate content and ImageKit references before writes. ImageKit stores the files. The Resume label and favicon belong to the site UI.


## Editing the portfolio

Open `/admin` to sign in, edit each section, manage projects, or change the admin password. Changes appear on the public portfolio after **Save changes**. Existing projects can be hidden and reordered. ImageKit files upload directly from the browser after admin authorization, and replacing a file updates the portfolio reference when the changes are saved.

Set `IMAGEKIT_URL_ENDPOINT`, `IMAGEKIT_PUBLIC_KEY`, and `IMAGEKIT_PRIVATE_KEY` in `.env` for uploads. The private key needs Media Management read and write access and stays on the server.

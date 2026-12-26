import type { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { AdminAuthDialog } from "@/components/admin/auth-dialog";
import { PortfolioEditor } from "@/components/admin/portfolio-editor";
import { AdminPanel } from "@/components/admin/panel";
import { Button } from "@/components/ui/button";
import { cloudinaryCredentials } from "@/lib/cloudinary-video";
import { getAdminSession } from "@/lib/auth/server";
import { readPortfolioEditor } from "@/lib/db/portfolio-editor";
import { portfolioImportAvailable } from "@/lib/db/portfolio-import";
import { importPortfolioAction } from "./actions";

export const metadata: Metadata = { title: "Portfolio admin | Rohit Yadav" };

async function Account({ searchParams }: PageProps<"/admin">) {
  const query = await searchParams;
  const token = typeof query.token === "string" && query.token.length <= 256 ? query.token : undefined;
  const session = await getAdminSession(await headers());

  if (token || !session) {
    return <AdminAuthDialog token={token} forgot={query.forgot === "1"} passwordReset={query.reset === "1"} />;
  }

  const data = await readPortfolioEditor();
  if (!data) {
    const canImport = await portfolioImportAvailable();
    return (
      <AdminPanel title="Portfolio content" description="Import the current portfolio and its ImageKit videos to start editing.">
        {query.import === "failed" && <p role="alert" className="admin-notice admin-notice-error mb-4">The import couldn’t finish. Check that the 12 portfolio videos are public in ImageKit.</p>}
        {canImport ? (
          <form action={importPortfolioAction}>
            <Button type="submit">Import portfolio</Button>
          </form>
        ) : <p role="alert" className="admin-notice admin-notice-error">Portfolio projects exist, but the portfolio content document is missing.</p>}
      </AdminPanel>
    );
  }

  const uploadConfigured = Boolean(process.env.IMAGEKIT_PRIVATE_KEY?.trim() &&
    process.env.IMAGEKIT_PUBLIC_KEY?.trim() && process.env.IMAGEKIT_URL_ENDPOINT?.trim());
  let videoUploadConfigured = false;
  try {
    cloudinaryCredentials();
    videoUploadConfigured = true;
  } catch {
    // ImageKit uploads stay available if Cloudinary is not configured.
  }
  return <PortfolioEditor initialData={data} email={session.user.email}
    uploadConfigured={uploadConfigured} videoUploadConfigured={videoUploadConfigured} />;
}

export default function AdminPage(props: PageProps<"/admin">) {
  return <Suspense fallback={<main className="admin-auth-shell" aria-busy="true" />}><Account {...props} /></Suspense>;
}

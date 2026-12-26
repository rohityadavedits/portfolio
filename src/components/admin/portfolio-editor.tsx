"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clapperboard, Contact, FileText, GraduationCap, ImageIcon, KeyRound, LayoutGrid, Save, UserRound, Wrench, BriefcaseBusiness } from "lucide-react";
import { Sidebar, DesktopSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { savePortfolioAction } from "@/app/admin/actions";
import type { PortfolioEditorData, PortfolioFields } from "@/lib/db/portfolio-editor-model";
import { ChangePasswordForm, SignOutForm } from "./forms";
import { UploadContext } from "./editor-fields";
import { ProjectsEditor, type EditableProject } from "./projects-editor";
import { SectionEditor, sections, type Section } from "./section-editor";

const tabs = [...sections, ["projects", "Projects"]] as const;
type Tab = (typeof tabs)[number][0];

const tabIcons = {
  hero: ImageIcon, resume: FileText, work: LayoutGrid, about: UserRound,
  experience: BriefcaseBusiness, education: GraduationCap, toolkit: Wrench,
  contact: Contact, projects: Clapperboard,
} satisfies Record<Tab, typeof LayoutGrid>;

export function PortfolioEditor({ initialData, email, uploadConfigured, videoUploadConfigured }: {
  initialData: PortfolioEditorData;
  email: string;
  uploadConfigured: boolean;
  videoUploadConfigured: boolean;
}) {
  const [section, setSection] = useState<Tab>("hero");
  const [revision, setRevision] = useState(initialData.revision);
  const [content, setContent] = useState(initialData.content);
  const [projects, setProjects] = useState<EditableProject[]>(initialData.projects);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean }>();
  const busy = saving || uploading;
  const title = tabs.find(([key]) => key === section)?.[1] ?? "Portfolio";

  function updateSection<K extends Section>(key: K, value: PortfolioFields[K]) {
    setContent(current => ({ ...current, [key]: value }));
    setDirty(true);
    setNotice(undefined);
  }

  function updateProjects(value: EditableProject[]) {
    setProjects(value);
    setDirty(true);
    setNotice(undefined);
  }

  async function save() {
    if (!dirty || busy) return;
    setSaving(true);
    setNotice(undefined);
    try {
      const lines = (values: string[]) => values.map(value => value.trim()).filter(Boolean);
      const clean = {
        ...content,
        hero: { ...content.hero, roles: lines(content.hero.roles) },
        about: { ...content.about, paragraphs: lines(content.about.paragraphs) },
        experience: {
          ...content.experience,
          items: content.experience.items.map(row => ({ ...row, responsibilities: lines(row.responsibilities) })),
        },
      };
      if (projects.some(project => !project.media)) {
        setSection("projects");
        setNotice({ text: "Add a video or image to each new project, or remove the unfinished draft.", error: true });
        return;
      }
      const result = await savePortfolioAction({ revision, content: clean, projects });
      if (!result.ok) {
        setNotice({ text: result.error, error: true });
        return;
      }
      setRevision(result.data.revision);
      setContent(result.data.content);
      setProjects(result.data.projects);
      setDirty(false);
      setNotice({ text: "Changes saved to the portfolio.", error: false });
    } catch {
      setNotice({ text: "Couldn’t reach the server. Your edits are still here.", error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="admin-editor">
      <header className="admin-editor-bar">
        <div className="admin-editor-width flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Portfolio admin</p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{content.hero.name}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline"><Link href="/" target="_blank" rel="noreferrer">View portfolio <ArrowUpRight aria-hidden="true" /></Link></Button>
            <Button type="button" disabled={!dirty || busy} onClick={save}>
              <Save aria-hidden="true" /> {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </div>
        {notice && <p className={`admin-editor-width admin-editor-notice${notice.error ? " text-destructive" : ""}`} role={notice.error ? "alert" : "status"}>{notice.text}</p>}
      </header>

      <div className="admin-editor-width admin-editor-layout">
        <Sidebar animate={false}>
          <DesktopSidebar className="studio-admin-sidebar">
            <nav aria-label="Portfolio sections" className="admin-editor-nav">
              {tabs.map(([key, label]) => {
                const Icon = tabIcons[key];
                return <button key={key} className="admin-section-button" type="button" aria-pressed={section === key}
                  disabled={busy} onClick={() => setSection(key)}><Icon size={15} aria-hidden="true" /> {label}</button>;
              })}
            </nav>
          </DesktopSidebar>
        </Sidebar>

        <section className="admin-editor-panel" aria-labelledby="section-title">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 id="section-title" className="text-xl font-semibold tracking-tight">{title}</h2>
            {dirty && <span className="text-xs text-muted-foreground">Unsaved changes</span>}
          </div>
          {!uploadConfigured && <p className="admin-notice mb-4">Add the ImageKit URL endpoint, public key and private key to enable image and Resume uploads.</p>}

          {section === "projects" && !videoUploadConfigured && <p className="admin-notice mb-4">Set CLOUDINARY_URL to enable video uploads.</p>}
          <UploadContext.Provider value={{ enabled: uploadConfigured, videoEnabled: videoUploadConfigured, busy, setBusy: setUploading }}>
            <fieldset className="min-w-0" disabled={busy}>
              <div hidden={section !== "projects"}>
                <ProjectsEditor projects={projects} update={updateProjects} />
              </div>
              {section !== "projects" && (
                <div className="grid gap-4">
                  <SectionEditor section={section} content={content} update={updateSection} />
                </div>
              )}
            </fieldset>
          </UploadContext.Provider>
        </section>

        <footer className="admin-editor-footer">
          <div className="min-w-0">
            <p className="font-medium">Admin account</p>
            <p className="wrap-break-word text-sm text-muted-foreground">{email}</p>
          </div>
          <div className="flex flex-wrap items-start gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="min-h-10"><KeyRound aria-hidden="true" /> Update password</Button>
              </DialogTrigger>
              <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:max-w-md">
                <DialogTitle className="pr-6 text-xl font-semibold">Update password</DialogTitle>
                <DialogDescription>Enter your current password and choose a new one.</DialogDescription>
                <ChangePasswordForm />
              </DialogContent>
            </Dialog>
            <SignOutForm />
          </div>
        </footer>
      </div>
    </main>
  );
}

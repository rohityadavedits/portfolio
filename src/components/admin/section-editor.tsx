"use client";

import type { PortfolioFields } from "@/lib/db/portfolio-editor-model";
import { ItemList, MediaField, TextArea, TextField, Toggle } from "./editor-fields";

export const sections = [
  ["hero", "Hero"],
  ["resume", "Resume"],
  ["work", "Selected Work"],
  ["about", "About"],
  ["experience", "Experience"],
  ["education", "Education"],
  ["toolkit", "Toolkit"],
  ["contact", "Contact"],
] as const;

export type Section = (typeof sections)[number][0];

const splitLines = (value: string) => value.split("\n");
const optional = (value: string) => value === "" ? undefined : value;

export function SectionEditor({ section, content, update }: {
  section: Section;
  content: PortfolioFields;
  update: <K extends Section>(key: K, value: PortfolioFields[K]) => void;
}) {
  switch (section) {
    case "hero": {
      const item = content.hero;
      const set = (fields: Partial<typeof item>) => update("hero", { ...item, ...fields });
      return (
        <>
          <TextField label="Name" value={item.name} onChange={name => set({ name })} />
          <div className="admin-fields-grid">
            <TextField label="Headline" value={item.headline} onChange={headline => set({ headline })} />
            <TextField label="Headline accent" value={item.headlineAccent ?? ""} onChange={value => set({ headlineAccent: optional(value) })} />
          </div>
          <TextArea label="Summary" value={item.summary} onChange={summary => set({ summary })} />
          <TextArea label="Roles (one per line)" rows={3} value={item.roles.join("\n")} onChange={value => set({ roles: splitLines(value) })} />
          <TextField label="Location" value={item.location ?? ""} onChange={value => set({ location: optional(value) })} />
          <label className="admin-field">
            <span>Hero motion</span>
            <select className="admin-input" value={item.motion ?? "parallax"} onChange={event => {
              const motion = event.currentTarget.value;
              if (motion === "parallax" || motion === "rain" || motion === "still") set({ motion });
            }}>
              <option value="parallax">Parallax</option>
              <option value="rain">Rain on glass</option>
              <option value="still">Static image</option>
            </select>
          </label>
          <MediaField label="Hero background" kinds={["image"]} url={item.background?.url} image
            onUpload={asset => set({ background: { ...asset, alt: "" } })}
            onRemove={() => set({ background: undefined })} />
        </>
      );
    }
    case "resume": {
      const item = content.resume;
      return (
        <>
          <Toggle label="Show Resume link" disabled={!item.file} checked={item.isVisible} onChange={visible => {
            if (visible && item.file) update("resume", { isVisible: true, file: item.file });
            if (!visible) update("resume", { isVisible: false, file: item.file });
          }} />
          {!item.file && <p className="text-sm text-muted-foreground">Upload a PDF to show the Resume link.</p>}
          <MediaField label="Resume PDF" kinds={["resume"]} url={item.file?.url}
            onUpload={file => update("resume", { isVisible: item.file ? item.isVisible : true, file })}
            onRemove={() => update("resume", { isVisible: false })} />
        </>
      );
    }
    case "work": {
      const item = content.work;
      const set = (fields: Partial<typeof item>) => update("work", { ...item, ...fields });
      return (
        <>
          <Toggle label="Show Selected Work" checked={item.isVisible} onChange={isVisible => set({ isVisible })} />
          <TextField label="Heading" value={item.heading} onChange={heading => set({ heading })} />
          <TextArea label="Summary" value={item.summary ?? ""} onChange={value => set({ summary: optional(value) })} />
        </>
      );
    }
    case "about": {
      const item = content.about;
      const set = (fields: Partial<typeof item>) => update("about", { ...item, ...fields });
      return (
        <>
          <Toggle label="Show About" checked={item.isVisible} onChange={isVisible => set({ isVisible })} />
          <TextField label="Heading" value={item.heading} onChange={heading => set({ heading })} />
          <TextArea label="Bio (separate paragraphs with a blank line)" value={item.paragraphs.join("\n\n")}
            onChange={value => set({ paragraphs: value.split("\n\n") })} />
          <MediaField label="Portrait" kinds={["image"]} url={item.portrait?.url} image
            onUpload={asset => set({ portrait: { ...asset, alt: item.portrait?.alt ?? "" } })}
            onRemove={() => set({ portrait: undefined })} />
          {item.portrait && <TextField label="Portrait alt text" value={item.portrait.alt}
            onChange={alt => item.portrait && set({ portrait: { ...item.portrait, alt } })} />}
          <ItemList label="Specialty" items={item.specialties} empty={() => ({ title: "", description: "" })}
            onChange={specialties => set({ specialties })} render={(row, setRow) => <>
              <TextField label="Specialty title" value={row.title} onChange={title => setRow({ ...row, title })} />
              <TextArea label="Specialty description" rows={2} value={row.description} onChange={description => setRow({ ...row, description })} />
            </>} />
        </>
      );
    }
    case "experience": {
      const item = content.experience;
      const set = (fields: Partial<typeof item>) => update("experience", { ...item, ...fields });
      return (
        <>
          <Toggle label="Show Experience" checked={item.isVisible} onChange={isVisible => set({ isVisible })} />
          <ItemList label="Role" items={item.items} empty={() => ({ role: "", company: "", startMonth: "", isCurrent: false, summary: "", responsibilities: [] })}
            onChange={items => set({ items })} render={(row, setRow) => <>
              <div className="admin-fields-grid">
                <TextField label="Job title" value={row.role} onChange={role => setRow({ ...row, role })} />
                <TextField label="Company" value={row.company} onChange={company => setRow({ ...row, company })} />
                <TextField label="Location" value={row.location ?? ""} onChange={value => setRow({ ...row, location: optional(value) })} />
                <TextField label="Start month" type="month" value={row.startMonth} onChange={startMonth => setRow({ ...row, startMonth })} />
                {!row.isCurrent && <TextField label="End month" type="month" value={row.endMonth ?? ""} onChange={value => setRow({ ...row, endMonth: optional(value) })} />}
                <Toggle label="Current role" checked={row.isCurrent} onChange={isCurrent => setRow({ ...row, isCurrent, endMonth: isCurrent ? undefined : row.endMonth })} />
              </div>
              <TextArea label="Role summary" value={row.summary} onChange={summary => setRow({ ...row, summary })} />
              <TextArea label="Responsibilities (one per line)" value={row.responsibilities.join("\n")}
                onChange={value => setRow({ ...row, responsibilities: splitLines(value) })} />
            </>} />
        </>
      );
    }
    case "education": {
      const item = content.education;
      const set = (fields: Partial<typeof item>) => update("education", { ...item, ...fields });
      return (
        <>
          <Toggle label="Show Education" checked={item.isVisible} onChange={isVisible => set({ isVisible })} />
          <ItemList<PortfolioFields["education"]["items"][number]> label="Qualification" items={item.items} empty={() => ({ qualification: "", institution: "" })}
            onChange={items => set({ items })} render={(row, setRow) => <>
              <div className="admin-fields-grid">
                <TextField label="Qualification name" value={row.qualification} onChange={qualification => setRow({ ...row, qualification })} />
                <TextField label="Institution" value={row.institution} onChange={institution => setRow({ ...row, institution })} />
                <TextField label="Start year" type="number" value={String(row.startYear ?? "")} onChange={value => setRow({ ...row, startYear: value ? Number(value) : undefined })} />
                <TextField label="End year" type="number" value={String(row.endYear ?? "")} onChange={value => setRow({ ...row, endYear: value ? Number(value) : undefined })} />
              </div>
              <TextArea label="Description" rows={2} value={row.description ?? ""} onChange={value => setRow({ ...row, description: optional(value) })} />
            </>} />
        </>
      );
    }
    case "toolkit": {
      const item = content.toolkit;
      const set = (fields: Partial<typeof item>) => update("toolkit", { ...item, ...fields });
      return (
        <>
          <Toggle label="Show Toolkit" checked={item.isVisible} onChange={isVisible => set({ isVisible })} />
          <ItemList<PortfolioFields["toolkit"]["items"][number]> label="Tool" items={item.items} empty={() => ({ name: "", category: "" })}
            onChange={items => set({ items })} render={(row, setRow) => <>
              <div className="admin-fields-grid">
                <TextField label="Tool name" value={row.name} onChange={name => setRow({ ...row, name })} />
                <TextField label="Category" value={row.category} onChange={category => setRow({ ...row, category })} />
              </div>
              <MediaField label="Tool icon" kinds={["image"]} url={row.icon?.url} image
                onUpload={asset => setRow({ ...row, icon: { ...asset, alt: "" } })}
                onRemove={() => setRow({ ...row, icon: undefined })} />
            </>} />
        </>
      );
    }
    case "contact": {
      const item = content.contact;
      const set = (fields: Partial<typeof item>) => update("contact", { ...item, ...fields });
      return (
        <>
          <Toggle label="Show Contact" checked={item.isVisible} onChange={isVisible => set({ isVisible })} />
          <TextField label="Heading" value={item.heading} onChange={heading => set({ heading })} />
          <TextArea label="Summary" value={item.summary ?? ""} onChange={value => set({ summary: optional(value) })} />
          <div className="admin-fields-grid">
            <TextField label="Public email" type="email" value={item.email ?? ""} onChange={value => set({ email: optional(value) })} />
            <TextField label="Phone" type="tel" value={item.phone ?? ""} onChange={value => set({ phone: optional(value) })} />
          </div>
          <TextField label="Location" value={item.location ?? ""} onChange={value => set({ location: optional(value) })} />
          <ItemList<PortfolioFields["contact"]["socialLinks"][number]> label="Social link"
            items={item.socialLinks} empty={() => ({ label: "", url: "" })}
            onChange={socialLinks => set({ socialLinks })} render={(row, setRow) => <>
              <div className="admin-fields-grid">
                <TextField label="Link label" value={row.label} onChange={label => setRow({ ...row, label })} />
                <TextField label="URL" type="url" value={row.url} onChange={url => setRow({ ...row, url, preview: undefined })} />
              </div>
              <MediaField label="Public profile screenshot" kinds={["image"]} url={row.preview?.url} image
                onUpload={asset => setRow({ ...row, preview: { ...asset, alt: "" } })}
                onRemove={() => setRow({ ...row, preview: undefined })} />
            </>} />
        </>
      );
    }
  }
}

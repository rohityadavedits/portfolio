"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { ResumeTrigger } from "@/components/resume-dialog";
import { Button } from "@/components/ui/button";
import { Navbar, NavBody, MobileNav, MobileNavHeader } from "@/components/ui/resizable-navbar";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function SiteHeader({ name, visibleSections, showContact }: {
  name: string;
  visibleSections: string[];
  showContact: boolean;
}) {
  const navigation = [
    { id: "career", label: "Work", show: visibleSections.includes("career") },
    { id: "about", label: "About", show: visibleSections.includes("about") },
    { id: "contact", label: "Contact", show: showContact },
  ].filter(({ show }) => show);
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("");
  const [open, setOpen] = useState(false);
  const brand = (
    <a href="#home" className="brand">
      <span className="brand-mark" aria-hidden="true">{initials}</span>
      <span>{name}</span>
    </a>
  );

  return (
    <header className="studio-header">
      <Navbar className="fixed top-3 z-40 mx-auto">
        <NavBody className="studio-nav">
          {brand}
          <nav aria-label="Main navigation" className="flex items-center gap-8">
            {navigation.map(({ id, label }) => <a key={id} className="nav-link" href={`#${id}`}>{label}</a>)}
          </nav>
          <ResumeTrigger styled={false} className="studio-nav-resume" />
        </NavBody>
        <MobileNav className="studio-mobile-nav">
          <MobileNavHeader>
            {brand}
            <div className="flex items-center gap-1.5">
            <ResumeTrigger styled={false} className="studio-nav-resume mobile-resume" />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open navigation">
                  <Menu aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent className="gap-6 px-6 pt-8">
                <SheetTitle>Navigation</SheetTitle>
                <SheetDescription className="sr-only">Browse {name}’s portfolio.</SheetDescription>
                <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                  {navigation.map(({ id, label }) => (
                    <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 hover:bg-muted">{label}</a>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
            </div>
          </MobileNavHeader>
        </MobileNav>
      </Navbar>
    </header>
  );
}

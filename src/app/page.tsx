import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowDown, ArrowUp, MapPin } from "lucide-react";
import { HeroRain } from "@/components/hero-rain";
import { ParallaxHeroImages } from "@/components/ui/parallax-hero-images";
import { Lamp } from "@/components/ui/lamp";
import { ColourfulText } from "@/components/ui/colourful-text";
import { BackgroundGradient } from "@/components/ui/background-gradient";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import { ContactLinks, HeroEntrance, PortraitEffect, ToolkitCloud } from "@/components/creative-details";
import { ContactDialog } from "@/components/contact-dialog";
import { ResumeDialog, ResumeTrigger } from "@/components/resume-dialog";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { NoiseBackground } from "@/components/ui/noise-background";
import { Timeline } from "@/components/ui/timeline";
import portfolioImages from "@/lib/portfolio-images.json";
import { videoThumbnail } from "@/lib/video-thumbnail";
import { SpecialtyCard } from "@/components/specialty-card";
import { ProjectGallery } from "@/components/project-gallery";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { readPublicPortfolio } from "@/lib/db/public-portfolio";
import type { PortfolioContent } from "@/lib/db/portfolio-models";

const monthFormat = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

function formatMonth(isoMonth: string) {
  return monthFormat.format(new Date(`${isoMonth}-01T00:00:00Z`));
}

function accentLastWord(text: string) {
  const split = text.lastIndexOf(" ");
  if (split < 0) return text;
  return <>{text.slice(0, split)} <em>{text.slice(split + 1)}</em></>;
}

function resumeDownloadUrl(resume: PortfolioContent["resume"]) {
  if (!resume.isVisible) return undefined;
  if (!("fileId" in resume.file)) return resume.file.url;
  const url = new URL(resume.file.url);
  url.searchParams.set("ik-attachment", "true");
  return url.toString();
}

async function Portfolio() {
  await connection();
  const { content, projects } = await readPublicPortfolio();
  const { hero, resume, work, about, experience, education, toolkit, contact } = content;
  const resumeUrl = resumeDownloadUrl(resume);
  const visibleSections = [
    work.isVisible ? "career" : "",
    about.isVisible ? "about" : "",
    experience.isVisible ? "experience" : "",
    education.isVisible ? "academia" : "",
    toolkit.isVisible ? "abilities" : "",
  ];
  const featuredShot = projects.find(({ media }) => media.type === "video" &&
    ("provider" in media.asset ? media.asset.original?.filePath : media.asset.filePath) === "/04_ad s.mp4");
  const featuredVideo = featuredShot?.media.type === "video" ? featuredShot.media.asset : undefined;
  const useProjectFrame = hero.background?.url === portfolioImages["hero-bg.jpg"].url && featuredShot;
  const heroImage = useProjectFrame && featuredVideo ? videoThumbnail(featuredVideo) : hero.background?.url;
  const heroMotion = hero.motion ?? "parallax";
  return (
    <ResumeDialog preview={resume.isVisible ? resume.file.url : undefined} download={resumeUrl}>
      <ContactDialog>
      <a href="#main" className="skip-link">Skip to content</a>
      <SiteHeader name={hero.name} visibleSections={visibleSections} showContact={contact.isVisible} />
      <main id="main">
        <section id="home" className="hero creative-hero" aria-labelledby="hero-title">
          <Lamp />
          <div className="shell creative-hero-inner">
            <HeroEntrance>
              <div>
                <p className="eyebrow hero-kicker"><span aria-hidden="true" /> {hero.name}</p>
                <h1 id="hero-title">{hero.headline}{hero.headlineAccent && <> <em><ColourfulText text={hero.headlineAccent} /></em></>}</h1>
              </div>
              <div className="creative-hero-intro">
                <p className="hero-description">{hero.summary}</p>
                {hero.roles.length > 0 && (
                  <ul aria-label="Creative roles" className="hero-roles">
                    {hero.roles.map(role => <li key={role}>{role}</li>)}
                  </ul>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  {work.isVisible && <MagneticButton strength={.4} maxDistance={12}>
                    <Button asChild className="hero-button rounded-full">
                      <a href="#career">View my work <ArrowDown aria-hidden="true" /></a>
                    </Button>
                  </MagneticButton>}
                  <ResumeTrigger className="hero-button rounded-full" />
                </div>
              </div>
            </HeroEntrance>

            {heroImage && (
              <ContainerScroll>
                <BackgroundGradient containerClassName="creative-screen-glow" className="creative-screen-body">
                  <div className="creative-screen-rail" aria-hidden="true">
                    <span className="screen-lights"><i /><i /><i /></span>
                    {useProjectFrame && <span>{featuredShot.title}</span>}
                    <span className="screen-format">16:9</span>
                  </div>
                  <div className="creative-screen-image" aria-hidden="true">
                    {heroMotion === "parallax"
                      ? <ParallaxHeroImages src={heroImage} />
                      : <Image src={heroImage} alt="" fill unoptimized preload className="hero-image" />}
                    {heroMotion === "rain" && <HeroRain src={heroImage} />}
                  </div>
                </BackgroundGradient>
              </ContainerScroll>
            )}
            {(hero.location || useProjectFrame) && (
              <div className="hero-base">
                {hero.location && <span><MapPin aria-hidden="true" size={14} /> {hero.location}</span>}
                {useProjectFrame && <span className="hero-frame-credit">Still from {featuredShot.title}</span>}
              </div>
            )}
          </div>
        </section>

        {work.isVisible && (
          <section id="career" className="shell section work-section" aria-labelledby="work-title">
            <div className="studio-section-heading">
              <h2 id="work-title" className="section-title">{accentLastWord(work.heading)}</h2>
              {work.summary && <p className="section-summary">{work.summary}</p>}
            </div>
            <ProjectGallery projects={projects} />
          </section>
        )}

        {about.isVisible && (
          <section id="about" className="section surface-section" aria-labelledby="about-title">
            <div className="shell">
              <div className="about-grid">
                {about.portrait && <PortraitEffect src={about.portrait.url} alt={about.portrait.alt} />}
                <div>
                  <p className="eyebrow">About</p>
                  <h2 id="about-title" className="section-title">{accentLastWord(about.heading)}</h2>
                  {about.paragraphs.map((paragraph) => <p key={paragraph} className="section-summary">{paragraph}</p>)}
                </div>
              </div>
              {about.specialties.length > 0 && (
                <div className="mt-10 grid gap-4 md:grid-cols-3">
                  {about.specialties.map(({ title, description }, index) => (
                    <SpecialtyCard key={title} title={title} description={description} index={index} />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {(experience.isVisible || education.isVisible) && <div className="shell studio-credentials">
        {experience.isVisible && (
          <section id="experience" aria-labelledby="experience-title">
            <h2 id="experience-title" className="section-title">Experience</h2>
            <Timeline data={experience.items.map(({ startMonth, endMonth, isCurrent, company, location, role, summary, responsibilities }) => ({
              key: `${company}-${role}-${startMonth}`,
              title: `${formatMonth(startMonth)}${isCurrent ? " – Present" : endMonth ? ` – ${formatMonth(endMonth)}` : ""}`,
              content: <>
                <h3>{role}</h3>
                <p className="mt-1 text-sm text-foreground">{location ? `${company}, ${location}` : company}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{summary}</p>
                {responsibilities.length > 0 && <details className="mt-4 text-sm">
                  <summary className="cursor-pointer text-primary">Responsibilities</summary>
                  <ul className="mt-3 ml-5 list-disc space-y-2 leading-relaxed text-muted-foreground">
                    {responsibilities.map((responsibility) => <li key={responsibility}>{responsibility}</li>)}
                  </ul>
                </details>}
              </>,
            }))} />
          </section>
        )}

        {education.isVisible && (
          <section id="academia" aria-labelledby="education-title">
            <h2 id="education-title" className="section-title">Education</h2>
              <ul className="detail-list">
                {education.items.map(({ startYear, endYear, qualification, institution, description }) => (
                  <li key={`${qualification}-${institution}`}>
                    {(startYear || endYear) && <p className="eyebrow">{startYear && endYear && startYear !== endYear ? `${startYear} – ${endYear}` : startYear ?? endYear}</p>}
                    <h3>{qualification}</h3>
                    <p className="mt-1 text-sm text-foreground">{institution}</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                  </li>
                ))}
              </ul>
          </section>
        )}
        </div>}

        {toolkit.isVisible && (
          <section id="abilities" className="shell section" aria-labelledby="tools-title">
            <h2 id="tools-title" className="section-title">My <em>toolkit.</em></h2>
            <ToolkitCloud items={toolkit.items} />
          </section>
        )}

        {contact.isVisible && (
          <section id="contact" className="section surface-section contact-section" aria-labelledby="contact-title">
            <NoiseBackground animating={false} noiseIntensity={0.12} className="studio-contact-noise" containerClassName="studio-contact-inner"
              gradientColors={["#2c2240", "#1b2033", "#33241a"]}>
            <div className="shell detail-grid">
              <div>
                <h2 id="contact-title" className="section-title">{accentLastWord(contact.heading)}</h2>
                {contact.summary && <p className="section-summary">{contact.summary}</p>}
                {contact.location && <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground"><MapPin aria-hidden="true" size={16} /> {contact.location}</p>}
              </div>
              <div className="creative-contact-side">
                <ContactLinks contact={contact} />
              </div>
            </div>
            </NoiseBackground>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <div className="shell flex flex-wrap items-center justify-between gap-4">
          <p>© {hero.name}</p>
          <a href="#home" className="flex items-center gap-2 hover:text-foreground">Back to top <ArrowUp aria-hidden="true" size={15} /></a>
        </div>
      </footer>
      </ContactDialog>
    </ResumeDialog>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<main className="shell section" role="status">Loading portfolio…</main>}>
      <Portfolio />
    </Suspense>
  );
}

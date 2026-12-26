import { z } from "zod";

const text = z.string().trim().min(1);
const httpsUrl = z.url({ protocol: /^https$/ });
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

export const imageKitAssetSchema = z.strictObject({
  fileId: text,
  filePath: z.string().startsWith("/"),
  url: httpsUrl,
});

export const cloudinaryVideoAssetSchema = z.strictObject({
  provider: z.literal("cloudinary"),
  assetId: text,
  publicId: z.string().regex(/^rohit-portfolio\/videos\/[a-z0-9-]+$/),
  url: httpsUrl,
  original: imageKitAssetSchema.optional(),
});

const videoAssetSchema = z.union([imageKitAssetSchema, cloudinaryVideoAssetSchema]);

const bundledAssetSchema = z.strictObject({
  source: z.literal("local"),
  url: z.string().regex(/^\/(?:images\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:jpe?g|png|svg|webp)|rohit-yadav-resume\.pdf)$/i),
});
const assetSchema = z.union([imageKitAssetSchema, bundledAssetSchema]);
const imageSchema = z.union([
  imageKitAssetSchema.extend({ alt: z.string() }),
  bundledAssetSchema.extend({ alt: z.string() }),
]);

const experienceSchema = z.strictObject({
  role: text,
  company: text,
  location: text.optional(),
  startMonth: yearMonth,
  endMonth: yearMonth.optional(),
  isCurrent: z.boolean(),
  summary: text,
  responsibilities: z.array(text),
}).refine(
  ({ startMonth, endMonth, isCurrent }) => !endMonth || (!isCurrent && endMonth >= startMonth),
  { path: ["endMonth"], message: "Use an end month on or after the start month, or leave it empty for a current role." },
);

const educationSchema = z.strictObject({
  qualification: text,
  institution: text,
  startYear: z.int().positive().optional(),
  endYear: z.int().positive().optional(),
  description: text.optional(),
}).refine(
  ({ startYear, endYear }) => !startYear || !endYear || endYear >= startYear,
  { path: ["endYear"], message: "The end year must be on or after the start year." },
);

export const portfolioContentId = "main" as const;

export const portfolioContentSchema = z.strictObject({
  _id: z.literal(portfolioContentId),
  hero: z.strictObject({
    name: text,
    headline: text,
    headlineAccent: text.optional(),
    summary: text,
    roles: z.array(text),
    location: text.optional(),
    background: imageSchema.optional(),
    motion: z.enum(["parallax", "rain", "still"]).optional(),
  }),
  resume: z.discriminatedUnion("isVisible", [
    z.strictObject({ isVisible: z.literal(false), file: assetSchema.optional() }),
    z.strictObject({ isVisible: z.literal(true), file: assetSchema }),
  ]),
  work: z.strictObject({
    isVisible: z.boolean(),
    heading: text,
    summary: text.optional(),
  }),
  about: z.strictObject({
    isVisible: z.boolean(),
    heading: text,
    paragraphs: z.array(text),
    portrait: imageSchema.optional(),
    specialties: z.array(z.strictObject({ title: text, description: text })),
  }),
  experience: z.strictObject({
    isVisible: z.boolean(),
    items: z.array(experienceSchema),
  }),
  education: z.strictObject({
    isVisible: z.boolean(),
    items: z.array(educationSchema),
  }),
  toolkit: z.strictObject({
    isVisible: z.boolean(),
    items: z.array(z.strictObject({ name: text, category: text, icon: imageSchema.optional() })),
  }),
  contact: z.strictObject({
    isVisible: z.boolean(),
    heading: text,
    summary: text.optional(),
    email: z.email().optional(),
    phone: text.optional(),
    location: text.optional(),
    socialLinks: z.array(z.strictObject({ label: text, url: httpsUrl, preview: imageSchema.optional() })),
  }),
  updatedAt: z.date(),
});

export const portfolioProjectSchema = z.strictObject({
  title: text,
  category: text,
  description: text,
  contribution: text.optional(),
  media: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("image"), asset: imageSchema }),
    z.strictObject({ type: z.literal("video"), asset: videoAssetSchema }),
  ]),
  cover: imageSchema.optional(),
  breakdown: z.strictObject({ before: imageSchema.optional(), after: imageSchema.optional() }).optional(),
  isVertical: z.boolean(),
  isPublished: z.boolean().default(false),
  sortOrder: z.int().nonnegative().default(0),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type VideoAsset = z.infer<typeof videoAssetSchema>;
export type CloudinaryVideoAsset = z.infer<typeof cloudinaryVideoAssetSchema>;
export type ImageKitAsset = z.infer<typeof imageKitAssetSchema>;
export type PortfolioContent = z.infer<typeof portfolioContentSchema>;
export type PortfolioProject = z.infer<typeof portfolioProjectSchema>;

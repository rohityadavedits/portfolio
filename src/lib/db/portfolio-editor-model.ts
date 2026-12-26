import { z } from "zod";
import { portfolioContentSchema, portfolioProjectSchema } from "./portfolio-models";

export const portfolioFieldsSchema = portfolioContentSchema.omit({ _id: true, updatedAt: true });
export const projectFieldsSchema = portfolioProjectSchema.omit({ sortOrder: true, createdAt: true, updatedAt: true });
export const portfolioEditorSchema = z.strictObject({
  revision: z.iso.datetime(),
  content: portfolioFieldsSchema,
  projects: z.array(projectFieldsSchema.extend({ id: z.string().regex(/^[a-f0-9]{24}$/).optional() })),
});

export type PortfolioFields = z.infer<typeof portfolioFieldsSchema>;
export type ProjectFields = z.infer<typeof projectFieldsSchema>;
export type PortfolioEditorData = z.infer<typeof portfolioEditorSchema>;

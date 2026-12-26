import { getMongoConnection } from "./mongo";
import { portfolioCollections } from "./portfolio-collections";
import { portfolioContentId, portfolioContentSchema, portfolioProjectSchema, type PortfolioProject } from "./portfolio-models";
import { starterContent } from "../portfolio";

export type PublicProject = Pick<PortfolioProject,
  "title" | "category" | "description" | "contribution" | "media" | "cover" | "breakdown" | "isVertical"
> & { id: string };

export async function readPublicPortfolio() {
  const { db } = await getMongoConnection();
  const { content, projects } = portfolioCollections(db);
  const entry = await content.findOne({ _id: portfolioContentId });
  if (!entry) return { content: starterContent(new Date(0)), projects: [] };

  const model = portfolioContentSchema.parse(entry);
  const work = model.work.isVisible
    ? await projects.find({ isPublished: true }).sort({ sortOrder: 1, _id: 1 }).toArray()
    : [];
  const publicProjects: PublicProject[] = work.map(({ _id, ...record }) => {
    const { title, category, description, contribution, media, cover, breakdown, isVertical } = portfolioProjectSchema.parse(record);
    return { id: _id.toHexString(), title, category, description, contribution, media, cover, breakdown, isVertical };
  });

  return { content: model, projects: publicProjects };
}

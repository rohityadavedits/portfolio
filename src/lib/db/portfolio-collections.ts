import { MongoServerError, type Db } from "mongodb";
import type { PortfolioContent, PortfolioProject } from "./portfolio-models";

export function portfolioCollections(db: Db) {
  return {
    content: db.collection<PortfolioContent>("portfolio_content"),
    projects: db.collection<PortfolioProject>("portfolio_projects"),
  };
}

export async function setupPortfolioCollections(db: Db) {
  const { content, projects } = portfolioCollections(db);

  try {
    await db.createCollection(content.collectionName);
  } catch (error) {
    if (!(error instanceof MongoServerError && error.codeName === "NamespaceExists")) throw error;
  }

  await projects.createIndex(
    { isPublished: 1, sortOrder: 1, _id: 1 },
    { name: "portfolio_projects_public_order" },
  );
}

import { openMongoConnection } from "../src/lib/db/mongo";
import { setupPortfolioCollections } from "../src/lib/db/portfolio-collections";

async function main() {
  const { client, db } = await openMongoConnection();

  try {
    await setupPortfolioCollections(db);
    console.log("Portfolio collections and project index are ready.");
  } finally {
    await client.close();
  }
}

main().catch((error: unknown) => {
  const cause = error instanceof Error ? error.name : "UnknownError";
  console.error(`Could not set up the portfolio collections (${cause}). Check the MongoDB connection and collection permissions.`);
  process.exitCode = 1;
});

import { MongoClient } from "mongodb";

export async function openMongoConnection() {
  const uri = process.env.MONGO_URL?.trim();
  if (!uri) throw new Error("Set MONGO_URL in .env.");

  const client = new MongoClient(uri, {
    appName: "rohit-portfolio",
    serverSelectionTimeoutMS: 5000,
  });

  try {
    await client.connect();
    return { client, db: client.db(process.env.MONGO_DB_NAME?.trim() || "rohit_portfolio") };
  } catch {
    await client.close();
    throw new Error("Could not connect to the portfolio MongoDB database.");
  }
}

export type MongoConnection = Awaited<ReturnType<typeof openMongoConnection>>;

const state = globalThis as typeof globalThis & {
  rohitPortfolioMongo?: Promise<MongoConnection>;
};

export function getMongoConnection() {
  state.rohitPortfolioMongo ??= openMongoConnection().catch((error: unknown) => {
    state.rohitPortfolioMongo = undefined;
    throw error;
  });
  return state.rohitPortfolioMongo;
}

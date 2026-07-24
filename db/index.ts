import { getDatabase } from "@netlify/database";
import { drizzle } from "drizzle-orm/netlify-db";

export const db = drizzle({ client: getDatabase() });

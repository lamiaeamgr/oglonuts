import { neon } from "@neondatabase/serverless";

let client;

export function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is missing. Copy backend/.env.example to backend/.env and paste your Neon connection string.",
    );
  }
  if (!client) client = neon(process.env.DATABASE_URL);
  return client;
}

export const sql = new Proxy(function () {}, {
  apply(_target, _thisArg, args) {
    return getSql()(...args);
  },
  get(_target, prop) {
    const neonClient = getSql();
    const value = neonClient[prop];
    return typeof value === "function" ? value.bind(neonClient) : value;
  },
});

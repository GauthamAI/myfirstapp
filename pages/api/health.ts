import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../lib/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const p = getPool();
    // lightweight check
    const result = await p.query("SELECT 1 as ok");
    if (result && result.rows && result.rows.length > 0) {
      return res.status(200).json({ ok: true, timestamp: new Date().toISOString() });
    }

    return res.status(502).json({ ok: false, error: "Unexpected DB response" });
  } catch (err) {
    console.error("/api/health error:", err);
    const msg = (err as Error).message || "Unknown error";

    if (msg.includes("Missing one or more required PG env variables")) {
      return res.status(500).json({ ok: false, error: msg });
    }

    return res.status(502).json({ ok: false, error: `DB connection failed: ${msg}` });
  }
}

import type { NextApiRequest, NextApiResponse } from "next";
import { getPool } from "../../lib/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "POST") {
      const { name } = req.body;
      if (!name) return res.status(400).json({ success: false, error: "Name is required" });

      const number = Math.floor(Math.random() * 1000);
      const p = getPool();
      await p.query("INSERT INTO entries (name, number) VALUES ($1, $2)", [name, number]);

      return res.status(200).json({ success: true, name, number });
    }

    // GET method
    const p = getPool();
    const result = await p.query("SELECT * FROM entries ORDER BY id DESC");
    return res.status(200).json(result.rows);
  } catch (err) {
    console.error("/api/submit error:", err);
    const msg = (err as Error).message || "Unknown error";

    if (msg.includes("Missing one or more required PG env variables")) {
      return res.status(500).json({ success: false, error: msg });
    }

    // If the message looks like a connection/auth issue, surface as 502
    if (/ECONNREFUSED|connect|timeout|authentication/i.test(msg)) {
      return res.status(502).json({ success: false, error: `Database connection failed: ${msg}` });
    }

    return res.status(500).json({ success: false, error: msg });
  }
}

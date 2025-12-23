"use client";

import { useEffect, useState } from "react";

interface Entry {
  id: number;
  name: string;
  number: number;
}

export default function Home() {
  const [name, setName] = useState("");
  const [list, setList] = useState<Entry[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Fetch all entries from the API
  const fetchData = async () => {
    try {
      const res = await fetch("/api/submit");
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to fetch entries");
      } else {
        setList(data);
        setError(null);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Failed to fetch entries");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Submit a new name
  const submitName = async () => {
    if (!name) return;

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" }, // required for JSON
        body: JSON.stringify({ name }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to submit name");
      } else {
        setName(""); // clear input
        setError(null);
        fetchData(); // refresh list
      }
    } catch (err) {
      console.error("Submit error:", err);
      setError("Failed to submit name");
    }
  };

  return (
    <main className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">My First App 🚀</h1>

      {error && <p className="text-red-600 mb-2">{error}</p>}

      <input
        className="border p-2 w-full mb-2"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter your name"
      />

      <button
        className="bg-black text-white px-4 py-2 mb-4"
        onClick={submitName}
      >
        Submit
      </button>

      <ul>
        {list.map((item) => (
          <li key={item.id}>
            {item.name} - {item.number}
          </li>
        ))}
      </ul>
    </main>
  );
}

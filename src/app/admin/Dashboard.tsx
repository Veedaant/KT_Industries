"use client";
import { useState, useEffect } from "react";
import { type RecordRow, statuses } from "@/lib/validation";
const headers = { "Content-Type": "application/json" };
function download(rows: RecordRow[]) {
  const cell = (value: unknown) =>
    '"' +
    String(value)
      .replace(/^([\s]*[=+@-])/, "'$1")
      .replaceAll('"', '""') +
    '"';
  const csv = [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "enquiries.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function Dashboard({ signed }: { signed: boolean }) {
  const [rows, set] = useState<RecordRow[]>([]),
    [error, warn] = useState(""),
    [q, search] = useState(""),
    [date, day] = useState(""),
    [product, filter] = useState("");
  useEffect(() => {
    if (signed)
      fetch("/api/enquiries")
        .then((r) => r.json())
        .then(set)
        .catch(() =>
          warn("Unable to load enquiries. Check the database and session."),
        );
  }, [signed]);
  if (!signed)
    return (
      <form
        className="max-w-md"
        onSubmit={async (e) => {
          e.preventDefault();
          const password = new FormData(e.currentTarget).get("password");
          try {
            const r = await fetch("/api/auth", {
              method: "POST",
              headers,
              body: JSON.stringify({ password }),
            });
            if (r.ok) location.reload();
            else
              warn(
                r.status === 429
                  ? "Try again in ten minutes."
                  : "Sign in failed.",
              );
          } catch {
            warn("Connection failed.");
          }
        }}
      >
        <h2>Admin sign in</h2>
        <label>
          Password
          <input
            required
            type="password"
            name="password"
            autoComplete="current-password"
          />
        </label>
        <button className="btn mt-5">Sign in</button>
        <p role="alert">{error}</p>
      </form>
    );
  const matches = rows.filter(
    (r) =>
      (!product || r.product === product) &&
      r.created.startsWith(date) &&
      Object.values(r).join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <h2>Enquiries</h2>
      <button
        onClick={async () => {
          if ((await fetch("/api/auth", { method: "DELETE" })).ok)
            location.reload();
        }}
      >
        Sign out ↗
      </button>
      <div className="grid md:grid-cols-4 gap-4 my-6">
        {["Total", ...statuses].map((s) => (
          <div className="dark p-6" key={s}>
            {s}
            <h3>
              {rows.filter((r) => s === "Total" || r.status === s).length}
            </h3>
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <label>
          Search
          <input onChange={(e) => search(e.target.value)} />
        </label>
        <label>
          Product
          <select onChange={(e) => filter(e.target.value)}>
            <option value="">All</option>
            {Array.from(new Set(rows.map((r) => r.product))).map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          Date (UTC)
          <input type="date" onChange={(e) => day(e.target.value)} />
        </label>
        <button
          disabled={!matches.length}
          className="btn"
          onClick={() => download(matches)}
        >
          Export CSV
        </button>
      </div>
      <p role="alert">{error}</p>
      {matches.map((r) => (
        <article className="border-t py-6 break-words" key={r._id}>
          <h3>
            {r.company} · {r.product}
          </h3>
          <p>
            {r.created.slice(0, 10)}
            {r.quantity && (
              <>
                {" "}
                · {r.quantity} {r.unit} · {r.location}
              </>
            )}
          </p>
          <strong>
            {r.name} · {r.email} · {r.phone}
          </strong>
          <p>{r.message}</p>
          <label>
            Status
            <select
              value={r.status}
              onChange={async (e) => {
                const status = e.target.value;
                try {
                  const resp = await fetch("/api/enquiries", {
                    method: "PATCH",
                    headers,
                    body: JSON.stringify({ id: r._id, status }),
                  });
                  if (!resp.ok) throw Error();
                  warn("");
                  set((all) =>
                    all.map((item) =>
                      item._id === r._id ? { ...item, status } : item,
                    ),
                  );
                } catch {
                  warn("Update failed. Check your session.");
                }
              }}
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </article>
      ))}
    </>
  );
}

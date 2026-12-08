"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [email, setEmail] = useState("admin@tramites.gob");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ email, password }) });
    if (r.ok) { router.push("/admin"); router.refresh(); }
    else { const d = await r.json(); setError(d.error || "Error"); }
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border bg-white p-6">
      <h1 className="text-xl font-bold mb-4">Acceso administración</h1>
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full rounded border p-2" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Correo" />
        <input className="w-full rounded border p-2" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Contraseña" />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button className="rounded bg-blue-700 px-4 py-2 text-white">Ingresar</button>
      </form>
      <p className="mt-3 text-xs text-slate-500">Credenciales seed: admin@tramites.gob / admin123</p>
    </div>
  );
}

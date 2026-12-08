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
    <div className="card" style={{maxWidth:480,margin:"2rem auto",padding:"1.5rem"}}>
      <h1 style={{fontSize:"1.6rem",marginTop:0,marginBottom:"1rem"}}>Acceso administración</h1>
      <form onSubmit={submit} className="space-y-3">
        <label className="label" htmlFor="email">Correo</label>
        <input id="email" className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="correo@ejemplo.gob" autoComplete="username" spellCheck={false} />
        <label className="label" htmlFor="password">Contraseña</label>
        <input id="password" className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Contraseña" autoComplete="current-password" />
        {error && <p style={{color:"var(--danger)",fontSize:"0.9rem"}}>{error}</p>}
        <button className="btn-primary">Ingresar</button>
      </form>
      <p className="muted" style={{marginTop:"0.75rem",fontSize:"0.8rem"}}>Credenciales seed: admin@tramites.gob / admin123</p>
    </div>
  );
}

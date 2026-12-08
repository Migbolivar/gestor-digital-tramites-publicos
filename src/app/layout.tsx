import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { DM_Sans, Source_Serif_4 } from "next/font/google";

const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });
const display = Source_Serif_4({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Gestor Digital de Trámites Públicos",
  description: "Fuente única de requisitos para trámites públicos",
  themeColor: "#f7f6f2",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${body.variable} ${display.variable}`}>
      <body className="site-shell">
        <a href="#main-content" className="sr-only" style={{position:'absolute'}}>Saltar al contenido</a>
        <header style={{ borderBottom: "1px solid var(--line)", background: "#fbfaf7" }}>
          <div className="container-page" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "1rem", paddingBottom: "1rem", gap: "1rem", flexWrap: "wrap" }}>
            <Link href="/" style={{ textDecoration: "none" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.6rem" }}>
                <span style={{ width: 10, height: 10, background: "var(--accent)", borderRadius: 2, display: "inline-block", transform: "translateY(-2px)" }} />
                <span className="font-display" style={{ fontSize: "1.35rem", fontWeight: 600, color: "var(--ink)" }}>Guía de Trámites</span>
              </div>
              <p style={{ margin: "0.15rem 0 0 1.2rem", fontSize: "0.8rem", color: "var(--ink-muted)" }}>Requisitos claros, sin vueltas innecesarias</p>
            </Link>
            <nav style={{ display: "flex", gap: "1.25rem", fontSize: "0.92rem" }}>
              <Link href="/" style={{ textDecoration: "none", color: "var(--ink)" }}>Catálogo</Link>
              <Link href="/admin" style={{ textDecoration: "none", color: "var(--ink-muted)" }}>Administración</Link>
            </nav>
          </div>
        </header>
        <main id="main-content" className="container-page" style={{ paddingTop: "2rem", paddingBottom: "3rem" }}>{children}</main>
        <footer style={{ borderTop: "1px solid var(--line)", padding: "1.25rem 0", color: "var(--ink-muted)", fontSize: "0.82rem" }}>
          <div className="container-page">Prototipo MVP — datos simulados para demostración.</div>
        </footer>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gestor Digital de Trámites Públicos",
  description: "Fuente única de requisitos para trámites públicos",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
            <Link href="/" className="font-semibold text-blue-800">Gestor Digital de Trámites</Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/" className="hover:underline">Catálogo</Link>
              <Link href="/admin" className="hover:underline">Administración</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl p-4">{children}</main>
      </body>
    </html>
  );
}

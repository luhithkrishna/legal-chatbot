import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NyayaLogic India — Deterministic Legal & Citizen Rights Engine',
  description: '0% Generative Hallucination • Bare Act & Statutory Grounds'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark" suppressHydrationWarning>
      <body className="min-h-full bg-[#070b14] text-slate-100" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

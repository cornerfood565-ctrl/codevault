import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'CodeVault — Source code, organized', description: 'A secure cloud library for your team’s source code projects.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }

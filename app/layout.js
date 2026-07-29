import './globals.css';
import { Providers } from './providers';
import { Toaster } from '@/components/ui/sonner';

export const metadata = {
  title: 'CreatorOS — AI Creator Dashboard',
  description: 'The world\'s most beautiful AI creator dashboard. Ideas, downloads, editing, analytics.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <div className="bg-orbs" />
        <Providers>{children}</Providers>
        <Toaster position="top-right" richColors closeButton theme="dark" />
      </body>
    </html>
  );
}

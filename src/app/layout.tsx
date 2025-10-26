import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { DialogProvider } from '@/app/contexts/DialogContext';
import { AuthProvider } from './contexts/AuthContext';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import CustomDialog from '@/app/components/CustomDialog/CustomDialog';

import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Ask Me AI',
  description: 'Ask everything you ever want',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <AuthProvider>
        <DialogProvider>
          <body className={`${geistSans.variable} ${geistMono.variable}`}>
            <AppRouterCacheProvider>
              {children}
              <CustomDialog />
            </AppRouterCacheProvider>
          </body>
        </DialogProvider>
      </AuthProvider>
    </html>
  );
}

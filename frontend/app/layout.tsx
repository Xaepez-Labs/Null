import './globals.css';
import { Inter } from 'next/font/google';
import NotificationBell from '@/components/NotificationBell';
import { WalletProvider } from '@/lib/context/WalletContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Null Protocol',
  description: 'Decentralized Science for Negative Results',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <WalletProvider>
            <nav className="bg-white border-b border-gray-200 px-4 py-2 flex justify-between items-center fixed top-0 w-full z-50">
                <div className="font-bold text-xl text-gray-800">Null Protocol</div>
                <div className="flex items-center gap-4">
                    <NotificationBell />
                </div>
            </nav>
            <div className="pt-16">
                {children}
            </div>
        </WalletProvider>
      </body>
    </html>
  );
}

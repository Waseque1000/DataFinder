import './globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'DataMatch Pro | CSV & XLSX Comparator',
  description: 'Professional grade data comparison and cleaning tool for teams.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <nav className="border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">D</span>
                </div>
                <span className="text-xl font-bold gradient-text">DataMatch Pro</span>
              </div>
              <div className="hidden md:flex items-center gap-8 text-sm font-medium">
                <a href="/" className="hover:text-primary transition-colors">Dashboard</a>
                <a href="/upload" className="hover:text-primary transition-colors">New Comparison</a>
                <a href="/history" className="hover:text-primary transition-colors">History</a>
              </div>
              <div className="flex items-center gap-4">
                <button className="px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-secondary transition-colors">
                  Documentation
                </button>
              </div>
            </div>
          </div>
        </nav>
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-border py-8 bg-card/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-secondary-foreground/60 text-sm">
            &copy; {new Date().getFullYear()} DataMatch Pro. All rights reserved.
          </div>
        </footer>
      </body>
    </html>
  );
}

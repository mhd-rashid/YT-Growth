
import "./globals.css";
import { Inter } from "next/font/google";
import Sidebar from "@/components/Sidebar";
import Providers from "@/components/Providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "YT Growth | Ultimate YouTube SEO Tool",
  description: "Boost your YouTube channel with AI-driven SEO insights.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="flex h-screen overflow-hidden bg-background">
            <Sidebar />
            <main className="flex-1 overflow-y-auto p-8 relative">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}

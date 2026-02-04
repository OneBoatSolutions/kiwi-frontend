import { Inter, Space_Mono } from 'next/font/google'
import './globals.css'
import { Toaster } from "@/components/ui/sonner"
const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const spaceMono = Space_Mono({ 
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-space-mono',
  display: 'swap',
})

export const metadata = {
  title: 'KiwiChat | No Cap AI Learning',
  description: 'AI assistant for Gen Z slang translation.',
}
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} ${spaceMono.variable} font-sans antialiased`}>
        {/* CRT Overlay */}
        <div className="scanlines"></div>
        {children}
         <Toaster />
      </body>
    </html>
  );
}

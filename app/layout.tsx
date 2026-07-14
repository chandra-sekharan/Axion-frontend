import type { Metadata } from 'next'
import './globals.css'
import { Inter, Orbitron } from "next/font/google";
import { cn } from "@/lib/utils";
import { Snackbar } from "@/components/ui/snackbar";

const orbitron = Orbitron({subsets:['latin'],variable:'--font-primary'});
const inter = Inter({subsets:['latin'],variable:'--font-secondary'});

export const metadata: Metadata = {
  title: 'Axion AI',
  description: 'Production-ready AI web application',
  icons: {
    icon: '/logo.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={cn("font-sans", orbitron.variable, inter.variable)}>
      <body suppressHydrationWarning>
        {children}
        <Snackbar />
        </body>
    </html>
  )
}

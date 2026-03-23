import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/layout/Header'

export const metadata: Metadata = {
  title: 'MomConnect — Community for Moms',
  description: 'Ask questions, share recommendations, post events and items for sale.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-gray-50 font-sans">
        <Header />
        {children}
      </body>
    </html>
  )
}

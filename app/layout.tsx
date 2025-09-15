import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI Rehab Estimator - Gary, Indiana',
  description: 'Professional rehab cost estimation tool for single-family homes in Gary, Indiana',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-secondary-50 min-h-screen">
        {children}
      </body>
    </html>
  )
}

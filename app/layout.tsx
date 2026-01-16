import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'VST to NKS Converter',
  description: 'Convert VST instrument files to Native Instruments NKS format',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

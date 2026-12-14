import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: "BookHotelStay - Find Your Perfect Hotel",
  description:
    "Discover and book the best hotels worldwide. Compare prices, read reviews, and find the perfect accommodation for your next trip.",
  keywords: "hotel booking, travel, accommodation, hotels, vacation",
  openGraph: {
    title: "BookHotelStay - Find Your Perfect Hotel",
    description: "Discover and book the best hotels worldwide.",
    type: "website",
    url: "https://bookhotelstay.com",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <Header />
        <main className="min-h-screen pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
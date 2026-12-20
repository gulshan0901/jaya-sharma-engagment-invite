import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://rohit-jaya-engagement-invite.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Rohit & Jaya | Engagement Invitation",
  description: "Join Rohit and Jaya to celebrate their engagement on 17 January 2027.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Rohit & Jaya",
    title: "Rohit & Jaya | Engagement Invitation",
    description: "You are invited to our engagement celebration on 17 January 2027, Gorakhpur.",
    url: `${siteUrl}/`,
    images: [
      {
        url: "/og-image.jpg",
        secureUrl: `${siteUrl}/og-image.jpg`,
        type: "image/jpeg",
        width: 1200,
        height: 630,
        alt: "Rohit and Jaya engagement invitation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#1d0d15",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

import { Almarai, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const almarai = Almarai({
  subsets: ["latin"],
  weight: ["300", "400", "700", "800"],
  variable: "--font-almarai",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata = {
  title: "Cartier Dubai — Maison of Exceptional Craftsmanship",
  description:
    "An immersive journey through Cartier Dubai. Timeless elegance, leather goods, sunglasses, and High Jewelry — crafted beyond luxury.",
  icons: {
    icon: [
      { url: "/Logo/favicon-196x196.avif", type: "image/avif" },
      { url: "/Logo/carteilogo.svg", type: "image/svg+xml" },
    ],
  },
};

export const viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${almarai.variable} ${cormorant.variable}`}>
      <body>{children}</body>
    </html>
  );
}

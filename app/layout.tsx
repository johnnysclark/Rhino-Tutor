import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rhino Tutor",
  description: "A teaching assistant for architecture students learning Rhino3D and Grasshopper.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  );
}

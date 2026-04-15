import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Whisperer - AI Transcription Engine",
  description: "Transform your audio into pixel-perfect text with OpenAI's Whisper model",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pixel ASCII – Biến ảnh thành ký tự",
  description: "Chuyển đổi hình ảnh thành dữ liệu ký tự ASCII theo thời gian thực.",
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}

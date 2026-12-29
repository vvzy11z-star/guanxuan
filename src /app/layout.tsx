import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "观玄｜典籍阅读与研究",
  description: "从阅读一本书，开始建立自己的知识体系。",
  manifest: "/manifest.json"
};
export const viewport: Viewport = {
  themeColor: "#354438",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "监督模型智能建模能力升级",
  description: "从人工开发，到画布配置，再到自然语言驱动 AI 自动建模的交互式成果演示。",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

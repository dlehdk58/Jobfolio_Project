import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Header } from "@/components/header";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "Jobfolio — Your Career, Organized.",
  description: "흩어진 채용공고부터 기업별 지원 문서까지, 취업 준비의 모든 과정을 한곳에서 관리하세요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-screen">
        <Suspense fallback={<div className="fixed inset-x-0 top-0 z-40 h-[60px] border-b border-hairline bg-white" />}>
          <Header />
        </Suspense>
        <main className="mx-auto w-[1200px] pb-24 pt-[60px]">
          <Suspense>
            <StoreProvider>{children}</StoreProvider>
          </Suspense>
        </main>
      </body>
    </html>
  );
}

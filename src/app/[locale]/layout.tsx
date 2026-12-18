import type { Metadata } from "next";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { locales, Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "@/app/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://news.pdfumi.com"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/logo.png", sizes: "512x512", type: "image/png" }],
  },
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }
  setRequestLocale(locale);

  const messages = await getMessages();
  const tMeta = await getTranslations({ locale, namespace: "meta" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tFooter = await getTranslations({ locale, namespace: "footer" });

  return (
    <html lang={locale} className="overflow-x-clip" suppressHydrationWarning>
      <head>
        <meta name="google-adsense-account" content="ca-pub-5857207894827625" />
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-W2HP5QJH"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-6ZYHEMLKFS');`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('pdfumi-news-theme');var d=window.matchMedia('(prefers-color-scheme: dark)').matches;if(t==='dark'||(!t&&d)||(t==='system'&&d)){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`,
          }}
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5857207894827625"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen overflow-x-clip bg-[#fafafa] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex flex-col justify-between antialiased selection:bg-teal-500 selection:text-white">
        <NextIntlClientProvider messages={messages}>
          <Header
            locale={locale as Locale}
            tagline={tMeta("tagline")}
            backText={tNav("backToPdfumi")}
          />
          <main className="flex-1 max-w-7xl mx-auto w-full min-w-0 px-4 sm:px-6 py-6 sm:py-8">
            {children}
          </main>
          <Footer
            locale={locale as Locale}
            tagline={tMeta("tagline")}
            copyrightText={tFooter("copyright")}
            disclaimerText={tFooter("disclaimer")}
            mainToolsText={tFooter("mainTools")}
            aboutText={tFooter("about")}
            contactText={tFooter("contact")}
            editorialText={tFooter("editorial")}
            privacyText={tFooter("privacy")}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

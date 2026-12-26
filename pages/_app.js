import Head from "next/head";
import "../styles/globals.css";
import Layout from "../components/Layout";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { AuthProvider } from "../components/AuthContext";
import { AudioProvider } from "../components/AudioProvider";

export default function App({ Component, pageProps }) {
  const router = useRouter();
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return (
    <>
      <Head>
        <title>Quran App — কুরআন শিক্ষা</title>
        <meta name="description" content="Quran App: ধাপে ধাপে কুরআন পড়া শিখুন — কায়দা, আম্মা পারা ও সম্পূর্ণ কুরআন, বাংলা উচ্চারণ, অর্থ ও ক্বারীর অডিওসহ।" />
        <meta name="application-name" content="Quran App" />
        <meta property="og:title" content="Quran App — কুরআন শিক্ষা" />
        <meta property="og:description" content="Qaida → Amma Para → Full Quran, with Bangla pronunciation, meaning and real qari audio." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://quran-app-bn.vercel.app" />
        <meta property="og:image" content="https://quran-app-bn.vercel.app/og-image.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="theme-color" content="#007a5c" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </Head>
      <AuthProvider>
      <AudioProvider>
        <Layout>
          <div key={router.asPath} className="page-enter"><Component {...pageProps} /></div>
        </Layout>
      </AudioProvider>
      </AuthProvider>
    </>
  );
}

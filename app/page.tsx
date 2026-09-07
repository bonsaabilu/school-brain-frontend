import About from "@/components/layout/About";
import Features from "@/components/layout/Feature";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import Hero from "@/components/layout/Hero";
import TopFooter from "@/components/layout/TopFooter";
import Image from "next/image";


export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-slate-900">
      <Header />
      <main className="pt-16 flex-1 flex flex-col">
        <Hero />
        <Features />
        <About />
        <TopFooter />
        <Footer />
      </main>
    </div>
  );
}

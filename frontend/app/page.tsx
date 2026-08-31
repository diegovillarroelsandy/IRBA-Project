import Navbar from "@/components/store/NavBar";
import Hero from "@/components/store/Hero";
import Features from "@/components/store/Features";
import FeaturedProducts from "@/components/store/FeaturedProducts";
import OfferProducts from "@/components/store/OfferProducts";
import CTA from "@/components/store/CTA";
import Footer from "@/components/store/Footer";
import { Product } from "@/types/product";

async function getHomeData() {
  const res = await fetch("http://localhost:3000/store/home", {
    cache: "no-store",
  });

  return res.json();
}

export default async function Home() {
  const data = await getHomeData();

  return (
    <main className="min-h-screen bg-white">
      <Hero />

      <Features />

      <FeaturedProducts products={data.featured as Product[]} />

      <CTA />

      <OfferProducts products={data.offers as Product[]} />

      <Footer />
    </main>
  );
}

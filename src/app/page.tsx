import { Hero } from "@/components/Hero";
import { LandingSections } from "@/components/LandingSections";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col overflow-x-hidden">
      <Hero />
      <LandingSections />
    </main>
  );
}

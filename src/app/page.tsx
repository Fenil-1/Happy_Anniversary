import DanceBreak from "@/components/DanceBreak";
import FinaleSection from "@/components/FinaleSection";
import HeroSection from "@/components/HeroSection";
import JijuFiles from "@/components/JijuFiles";
import MemoriesSection from "@/components/MemoriesSection";
import MusicPlayer from "@/components/MusicPlayer";
import Navigation from "@/components/Navigation";
import Providers from "@/components/Providers";
import RandomPhotoGenerator from "@/components/RandomPhotoGenerator";
import WeddingTrailer from "@/components/WeddingTrailer";

export default function Home() {
  return (
    <Providers>
      <div className="grain" aria-hidden />
      <Navigation />
      <main className="overflow-x-clip">
        <HeroSection />
        <MemoriesSection />
        <JijuFiles />
        <RandomPhotoGenerator />
        <WeddingTrailer />
        <DanceBreak />
        <FinaleSection />
      </main>
      <MusicPlayer />
    </Providers>
  );
}

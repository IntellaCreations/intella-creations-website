import { Contact } from "@/components/Contact";
import { Effects } from "@/components/Effects";
import { Film } from "@/components/Film";
import { Header } from "@/components/Header";
import { IconSprite } from "@/components/Icons";
import { Lightbox } from "@/components/Lightbox";
import { Process } from "@/components/Process";
import { Clients, Footer, Hero, MobileBar, Ticker } from "@/components/Sections";
import { Services } from "@/components/Services";
import { SiteProvider } from "@/components/SiteProvider";
import { Stats } from "@/components/Stats";
import { WorkGallery } from "@/components/WorkGallery";

export default function Home() {
  return (
    <SiteProvider>
      <IconSprite />
      <Header />
      <main>
        <Hero />
        <Ticker />
        <Stats />
        <Clients />
        <Services />
        <Film />
        <WorkGallery />
        <Process />
        <Contact />
      </main>
      <Footer />
      <MobileBar />
      <Lightbox />
      <Effects />
    </SiteProvider>
  );
}

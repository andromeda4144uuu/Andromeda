import { ARTBOARD_WIDTH, CONTENT_INSET } from "@/lib/artboard-fit";
import { AbstractElement } from "@/components/AbstractElement";
import { Header } from "@/components/Header";
import { HeroWelcome } from "@/components/HeroWelcome";
import { LowerPage } from "@/components/LowerPage";
import { PageFit } from "@/components/PageFit";
import { SiteFooter } from "@/components/SiteFooter";
import { WorkTogether } from "@/components/WorkTogether";

export default function Home() {
  return (
    <>
      <Header />
      <PageFit>
        <div
          className="page-shell relative bg-[#0A0A0A]"
          data-artboard-width={ARTBOARD_WIDTH}
          data-content-inset={CONTENT_INSET}
        >
          <section id="hero" className="hero">
            <AbstractElement />
            <HeroWelcome />
          </section>
          <LowerPage />
          <WorkTogether />
          <SiteFooter />
        </div>
      </PageFit>
    </>
  );
}

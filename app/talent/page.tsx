import type { ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import DroneBay from "@/components/beyond/DroneBay";
import Exhibition from "@/components/beyond/Exhibition";
import FilmRoom from "@/components/beyond/FilmRoom";
import MusicRoom from "@/components/beyond/MusicRoom";
import PhotoGallery from "@/components/beyond/PhotoGallery";
import TravelAtlas from "@/components/beyond/TravelAtlas";
import { TextLink } from "@/components/ui";
import { disciplines, droneNote, type DisciplineKey } from "@/data/creative";
import { breadcrumbs, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Beyond Technology",
  description:
    "The creative side of Daniel Knight (Dolgion Oldokh), IT infrastructure engineer and software developer: music (piano, guitar, harmonica, violin), photography, filmmaking, travel and drone flying.",
  path: "/talent",
});

const LEADS: Record<DisciplineKey, string> = {
  music: "Piano, guitar, violin and harmonica. Select an instrument to look closer.",
  photography: "Landscapes, nature, streets, people and architecture.",
  film: "I record, edit and produce video, from planning a shot to the final cut.",
  travel: "I travel on my own and with others.",
  drone: droneNote,
};

function Chapter({ k, children }: { k: DisciplineKey; children: ReactNode }) {
  const d = disciplines.find((x) => x.key === k)!;
  return (
    <section id={k} className="bx-chapter" aria-labelledby={`${k}-title`}>
      <header className="shell bx-chapter-head">
        <h2 id={`${k}-title`} className="bx-chapter-t" data-reveal>
          {d.title}
        </h2>
        <p className="bx-chapter-lead" data-reveal>
          {LEADS[k]}
        </p>
      </header>
      <div className="shell">{children}</div>
    </section>
  );
}

export default function BeyondPage() {
  return (
    <div className="beyond">
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Beyond Technology" }])} />
      <Exhibition />
      <Chapter k="music">
        <MusicRoom />
      </Chapter>
      <Chapter k="photography">
        <PhotoGallery />
      </Chapter>
      <Chapter k="film">
        <FilmRoom />
      </Chapter>
      <Chapter k="travel">
        <TravelAtlas />
      </Chapter>
      <Chapter k="drone">
        <DroneBay />
      </Chapter>
      <section className="shell bx-outro" aria-labelledby="bx-outro-title">
        <h2 id="bx-outro-title" data-reveal>
          My professional work
        </h2>
        <div className="btn-row" data-reveal>
          <TextLink href="/projects">Projects</TextLink>
          <TextLink href="/infrastructure">Infrastructure</TextLink>
          <TextLink href="/software">Software</TextLink>
          <TextLink href="/contact">Contact</TextLink>
        </div>
      </section>
    </div>
  );
}

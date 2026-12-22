// "Beyond Technology": the creative side of the portfolio.
//
// HOW TO UPDATE
// - Put your files in public/media/... (photos: public/media/photos, videos: public/media/video,
//   audio: public/media/audio, drone: public/media/drone) and add an entry below.
// - Anything with `placeholder: true` is shown as an empty, clearly labelled frame. Replace the
//   entry with your real file and remove the flag. Never point a placeholder at someone else's work.
// - Anything with `sample` is licensed stock media (public domain / CC0, from Wikimedia Commons)
//   standing in until you have your own. It is always labelled "Sample" with its author and
//   licence on the page. Replace it with your own file and delete the `sample` field.
// - Only add facts you can stand behind: real places you visited, real gear, real recordings.
//   Leave optional fields out rather than guessing (camera, lens, year, location...).

/** Licensed stand-in media: shown with a visible "Sample" label and credit. */
export type Sample = { by: string; license: "CC0" | "Public domain"; source: string };

export type DisciplineKey = "music" | "photography" | "film" | "travel" | "drone";

export type Discipline = {
  key: DisciplineKey;
  index: string;
  title: string;
  line: string;
};

export const disciplines: Discipline[] = [
  { key: "music", index: "01", title: "Music", line: "Piano, guitar, harmonica, violin and more." },
  { key: "photography", index: "02", title: "Photography", line: "Landscapes, places and moments." },
  { key: "film", index: "03", title: "Film", line: "Recording, editing and producing video." },
  { key: "travel", index: "04", title: "Travel", line: "On my own and with others." },
  { key: "drone", index: "05", title: "Drone", line: "Aerial photography and video." },
];

/* ------------------------------------------------------------------ */
/* Music                                                               */
/* ------------------------------------------------------------------ */

export type InstrumentKey = "piano" | "guitar" | "violin" | "harmonica";

export type Instrument = {
  key: InstrumentKey;
  name: string;
  /** One honest line. Edit freely. */
  note: string;
};

export const instruments: Instrument[] = [
  { key: "piano", name: "Piano", note: "Keys. Melody and harmony in one instrument." },
  { key: "guitar", name: "Guitar", note: "Steel-string acoustic." },
  { key: "violin", name: "Violin", note: "Four strings and a bow." },
  { key: "harmonica", name: "Harmonica", note: "Free reeds. Fits in a pocket." },
];

export type Recording = {
  title: string;
  instrument: InstrumentKey;
  /** e.g. "/media/audio/evening-piano.mp3". Your own recording or properly licensed audio only. */
  src: string;
  duration?: string;
  year?: string;
  note?: string;
  sample?: Sample;
};

/** Samples until you add your own recordings. Nothing plays until the visitor presses play. */
export const recordings: Recording[] = [
  {
    title: "Gymnopédie No. 3 (Satie)",
    instrument: "piano",
    src: "/media/samples/piano-gymnopedie-3.mp3",
    duration: "0:30",
    sample: { by: "Wikimedia Commons recording", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Satie_Gymnopedie_No._3_for_piano_solo_01.wav" },
  },
  {
    title: "Acoustic guitar solo",
    instrument: "guitar",
    src: "/media/samples/guitar-solo.mp3",
    duration: "0:42",
    sample: { by: "Leechfoot", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Wikipedia_guitar_solo.ogg" },
  },
  {
    title: "Harmonica",
    instrument: "harmonica",
    src: "/media/samples/harmonica.mp3",
    duration: "0:17",
    sample: { by: "mastermesh", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Harmonica_02.ogg" },
  },
];

/** Real photos of you playing. */
export const musicPhotos = [
  {
    src: "/images/beyond/dolgion-guitar.webp",
    width: 1536,
    height: 1024,
    alt: "Daniel Knight sitting cross-legged, playing a sunburst acoustic guitar",
  },
];

/* ------------------------------------------------------------------ */
/* Photography                                                         */
/* ------------------------------------------------------------------ */

export const photoCategories = ["Landscape", "Nature", "Street", "Portrait", "Architecture", "Travel"] as const;
export type PhotoCategory = (typeof photoCategories)[number];

export type Photo = {
  id: string;
  title: string;
  category: PhotoCategory;
  /** e.g. "/media/photos/terelj-morning.jpg". Leave empty for a placeholder. */
  src?: string;
  width: number;
  height: number;
  alt: string;
  location?: string;
  year?: string;
  /** Only when you know it. */
  camera?: string;
  lens?: string;
  placeholder?: boolean;
  sample?: Sample;
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const photos: Photo[] = [
  {
    id: "p1", title: "Ridge line, Khongoryn Els", category: "Landscape", src: "/media/samples/khongoryn-els-ridge.webp", width: 2000, height: 1328,
    alt: "Hikers on the crest of a huge sand dune in the Gobi, wind-shaped ridges fading into haze", location: "Gobi Desert, Mongolia",
    sample: { by: "Sarah Lachise", license: "CC0", source: commons("Hiking_in_Khongoryn_Els_(Unsplash).jpg") },
  },
  {
    id: "p2", title: "Terelj", category: "Nature", src: "/media/samples/terelj-rocks.webp", width: 2000, height: 1270,
    alt: "Granite outcrops above larch forest and grassy slopes in Gorkhi-Terelj National Park", location: "Gorkhi-Terelj, Mongolia",
    sample: { by: "Pierre André Leclercq", license: "CC0", source: commons("Gorchi-Tereldsch-Nationalpark_en_2011.jpg") },
  },
  {
    id: "p3", title: "Singing dunes", category: "Landscape", src: "/media/samples/khongoryn-els-dunes.webp", width: 2000, height: 1283,
    alt: "Pale sand dunes stretched beneath dark mountains under a blue sky", location: "Khongoryn Els, Mongolia",
    sample: { by: "Bernard Gagnon", license: "CC0", source: commons("Khongoryn_Els_03.jpg") },
  },
  {
    id: "p4", title: "Caravan", category: "Travel", src: "/media/samples/khongoryn-els-camels.webp", width: 2000, height: 1333,
    alt: "A rider leading a line of Bactrian camels across gravel plain, dunes and mountains behind", location: "Khongoryn Els, Mongolia",
    sample: { by: "Bernard Gagnon", license: "CC0", source: commons("Camels_at_Khongoryn_Els_01.jpg") },
  },
  {
    id: "p5", title: "Northern steppe", category: "Landscape", src: "/media/samples/khovsgol-province.webp", width: 2000, height: 1333,
    alt: "Wide green steppe rolling toward blue mountains under a pale sky", location: "Khövsgöl Province, Mongolia",
    sample: { by: "Bernard Gagnon", license: "CC0", source: commons("Landscape_of_Khövsgöl_Province.jpg") },
  },
  {
    id: "p6", title: "Open sky", category: "Nature", src: "/media/samples/terelj-skies.webp", width: 2000, height: 1124,
    alt: "Thin white clouds across a deep blue sky over a low grassy hill", location: "Terelj, Mongolia",
    sample: { by: "P. Lechien", license: "CC0", source: commons("Terelj_skies.jpg") },
  },
  {
    id: "p7", title: "Lakeside camp", category: "Travel", src: "/media/samples/khovsgol-camp.webp", width: 2000, height: 1129,
    alt: "White gers on a meadow between a lake shore and pine forest", location: "Khövsgöl, Mongolia",
    sample: { by: "Bernard Gagnon", license: "CC0", source: commons("Alag_Tsar_Tourist_Camp_01.jpg") },
  },
];

/* ------------------------------------------------------------------ */
/* Film                                                                */
/* ------------------------------------------------------------------ */

export type Video = {
  id: string;
  title: string;
  /** Self-hosted file, e.g. "/media/video/showreel.mp4" (H.264 MP4, ideally under 20 MB). */
  src?: string;
  /** Or a YouTube video id. It loads only after the visitor presses play. */
  youtube?: string;
  poster?: string;
  duration?: string;
  year?: string;
  /** What you did on it: filmed, edited, colour, sound... Only what is true. */
  role?: string;
  description?: string;
  kind: "showreel" | "film" | "behind-the-scenes";
  placeholder?: boolean;
};

export const videos: Video[] = [
  { id: "reel", title: "Showreel", kind: "showreel", description: "A short cut of my own footage.", placeholder: true },
  { id: "v1", title: "Short film", kind: "film", placeholder: true },
  { id: "v2", title: "Travel edit", kind: "film", placeholder: true },
  { id: "bts", title: "Behind the scenes", kind: "behind-the-scenes", description: "How a shoot comes together: gear, planning, edit.", placeholder: true },
];

/* ------------------------------------------------------------------ */
/* Travel                                                              */
/* ------------------------------------------------------------------ */

export type Destination = {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  /** "home" is shown as your base, not as a trip. */
  kind: "home" | "visited";
  /** solo / group, only if you want to say it */
  company?: "Solo" | "Group" | "Solo & group";
  year?: string;
  story?: string;
  /** ids from `photos` taken here */
  photoIds?: string[];
  /** ids from `videos` filmed here */
  videoIds?: string[];
};

// Add the places you have actually been. lat/lng in decimal degrees (south and west negative).
export const destinations: Destination[] = [
  {
    id: "ulaanbaatar",
    name: "Ulaanbaatar",
    country: "Mongolia",
    lat: 47.92,
    lng: 106.92,
    kind: "home",
  },
];

/** Real routes, as an ordered list of destination ids. Leave empty until you have one. */
export const routes: { name: string; stops: string[] }[] = [];

/* ------------------------------------------------------------------ */
/* Drone                                                               */
/* ------------------------------------------------------------------ */

export type DroneItem = {
  id: string;
  title: string;
  type: "photo" | "video";
  src?: string;
  poster?: string;
  width: number;
  height: number;
  alt: string;
  location?: string;
  year?: string;
  /** Your aircraft model, only if you want to share it. */
  aircraft?: string;
  placeholder?: boolean;
  sample?: Sample;
};

export const droneWork: DroneItem[] = [
  {
    id: "d1", title: "River valley", type: "photo", src: "/media/samples/aerial-river-valley.webp", width: 2000, height: 1125,
    alt: "Aerial view down a clear green river between forested banks, a truss bridge upstream",
    sample: { by: "BLM Oregon & Washington", license: "Public domain", source: commons("Aerial_view_of_the_Clackamas_Wild_and_Scenic_River_(48009926362).jpg") },
  },
  {
    id: "d2", title: "Snowfield", type: "video", src: "/media/samples/aerial-snow.mp4", poster: "/media/samples/aerial-snow.jpg", width: 1280, height: 720,
    alt: "Aerial video gliding over a snowy landscape",
    sample: { by: "Mecha.Me", license: "CC0", source: commons("Aerial_view_of_snowy_landscape.webm") },
  },
  {
    id: "d3", title: "Top-down", type: "photo", src: "/media/samples/aerial-river-topdown.webp", width: 1, height: 1,
    alt: "Straight-down aerial view of a river: rocky bank on one side, rapids and forest on the other",
    sample: { by: "BLM Oregon & Washington", license: "Public domain", source: commons("Clackamas_Wild_&_Scenic_River_(47952549832).jpg") },
  },
  {
    id: "d4", title: "High desert", type: "video", src: "/media/samples/aerial-sagebrush.mp4", poster: "/media/samples/aerial-sagebrush.jpg", width: 1280, height: 720,
    alt: "Aerial video over sagebrush country",
    sample: { by: "BLM Oregon & Washington", license: "Public domain", source: commons("Drone_view_of_sagebrush_seeding_in_eastern_Oregon_(33293399428).webm") },
  },
];

/** Shown under the drone model. Keep it to what you can verify. */
export const droneNote = "I fly a drone for aerial photography and video.";

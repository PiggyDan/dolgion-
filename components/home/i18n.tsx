"use client";

import { createContext, useContext } from "react";
import { about, caseStudies, experience, hero, otherWork, profile, skills } from "@/data/profile";
import { aboutMn, caseStudiesMn, experienceMn, heroMn, otherWorkMn, profileMn, skillsMn } from "@/data/profile.mn";
import { stages } from "@/data/journey";

export type Lang = "en" | "mn";

const en = {
  nav: { journey: "Journey", work: "Work", experience: "Experience", skills: "Skills", about: "About", contact: "Contact" },
  close: "Close",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  langLabel: "Монгол хэлээр",
  skip: "Skip to content",
  home: "home",
  role: "Systems engineer",
  begin: "Begin the ascent",
  tour: "Guided tour",
  stopTour: "Stop tour",
  touring: "Guided tour",
  viewWork: "View work",
  hintFine: "Scroll or use arrow keys to climb · click a platform",
  hintTouch: "Swipe up to climb · tap a platform",
  overview: "Overview",
  prev: "Previous platform",
  next: "Next platform",
  platform: "Platform",
  stack: "Stack",
  railLabel: "Career platforms",
  noWebgl: "The 3D view isn't available on this device. Everything is still here as text.",
  summit: {
    eyebrow: "The view from here",
    title: "From a remote mining site to running a group's infrastructure and shipping my own product.",
    text: "That's the route so far. Below are the details a hiring team needs: case studies, every role, skills, and how to reach me.",
    work: "Read the case studies",
    contact: "Contact me",
  },
  work: { eyebrow: "Selected work", title: "Case studies", lead: "Four pieces of real work, with what's done, what's in progress and what isn't built yet stated plainly.", read: "Read the case study", other: "Other work", otherLead: "Client sites, company sites and internal tools." },
  exp: { eyebrow: "Experience", title: "Every role, newest first" },
  skills: { eyebrow: "Skills", title: "What I use, and where", console: "Prefer a console? Type a command, or click one below. Try", },
  about: { eyebrow: "About", title: "How I got here" },
  contact: { eyebrow: "Contact", title: "Let's talk", lead: "The quickest way to reach me is email. I reply to every message." },
  cvEn: "CV · English",
  cvMn: "CV · Монгол",
  psHelp: [
    ["Get-Skills", "list skill groups (also: dir, ls)"],
    ["Get-Skills -Group <name|#>", "show one group"],
    ["whoami", "who runs this box"],
    ["cls", "clear the screen"],
  ],
  psNoGroup: "No group matches",
  psTry: "Try 'help'.",
};
type Strings = typeof en;

const mn: Strings = {
  nav: { journey: "Аялал", work: "Ажил", experience: "Туршлага", skills: "Ур чадвар", about: "Тухай", contact: "Холбоо" },
  close: "Хаах",
  menuOpen: "Цэс нээх",
  menuClose: "Цэс хаах",
  langLabel: "Switch to English",
  skip: "Агуулга руу шилжих",
  home: "нүүр",
  role: "Системийн инженер",
  begin: "Аяллаа эхлэх",
  tour: "Хөтөчтэй аялал",
  stopTour: "Аялал зогсоох",
  touring: "Хөтөчтэй аялал",
  viewWork: "Ажлаа үзэх",
  hintFine: "Гүйлгэх эсвэл сумаар өгсөнө · тавцан дээр дарна",
  hintTouch: "Дээш шударч өгсөнө · тавцан дээр дарна",
  overview: "Тойм",
  prev: "Өмнөх тавцан",
  next: "Дараагийн тавцан",
  platform: "Тавцан",
  stack: "Технологи",
  railLabel: "Карьерын тавцангууд",
  noWebgl: "Энэ төхөөрөмж дээр 3D харагдац ажиллахгүй байна. Бүх мэдээлэл текстээр доор байгаа.",
  summit: {
    eyebrow: "Эндээс харахад",
    title: "Алслагдсан уурхайн талбайгаас группийн дэд бүтцийг хариуцаж, өөрийн бүтээгдэхүүнээ гаргах хүртэл.",
    text: "Одоогийн замнал ийм байна. Доор ажилд авах багт хэрэгтэй бүх зүйл бий: кейсүүд, ажил бүр, ур чадвар, холбогдох арга.",
    work: "Кейсүүдийг унших",
    contact: "Холбогдох",
  },
  work: { eyebrow: "Сонгосон ажил", title: "Кейсүүд", lead: "Бодит дөрвөн ажил: юу дууссан, юу явагдаж байгаа, юу хараахан хийгдээгүйг ил тод бичсэн.", read: "Дэлгэрэнгүй (англиар)", other: "Бусад ажил", otherLead: "Захиалгат сайт, компанийн сайт, дотоод хэрэгслүүд." },
  exp: { eyebrow: "Туршлага", title: "Ажил бүр, хамгийн сүүлийнх нь эхэндээ" },
  skills: { eyebrow: "Ур чадвар", title: "Юу ашигладаг, хаана", console: "Консол илүүд үзэх үү? Команд бичих эсвэл доороос дарна уу. Оролдоод үзээрэй:" },
  about: { eyebrow: "Тухай", title: "Энд хүртэл хэрхэн ирсэн бэ" },
  contact: { eyebrow: "Холбоо барих", title: "Ярилцъя", lead: "Надтай хамгийн хурдан холбогдох арга бол имэйл. Бүх захидалд хариулдаг." },
  cvEn: "CV · English",
  cvMn: "CV · Монгол",
  psHelp: [
    ["Get-Skills", "ур чадварын бүлгүүд (мөн: dir, ls)"],
    ["Get-Skills -Group <нэр|#>", "нэг бүлгийг харуулах"],
    ["whoami", "энэ компьютерийн эзэн"],
    ["cls", "дэлгэц цэвэрлэх"],
  ],
  psNoGroup: "Тохирох бүлэг алга",
  psTry: "'help' гэж бичээд үзээрэй.",
};

const DATA = {
  en: { t: en, hero, stages: stages.en, caseStudies, otherWork, experience, skills, about, me: { name: profile.name, positioning: profile.positioning, availability: profile.availability, location: profile.location } },
  mn: { t: mn, hero: heroMn, stages: stages.mn, caseStudies: caseStudiesMn, otherWork: otherWorkMn, experience: experienceMn, skills: skillsMn, about: aboutMn, me: profileMn },
};
export type Data = (typeof DATA)["en"];

export const LangContext = createContext<Lang>("en");
export const useData = (): Data => DATA[useContext(LangContext)] as Data;
export const dataFor = (l: Lang): Data => DATA[l] as Data;

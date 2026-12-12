"use client";
import { Cursor, SmoothScroll } from "@/components/Chrome";
import Landing from "@/site/Landing";
import Rail from "@/rail/Rail";
import Lookbook from "@/rail/Lookbook";
import { Header, Loader } from "@/fitting/sections";
import { About, Blogs, Contact, Customization, Fabrics, Faq, Reviews, Stores, Why } from "@/site/Sections";
import { Drawer } from "@/rail/FittingDrawer";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Loader />
      <Header />
      <main>
        <Landing />
        <Rail />
        <Lookbook />
        <About />
        <Why />
        <Customization />
        <Fabrics />
        <Stores />
        <Reviews />
        <Blogs />
        <Faq />
        <Contact />
      </main>
      <Drawer />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}

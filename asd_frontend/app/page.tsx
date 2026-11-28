"use client";

import { useState } from "react";

import { Analyzer } from "@/app/components/analyzer";
import { FeatureCards } from "@/app/components/feature-cards";
import { Footer } from "@/app/components/footer";
import { Header } from "@/app/components/header";
import { Hero } from "@/app/components/hero";
import {
  AboutSection,
  FeedbackSection,
  WorkflowSection,
} from "@/app/components/content-sections";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <main className="page-bg min-h-screen">
      <Header
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((open) => !open)}
      />
      <Hero />
      <FeatureCards />
      <Analyzer />
      <AboutSection />
      <WorkflowSection />
      <FeedbackSection />
      <Footer />
    </main>
  );
}

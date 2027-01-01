import { useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { BackToTop } from './components/BackToTop';
import { ContactSection } from './components/ContactSection';
import { CustomCursor } from './components/CustomCursor';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { JourneyMapSection } from './components/JourneyMapSection';
import { PoliceLine } from './components/motion/PoliceLine';
import { NAV_ITEMS, Navbar } from './components/Navbar';
import { PhotoGallery } from './components/PhotoGallery';
import { ProjectShowcase } from './components/ProjectShowcase';
import { RestrictedIntro } from './components/RestrictedIntro';
import { ForensicLabSection } from './components/forensic/ForensicLabSection';
import { ScrollProgress } from './components/ScrollProgress';
import { SkillsSection } from './components/SkillsSection';
import { portfolioLocations } from './data/locations';
import { useActiveSection } from './hooks/useActiveSection';
import { useTheme } from './hooks/useTheme';

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const activeSection = useActiveSection(SECTION_IDS);
  const [selectedLocationId, setSelectedLocationId] = useState<string>(
    portfolioLocations[0].id
  );
  const [mapFocusRequestCount, setMapFocusRequestCount] = useState(0);

  const handleJumpToMapLocation = (locationId: string) => {
    setSelectedLocationId(locationId);
    setMapFocusRequestCount((count) => count + 1);
    const mapSection = document.getElementById('journey');
    if (mapSection) {
      mapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F1EEE4] text-[#111315] transition-colors duration-300 dark:bg-[#111315] dark:text-[#F1EEE4]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#111315] focus:px-4 focus:py-2 font-mono text-xs font-bold text-[#F5D52A]"
      >
        Skip to main content
      </a>

      <RestrictedIntro />
      <CustomCursor />
      <ScrollProgress />
      <Navbar
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main id="main-content">
        <HeroSection />

        {/* Signature Hero -> Subject Profile Angled Caution Tape Transition */}
        <div className="bg-[#111315] overflow-hidden">
          <PoliceLine
            text="POLICE LINE — CREATIVE AREA — DO NOT DISTURB"
            variant="angled"
            angle={-1.15}
          />
        </div>

        <AboutSection />

        <JourneyMapSection
          selectedLocationId={selectedLocationId}
          focusRequestCount={mapFocusRequestCount}
          onSelectLocation={setSelectedLocationId}
        />

        <ExperienceTimeline onJumpToMapLocation={handleJumpToMapLocation} />

        {/* Strategic Dark/Light Divider Before Evidence Archive */}
        <div className="bg-[#F1EEE4] dark:bg-[#111315] overflow-hidden">
          <PoliceLine
            text="EVIDENCE ARCHIVE — CASE ISR-001 — VERIFIED WORK"
            variant="divider"
            reverse
          />
        </div>

        <ProjectShowcase />
        <PhotoGallery />
        <SkillsSection />
        <ForensicLabSection />
        <ContactSection />
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectDialog } from './components/ProjectDialog';
import { Work } from './components/Work';
import { getProfile, getProjects } from './lib/api';
import type { Profile, ProjectSelection, ProjectsResponse } from './types';

const SPY_SECTIONS = ['work', 'about', 'contact'];

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<ProjectsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState('');
  const [selection, setSelection] = useState<ProjectSelection | null>(null);
  const [inquiry, setInquiry] = useState<{ subject: string; nonce: number } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [profileData, projectsData] = await Promise.all([getProfile(), getProjects()]);
      setProfile(profileData);
      setProjects(projectsData);
    } catch (caught) {
      setProfile(null);
      setProjects(null);
      setError(caught instanceof Error ? caught.message : 'Could not load the portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    let ticking = false;

    function updateActiveSection() {
      const marker = window.scrollY + window.innerHeight * 0.4;
      let current = '';

      for (const id of SPY_SECTIONS) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top + window.scrollY <= marker) {
          current = id;
        }
      }

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

      if (atBottom) {
        current = 'contact';
      }

      setActiveSection(current);
      ticking = false;
    }

    function handleScroll() {
      if (ticking) {
        return;
      }

      ticking = true;
      window.requestAnimationFrame(updateActiveSection);
    }

    updateActiveSection();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const handleRetry = useCallback(() => {
    void loadData();
  }, [loadData]);

  const handleDiscuss = useCallback((projectTitle: string) => {
    setInquiry({ subject: `Question about: ${projectTitle}`, nonce: Date.now() });
    setSelection(null);

    window.setTimeout(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('contact')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 0);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setSelection(null);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Header activeSection={activeSection} />

      <main id="main">
        <Hero profile={profile} />
        <Work
          data={projects}
          loading={loading}
          error={error}
          onRetry={handleRetry}
          onSelect={setSelection}
        />
        <About profile={profile} loading={loading} error={error} onRetry={handleRetry} />
        <Contact profile={profile} inquiry={inquiry} />
      </main>

      <Footer />

      <ProjectDialog
        selection={selection}
        onClose={handleCloseDialog}
        onDiscuss={handleDiscuss}
      />
    </>
  );
}

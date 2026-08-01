'use client';

import { useState, useEffect } from 'react';
import Nav from './Nav';
import Hero from './Hero';
import HowItWorks from './HowItWorks';
import LoanProducts from './LoanProducts';
import EMICalculator from './EMICalculator';
import AboutUs from './AboutUs';
import Support from './Support';
import Footer from './Footer';
import ApplyModal from './apply/ApplyModal';

export default function SafeTensorLanding() {
  const [applyOpen, setApplyOpen] = useState(false);
  const [resumeAtAADone, setResumeAtAADone] = useState(false);
  const [resumeAtEkycDone, setResumeAtEkycDone] = useState(false);
  const [resumeAtEkycFailed, setResumeAtEkycFailed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let shouldOpen = false;
    if (params.get('aa') === 'done') {
      setResumeAtAADone(true);
      shouldOpen = true;
      params.delete('aa');
    }
    if (params.get('ekyc') === 'done') {
      setResumeAtEkycDone(true);
      shouldOpen = true;
      params.delete('ekyc');
    }
    if (params.get('ekyc') === 'failed') {
      setResumeAtEkycFailed(true);
      shouldOpen = true;
      params.delete('ekyc');
    }
    if (shouldOpen) {
      setApplyOpen(true);
      const query = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
    }
  }, []);

  function closeApply() {
    setApplyOpen(false);
    setResumeAtAADone(false);
    setResumeAtEkycDone(false);
    setResumeAtEkycFailed(false);
  }

  return (
    <>
      <Nav onApply={() => setApplyOpen(true)} />
      <main>
        <Hero onApply={() => setApplyOpen(true)} />
        <HowItWorks />
        <LoanProducts onApply={() => setApplyOpen(true)} />
        <EMICalculator onApply={() => setApplyOpen(true)} />
        <AboutUs />
        <Support />
      </main>
      <Footer />
      <ApplyModal isOpen={applyOpen} onClose={closeApply} resumeAtAADone={resumeAtAADone} resumeAtEkycDone={resumeAtEkycDone} resumeAtEkycFailed={resumeAtEkycFailed} />
    </>
  );
}


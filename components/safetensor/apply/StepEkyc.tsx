'use client';

import { useState, useEffect } from 'react';
import Toast from '../Toast';
import { createAadharUrl, fetchEAadhaar } from '@/lib/safetensor/mockApis';

export interface StepEkycData {
  ekycDone: boolean;
}

interface Props {
  onNext: (data: StepEkycData) => void;
  onBack: () => void;
  /** True when we've just been redirected back from Signzy Digilocker with ?ekyc=done. */
  resumeAtEkycDone?: boolean;
  /** True when we've just been redirected back from Signzy Digilocker with ?ekyc=failed. */
  resumeAtEkycFailed?: boolean;
}

type ToastState = { message: string; type: 'error' | 'success' | 'info' } | null;

type EkycStage = 'idle' | 'launching' | 'verifying' | 'done';

export default function StepEkyc({ onNext, onBack, resumeAtEkycDone = false, resumeAtEkycFailed = false }: Props) {
  const [ekycStage, setEkycStage] = useState<EkycStage>(resumeAtEkycDone ? 'verifying' : 'idle');
  const [toast, setToast] = useState<ToastState>(
    resumeAtEkycFailed ? { message: 'Aadhaar eKYC was not completed. Please try again.', type: 'error' } : null,
  );

  useEffect(() => {
    if (!resumeAtEkycDone) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchEAadhaar();
        if (cancelled) return;
        if (!res.success) {
          setToast({ message: res.message || 'Could not verify your Aadhaar eKYC. Please try again.', type: 'error' });
          setEkycStage('idle');
          return;
        }
        setEkycStage('done');
        onNext({ ekycDone: true });
      } catch {
        if (cancelled) return;
        setToast({ message: 'Something went wrong while verifying your eKYC. Please try again.', type: 'error' });
        setEkycStage('idle');
      }
    })();
    return () => { cancelled = true; };
  }, [resumeAtEkycDone]);

  async function handleOpenEkyc() {
    setEkycStage('launching');
    try {
      const res = await createAadharUrl();
      if (!res.success || !res.data?.url) {
        setToast({ message: res.message || 'Could not start Aadhaar eKYC. Please try again.', type: 'error' });
        setEkycStage('idle');
        return;
      }
      window.location.href = res.data.url;
    } catch {
      setToast({ message: 'Something went wrong. Please check your connection and try again.', type: 'error' });
      setEkycStage('idle');
    }
  }

  function handleContinue() {
    if (ekycStage !== 'done') { setToast({ message: 'Please complete Aadhaar eKYC first', type: 'error' }); return; }
    onNext({ ekycDone: true });
  }

  return (
    <div className="pt-2 pb-4 space-y-5">
      {toast && (
        <div className="sticky top-0 z-10 -mx-1">
          <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />
        </div>
      )}

      {/* Aadhaar eKYC */}
      <div className="rounded-2xl border-2 border-blue-100 overflow-hidden">
        {/* Header */}
        <div className="bg-blue-50 px-5 py-4 border-b border-blue-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-blue-900">Aadhaar eKYC</p>
              <p className="text-xs text-gray-400">Verify your identity via DigiLocker</p>
            </div>
            {ekycStage === 'done' && (
              <div className="ml-auto flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
                Verified
              </div>
            )}
          </div>
        </div>

        <div className="p-5">
          {ekycStage === 'idle' && (
            <>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                We use DigiLocker to securely verify your Aadhaar details. You&apos;ll be redirected
                to complete the verification and brought back here once it&apos;s done.
              </p>
              <ul className="space-y-2 mb-5">
                {[
                  'Government-verified via DigiLocker',
                  'No documents to upload manually',
                  'Encrypted end-to-end',
                ].map((p) => (
                  <li key={p} className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                      <svg className="w-2.5 h-2.5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <button
                onClick={handleOpenEkyc}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors text-sm"
              >
                Verify with DigiLocker →
              </button>
            </>
          )}

          {(ekycStage === 'launching' || ekycStage === 'verifying') && (
            <div className="flex flex-col items-center gap-4 py-6">
              <div className="w-14 h-14 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
              <div className="text-center">
                <p className="text-sm font-semibold text-blue-900">
                  {ekycStage === 'launching' ? 'Redirecting to DigiLocker…' : 'Verifying your eKYC…'}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {ekycStage === 'launching' ? "You'll come back here once you're done" : 'This will only take a moment'}
                </p>
              </div>
            </div>
          )}

          {ekycStage === 'done' && (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-green-700">Aadhaar eKYC Verified</p>
                <p className="text-xs text-gray-400 mt-1">Your identity has been verified successfully</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 border-2 border-blue-200 text-blue-600 font-semibold py-3.5 rounded-xl hover:bg-blue-50 transition-colors text-sm"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={handleContinue}
          disabled={ekycStage !== 'done'}
          className="flex-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-colors text-sm"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}

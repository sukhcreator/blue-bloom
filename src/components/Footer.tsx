import { useEffect, useState } from 'react';
import { Mail, X } from 'lucide-react';
import { BRAND, getBrandTagline, getLegalDocs } from '../data/product';
import { BluebloomMark } from './Header';

type PolicyKey = 'privacy' | 'terms' | 'refund';

interface FooterProps {
  brandName: string;
  brandLogoUrl: string;
  contactEmail: string;
}

export function Footer({ brandName, brandLogoUrl, contactEmail }: FooterProps) {
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);

  const safeBrandName = brandName.trim() || BRAND.name;
  const safeEmail = contactEmail.trim() || BRAND.contactEmail;
  const wordmark = safeBrandName.toUpperCase();
  const legalDocs = getLegalDocs(safeBrandName, safeEmail);

  useEffect(() => {
    if (!activePolicy) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActivePolicy(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePolicy]);

  const currentDoc = activePolicy ? legalDocs[activePolicy] : null;

  return (
    <>
      <footer className="bg-white border-t border-[#D4E6FA] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 pb-10 border-b border-[#DFEEFD]">
            {/* Brand Identity & Short Description */}
            <div className="max-w-sm">
              <a
                href="#home"
                className="inline-flex items-center gap-2.5 text-[#123461] font-semibold text-lg tracking-tight"
              >
                <BluebloomMark size={26} logoUrl={brandLogoUrl} brandName={safeBrandName} />
                <span className="font-[var(--font-display)] text-[19px] font-bold tracking-[0.06em] text-[#123461]">
                  {wordmark}
                </span>
              </a>
              <p className="mt-3 text-[14px] leading-[1.65] text-[#405975]">
                {getBrandTagline(safeBrandName)}
              </p>
              <a
                href={`mailto:${safeEmail}`}
                className="mt-3 inline-flex items-center gap-2 text-[14px] font-medium text-[#123461] hover:text-[#2563B0] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#2563B0]" aria-hidden="true" />
                <span>{safeEmail}</span>
              </a>
            </div>

            {/* Policy & Navigation Links */}
            <div className="flex flex-wrap gap-x-12 gap-y-6 text-[14px]">
              <div>
                <h3 className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#123461]">
                  Product
                </h3>
                <ul className="mt-3 space-y-2.5 text-[#405975]">
                  <li>
                    <a href="#home" className="hover:text-[#123461] transition-colors">
                      Overview
                    </a>
                  </li>
                  <li>
                    <a href="#whats-included" className="hover:text-[#123461] transition-colors">
                      What&apos;s Included
                    </a>
                  </li>
                  <li>
                    <a href="#how-to-access" className="hover:text-[#123461] transition-colors">
                      How to Access
                    </a>
                  </li>
                  <li>
                    <a href="#license-info" className="hover:text-[#123461] transition-colors">
                      PLR + MRR License
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="hover:text-[#123461] transition-colors">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#123461]">
                  Policies &amp; Support
                </h3>
                <ul className="mt-3 space-y-2.5 text-[#405975]">
                  <li>
                    <button
                      type="button"
                      onClick={() => setActivePolicy('privacy')}
                      className="hover:text-[#123461] transition-colors"
                    >
                      Privacy Policy
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActivePolicy('terms')}
                      className="hover:text-[#123461] transition-colors"
                    >
                      Terms &amp; Conditions
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActivePolicy('refund')}
                      className="hover:text-[#123461] transition-colors"
                    >
                      Refund Policy
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[13px] text-[#667E99]">
            <p>
              &copy; {BRAND.copyrightYear} {safeBrandName}. All rights reserved.
            </p>
            <p>Digital Product – No Physical Shipping · Secure Checkout via SuperProfile</p>
          </div>
        </div>
      </footer>

      {/* Policy Modal */}
      {currentDoc && (
        <div
          className="fixed inset-0 z-50 bg-[#0F3057]/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={currentDoc.title}
          onClick={() => setActivePolicy(null)}
        >
          <div
            className="w-full max-w-lg max-h-[82vh] overflow-y-auto rounded-3xl bg-white border border-[#D4E6FA] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DFEEFD]">
              <div>
                <h2 className="text-[1.4rem] font-bold text-[#123461]">
                  {currentDoc.title}
                </h2>
                <p className="text-[12px] text-[#667E99] mt-0.5">
                  {currentDoc.updated}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                aria-label="Close policy dialog"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#123461] hover:bg-[#F2F8FF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {currentDoc.sections.map((section) => (
                <div key={section.heading}>
                  <h3 className="text-[15px] font-semibold text-[#123461]">
                    {section.heading}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-[1.65] text-[#405975]">
                    {section.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

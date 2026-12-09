import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { NavDestination } from './Header';

interface FooterProps {
  onNavigate: (destination: NavDestination | 'disclaimer') => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <footer className="bg-[#050505] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 border-b border-white/10 pb-10 lg:flex-row lg:items-start">
          {/* Brand Block */}
          <div className="max-w-sm">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16C9B7]"
            >
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-black">
                {!logoFailed ? (
                  <img
                    src={SITE_CONFIG.logoPath}
                    alt="Zuned Bhai Apps Official Logo"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFailed(true)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#0D8272] text-sm font-black text-white">
                    ZB
                  </div>
                )}
              </div>

              <div className="flex flex-col leading-none">
                <span className="text-xl font-extrabold tracking-[-0.03em] text-white">
                  {SITE_CONFIG.brandFirstLine}
                </span>
                <span className="mt-0.5 text-xs font-medium tracking-[0.14em] text-[#16C9B7]">
                  {SITE_CONFIG.brandSecondLine}
                </span>
              </div>
            </button>

            <p className="mt-4 text-sm leading-relaxed text-[#A0A0A0]">
              Official Android App Hub showcasing useful Android applications, games,
              rewards, and digital tools from Zuned Bhai Apps.
            </p>
          </div>

          {/* Navigation & Direct Support Links */}
          <div className="flex flex-col gap-6 lg:items-end">
            <nav
              aria-label="Footer Navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-[#A0A0A0]"
            >
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="whitespace-nowrap transition-colors hover:text-[#16C9B7]"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => onNavigate('our-apps')}
                className="whitespace-nowrap transition-colors hover:text-[#16C9B7]"
              >
                Our Apps
              </button>
              <button
                type="button"
                onClick={() => onNavigate('privacy')}
                className="whitespace-nowrap transition-colors hover:text-[#16C9B7]"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onNavigate('terms')}
                className="whitespace-nowrap transition-colors hover:text-[#16C9B7]"
              >
                Terms &amp; Conditions
              </button>
              <button
                type="button"
                onClick={() => onNavigate('disclaimer')}
                className="whitespace-nowrap transition-colors hover:text-[#16C9B7]"
              >
                Disclaimer
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="whitespace-nowrap transition-colors hover:text-[#16C9B7]"
              >
                Contact Us
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="whitespace-nowrap text-[#16C9B7] transition-colors hover:underline"
              >
                Admin Dashboard
              </button>
            </nav>

            {/* Support Email & Telegram Contact Row */}
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={`mailto:${SITE_CONFIG.contact.supportEmail}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/12 bg-[#111315] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#16C9B7]/60 hover:text-[#16C9B7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#16C9B7]" />
                <span className="break-all">{SITE_CONFIG.contact.supportEmail}</span>
              </a>

              <a
                href={SITE_CONFIG.contact.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0D8272] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7]"
              >
                <Send className="h-4 w-4 shrink-0" />
                <span>Telegram: {SITE_CONFIG.contact.telegramUsername}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-8 flex flex-col items-start justify-between gap-3 text-xs text-[#A0A0A0] sm:flex-row sm:items-center sm:text-sm">
          <p>
            Copyright &copy; {SITE_CONFIG.copyrightYear} {SITE_CONFIG.fullBrandName}.
            All rights reserved.
          </p>
          <p>Official Multi-App Android Hub</p>
        </div>
      </div>
    </footer>
  );
}

import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail, MessageSquare, Send } from 'lucide-react';
import { AndroidAppRecord } from '../data/appsDatabase';
import { SITE_CONFIG } from '../data/siteConfig';

export type LegalTab = 'privacy' | 'terms' | 'disclaimer';

interface LegalAndContactProps {
  apps: AndroidAppRecord[];
  activeLegalTab: LegalTab;
  onSelectLegalTab: (tab: LegalTab) => void;
}

export function LegalAndContact({
  apps,
  activeLegalTab,
  onSelectLegalTab,
}: LegalAndContactProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || trimmedName.length < 2) {
      setFormError('Please enter your name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (!trimmedMessage || trimmedMessage.length < 10) {
      setFormError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      {/* Privacy Policy, Terms & Conditions, and Disclaimer */}
      <section
        id="legal-policies"
        className="border-b border-white/8 bg-[#050505] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[#F59E0B] uppercase">
                Transparency & Policies
              </p>
              <h2 className="section-display-heading mt-2 text-3xl text-white sm:text-4xl">
                Policies & Legal Information
              </h2>
            </div>

            {/* Interactive Legal Document Selector */}
            <div
              role="tablist"
              aria-label="Legal sections"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                role="tab"
                id="privacy-policy"
                aria-selected={activeLegalTab === 'privacy'}
                onClick={() => onSelectLegalTab('privacy')}
                className={`min-h-[40px] whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  activeLegalTab === 'privacy'
                    ? 'bg-[#0D8272] text-white'
                    : 'border border-white/12 bg-[#111315] text-[#A0A0A0] hover:text-white'
                }`}
              >
                Privacy Policy
              </button>

              <button
                type="button"
                role="tab"
                id="terms-conditions"
                aria-selected={activeLegalTab === 'terms'}
                onClick={() => onSelectLegalTab('terms')}
                className={`min-h-[40px] whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  activeLegalTab === 'terms'
                    ? 'bg-[#0D8272] text-white'
                    : 'border border-white/12 bg-[#111315] text-[#A0A0A0] hover:text-white'
                }`}
              >
                Terms &amp; Conditions
              </button>

              <button
                type="button"
                role="tab"
                id="disclaimer"
                aria-selected={activeLegalTab === 'disclaimer'}
                onClick={() => onSelectLegalTab('disclaimer')}
                className={`min-h-[40px] whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  activeLegalTab === 'disclaimer'
                    ? 'bg-[#0D8272] text-white'
                    : 'border border-white/12 bg-[#111315] text-[#A0A0A0] hover:text-white'
                }`}
              >
                Disclaimer
              </button>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 bg-[#111315] p-6 sm:p-8">
            {activeLegalTab === 'privacy' && (
              <div className="space-y-4 text-sm leading-relaxed text-[#A0A0A0] sm:text-base">
                <h3 className="text-2xl font-bold text-white">Privacy Policy</h3>
                <p>
                  Zuned Bhai Apps respects your privacy. This website serves as an
                  informational showcase and directory for Android applications
                  published under Zuned Bhai Apps.
                </p>
                <p>
                  <strong className="font-semibold text-white">
                    Website Information:
                  </strong>{' '}
                  Browsing this app hub does not require account registration. If you
                  submit an inquiry through the Contact Us form, the details you
                  provide (such as your name, email address, and message) are used solely
                  to respond to your support request.
                </p>
                <p>
                  <strong className="font-semibold text-white">
                    Individual Applications:
                  </strong>{' '}
                  Each Android application listed on this website may have its own
                  in-app privacy disclosures and permission requirements depending on
                  its features. Please review the specific permissions requested by
                  Android before installing or using any app.
                </p>
                <p>
                  <strong className="font-semibold text-white">
                    Third-Party Services:
                  </strong>{' '}
                  Some applications may integrate third-party offers, analytics, or
                  external services that operate under their own respective privacy
                  policies.
                </p>
              </div>
            )}

            {activeLegalTab === 'terms' && (
              <div className="space-y-4 text-sm leading-relaxed text-[#A0A0A0] sm:text-base">
                <h3 className="text-2xl font-bold text-white">
                  Terms &amp; Conditions
                </h3>
                <p>
                  By accessing the Zuned Bhai Apps website or downloading any Android
                  application listed here, you agree to use the platform responsibly and
                  in compliance with applicable local laws.
                </p>
                <p>
                  <strong className="font-semibold text-white">
                    Authorized Use:
                  </strong>{' '}
                  Applications provided by Zuned Bhai Apps are intended for personal,
                  non-abusive use. You agree not to reverse-engineer, redistribute
                  modified APK files, or attempt automated abuse of in-app tasks,
                  referral systems, or reward mechanics.
                </p>
                <p>
                  <strong className="font-semibold text-white">
                    Availability &amp; Updates:
                  </strong>{' '}
                  Features, version availability, supported Android versions, and app
                  listings may be updated, paused, or discontinued at any time without
                  prior notice.
                </p>
                <p>
                  <strong className="font-semibold text-white">
                    Intellectual Property:
                  </strong>{' '}
                  The Zuned Bhai Apps brand name, logo, and original website content
                  belong to Zuned Bhai Apps.
                </p>
              </div>
            )}

            {activeLegalTab === 'disclaimer' && (
              <div className="space-y-4 text-sm leading-relaxed text-[#A0A0A0] sm:text-base">
                <h3 className="text-2xl font-bold text-white">Disclaimer</h3>
                <p>
                  All information on the Zuned Bhai Apps website is provided in good
                  faith for general informational purposes regarding our Android
                  applications.
                </p>
                <p>
                  <strong className="font-semibold text-white">
                    No Earnings Guarantee:
                  </strong>{' '}
                  For rewards-oriented applications such as Solved &amp; Easy earn,
                  Zuned Bhai Apps does not guarantee fixed income, specific earnings,
                  or continuous offer availability. Any in-app gems, points, or reward
                  redemptions are strictly subject to the active rules, verification
                  checks, and minimum thresholds displayed inside the application.
                </p>
                <p>
                  <strong className="font-semibold text-white">
                    Device Compatibility:
                  </strong>{' '}
                  Users are responsible for verifying Android version requirements and
                  maintaining safe device practices when installing APK files.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section
        id="contact"
        className="border-b border-white/8 bg-[#050505] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Direct Channels Column */}
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#16C9B7] uppercase">
                Support & Inquiries
              </p>
              <h2 className="section-display-heading mt-2 text-3xl text-white sm:text-4xl lg:text-5xl">
                Contact Us
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#A0A0A0]">
                Have questions about an existing Android release, APK installation, or
                upcoming Zuned Bhai Apps projects? Reach out using the channels below or
                send a message directly.
              </p>

              <div className="mt-8 space-y-4">
                <div className="rounded-2xl border border-white/10 bg-[#111315] p-5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D8272]/20 text-[#16C9B7]">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#A0A0A0]">
                        Support Email
                      </p>
                      <a
                        href={`mailto:${SITE_CONFIG.contact.supportEmail}`}
                        className="mt-1 inline-flex min-h-[44px] items-center break-all text-base font-bold text-white transition-colors hover:text-[#16C9B7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7]"
                      >
                        {SITE_CONFIG.contact.supportEmail}
                      </a>
                      <p className="text-xs text-[#A0A0A0]">
                        Typical response: {SITE_CONFIG.contact.responseWindow}
                      </p>
                      <a
                        href={`mailto:${SITE_CONFIG.contact.supportEmail}`}
                        className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#050505] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#16C9B7]/60 hover:text-[#16C9B7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] sm:w-auto"
                      >
                        <Mail className="h-4 w-4 shrink-0" />
                        <span>Email Support</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#111315] p-5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/15 text-[#F59E0B]">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#A0A0A0]">
                        Telegram
                      </p>
                      <a
                        href={SITE_CONFIG.contact.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex min-h-[44px] items-center break-all text-base font-bold text-white transition-colors hover:text-[#16C9B7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7]"
                      >
                        {SITE_CONFIG.contact.telegramUsername}
                      </a>
                      <p className="text-xs text-[#A0A0A0]">
                        Direct Telegram contact for updates and quick help
                      </p>
                      <a
                        href={SITE_CONFIG.contact.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0D8272] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16C9B7] sm:w-auto"
                      >
                        <Send className="h-4 w-4 shrink-0" />
                        <span>Contact on Telegram</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Contact Form Column */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-white/10 bg-[#111315] p-6 sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-[#16C9B7]" />
                    <h3 className="mt-4 text-2xl font-bold text-white">
                      Message Ready for Review
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#A0A0A0]">
                      Thank you for reaching out to Zuned Bhai Apps regarding{' '}
                      <span className="font-medium text-white">{topic}</span>. Your
                      inquiry details have been validated.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0D8272] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505]"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1.5 block text-sm font-medium text-white"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Enter your name"
                          className="h-12 w-full rounded-xl border border-white/12 bg-[#050505] px-4 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-sm font-medium text-white"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="h-12 w-full rounded-xl border border-white/12 bg-[#050505] px-4 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-topic"
                        className="mb-1.5 block text-sm font-medium text-white"
                      >
                        Related Application or Topic
                      </label>
                      <select
                        id="contact-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="h-12 w-full rounded-xl border border-white/12 bg-[#050505] px-4 text-sm text-white focus:border-[#16C9B7] focus:outline-none"
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        {apps.map((app) => (
                          <option key={app.id} value={app.name}>
                            App Support: {app.name}
                          </option>
                        ))}
                        <option value="APK Download Help">APK Download Help</option>
                        <option value="Business / Collaboration">
                          Business / Collaboration
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block text-sm font-medium text-white"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Describe your question or feedback..."
                        className="w-full rounded-xl border border-white/12 bg-[#050505] p-4 text-sm text-white placeholder-[#A0A0A0] focus:border-[#16C9B7] focus:outline-none"
                      />
                    </div>

                    {formError && (
                      <p role="alert" className="text-sm font-medium text-[#F59E0B]">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0D8272] px-6 py-3 text-base font-medium text-white transition-colors hover:bg-[#16C9B7] hover:text-[#050505] sm:w-auto"
                    >
                      <Send className="h-4 w-4" />
                      <span>Send Message</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

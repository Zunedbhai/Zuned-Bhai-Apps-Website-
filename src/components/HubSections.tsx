import { useState } from 'react';
import {
  ChevronDown,
  Download,
  FolderCheck,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

const HUB_FEATURES = [
  {
    number: '01',
    title: 'Easy to Use Apps',
    description:
      'Every Android application is designed with clean screens, intuitive controls, and straightforward navigation for everyday users.',
    icon: Smartphone,
  },
  {
    number: '02',
    title: 'Regular App Updates',
    description:
      'Applications receive performance refinements, bug fixes, and feature improvements directly from our studio release pipeline.',
    icon: RefreshCw,
  },
  {
    number: '03',
    title: 'Simple Downloads',
    description:
      'Inspect version details, Android compatibility, and download official APK packages cleanly without confusing redirects.',
    icon: Download,
  },
  {
    number: '04',
    title: 'Multiple App Categories',
    description:
      'Explore Rewards & Earning apps alongside upcoming Utility Apps, Android Tools, Gaming, Entertainment, and Productivity releases.',
    icon: FolderCheck,
  },
];

const INSTALL_STEPS = [
  {
    step: '01',
    title: 'Download the APK',
    description:
      'Open any available application in Our Apps and tap the official Download APK button to save the installer file to your Android phone.',
  },
  {
    step: '02',
    title: 'Open the downloaded APK file',
    description:
      'Once the download finishes, tap the notification or open your Android Downloads folder and select the .apk file.',
  },
  {
    step: '03',
    title: 'Allow installation from unknown sources',
    description:
      'If Android prompts for permission, open Settings for your browser or file manager and enable "Allow from this source".',
  },
  {
    step: '04',
    title: 'Install and open the application',
    description:
      'Tap Install, wait a few seconds for Android to complete verification, and launch the app from your home screen.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'What is Zuned Bhai Apps?',
    answer:
      'Zuned Bhai Apps is an official Android App Hub showcasing all current and upcoming Android applications created under the Zuned Bhai Apps brand—from rewards and task apps to utilities, Android tools, games, and productivity apps.',
  },
  {
    question: 'Are all applications free to download?',
    answer:
      'Yes, applications listed on the Zuned Bhai Apps hub are free to download as official APK releases. Individual apps may include optional in-app activities or features governed by each app’s specific rules.',
  },
  {
    question: 'How can I download an APK?',
    answer:
      'Navigate to the Our Apps section, browse or search for an application, and select Download APK or View Details. Once an app’s official APK link is published, tapping Download APK starts the download directly.',
  },
  {
    question: 'How can I find new applications?',
    answer:
      'All new releases are added directly to our centralized app catalog and appear automatically in Our Apps, Category Filters, and the Coming Soon showcase.',
  },
  {
    question: 'How often are applications updated?',
    answer:
      'Updates are released whenever new features, compatibility improvements for newer Android versions, or bug fixes are ready. You can check the latest version number on each app card and details page.',
  },
  {
    question: 'How can I contact support?',
    answer:
      'Visit the Contact Us section below to send a message using the support form or reach out through the official support email and Telegram contact channel once configured.',
  },
];

export function HubSections() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <>
      {/* About & Features Section */}
      <section
        id="features"
        className="border-b border-white/8 bg-[#050505] py-14 sm:py-20"
      >
        <div id="about-hub" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#16C9B7] uppercase">
              About Zuned Bhai Apps
            </p>
            <h2 className="section-display-heading mt-2 text-3xl text-white sm:text-4xl lg:text-5xl">
              Why Explore Our Android App Hub
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A0A0A0] sm:text-lg">
              Built as a scalable home for our growing Android portfolio, Zuned Bhai Apps
              brings clarity, transparent app specifications, and reliable access to every
              release.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HUB_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.number}
                  className="group rounded-2xl border border-white/10 bg-[#111315] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#16C9B7]/40"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0D8272]/20 text-[#16C9B7]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-bold text-[#A0A0A0] tabular-nums">
                      {feature.number}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A0A0A0]">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* How to Install APK Guide */}
      <section
        id="install-guide"
        className="border-b border-white/8 bg-[#050505] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[#F59E0B] uppercase">
                Installation Guide
              </p>
              <h2 className="section-display-heading mt-2 text-3xl text-white sm:text-4xl lg:text-5xl">
                How to Install an Android APK
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#A0A0A0] sm:text-base">
              Follow these four simple steps on your Android smartphone to install an
              official release safely.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {INSTALL_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/10 bg-[#111315] p-6"
              >
                <span className="inline-block text-2xl font-black text-[#16C9B7] tabular-nums">
                  {item.step}.
                </span>
                <h3 className="mt-3 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A0A0A0]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Safety Information */}
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#0D8272]/35 bg-[#111315] p-6 sm:flex-row sm:items-start">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0D8272]/20 text-[#16C9B7]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white sm:text-lg">
                Important Android Installation Safety Information
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#A0A0A0]">
                Only install APK files downloaded directly from the official Zuned Bhai
                Apps website. Always review requested Android permissions during
                installation, keep Google Play Protect enabled on your device, and avoid
                installing modified or re-uploaded APKs from unverified third-party
                websites.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section
        id="faq"
        className="border-b border-white/8 bg-[#050505] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#16C9B7] uppercase">
              Questions & Answers
            </p>
            <h2 className="section-display-heading mt-2 text-3xl text-white sm:text-4xl lg:text-5xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A0A0A0] sm:text-base">
              Quick answers about Zuned Bhai Apps, APK downloads, future releases, and
              support.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={item.question}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#111315] transition-colors hover:border-white/20"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="flex min-h-[58px] w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#16C9B7] sm:px-6"
                  >
                    <span className="text-base font-bold text-white sm:text-lg">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#16C9B7] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-white/8 px-5 pt-3.5 pb-5 text-sm leading-relaxed text-[#A0A0A0] sm:px-6 sm:text-base">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

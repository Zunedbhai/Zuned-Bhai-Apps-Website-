/**
 * ============================================================================
 * ZUNED BHAI APPS — CENTRALIZED MULTI-APP DATABASE
 * ============================================================================
 *
 * This single file powers the entire Zuned Bhai Apps marketplace, search,
 * category filtering, "Available" & "Coming Soon" sections, and every
 * individual App Details page.
 *
 * HOW TO ADD A NEW APP (BEGINNER GUIDE):
 * 1. Scroll down to `APPS_DATABASE`.
 * 2. Copy the complete template object below (between the dashed lines).
 * 3. Paste it inside the `APPS_DATABASE` array (after the previous app's `},`).
 * 4. Update the fields (id, name, icon, category, descriptions, version,
 *    appSize, apkUrl, screenshots, releaseDate, whatsNew, etc.).
 * 5. Save this file. Your app will automatically appear in "All Apps", its
 *    selected category, search results, and get its own Details Page!
 *
 * NOTE: Never add fake APK URLs or fake screenshots. Leave `apkUrl: ''` or
 * `screenshots: []` if not ready yet — the website will automatically display
 * a clean placeholder until you add the real assets.
 *
 * COMPLETE COPY-PASTE EXAMPLE ENTRY:
 * ----------------------------------------------------------------------------
 * {
 *   id: 'smart-unit-converter',
 *   name: 'Smart Unit Converter',
 *   icon: '/assets/apps/smart-unit-converter-icon.png',
 *   category: 'Utility Apps',
 *   shortDescription: 'Convert length, weight, currency, and temperature offline.',
 *   fullDescription:
 *     'Smart Unit Converter is a fast, lightweight Android utility built for students, engineers, and everyday calculations without clutter.',
 *   version: '1.0',
 *   appSize: '14.2 MB',
 *   apkUrl: 'https://your-official-host.com/apks/smart-unit-converter-v1.0.apk',
 *   androidMinVersion: 'Android 8.0+',
 *   screenshots: [
 *     {
 *       url: '/assets/apps/smart-unit-converter-1.png',
 *       caption: 'Main unit conversion dashboard',
 *     },
 *   ],
 *   releaseDate: 'January 2027',
 *   whatsNew: [
 *     'Initial v1.0 release with 12 measurement categories.',
 *     'Offline support and dark-mode friendly interface.',
 *   ],
 *   features: [
 *     { title: 'Offline Ready', description: 'Convert units anytime without internet.' },
 *     { title: 'Fast Search', description: 'Find any unit instantly in one tap.' },
 *   ],
 *   status: 'Available', // 'Available' or 'Coming Soon'
 *   developer: {
 *     name: 'Zuned Bhai Apps',
 *     email: 'ngzuned@gmail.com',
 *     website: 'Zuned Bhai Apps Official Hub',
 *   },
 * },
 * ----------------------------------------------------------------------------
 */

export type AppCategory =
  | 'Rewards & Earning'
  | 'Earning Apps'
  | 'Utility Apps'
  | 'Android Tools'
  | 'Gaming Apps'
  | 'Entertainment Apps'
  | 'Productivity Apps'
  | 'Other Android Applications';

export type AppStatus = 'Available' | 'Coming Soon';

export interface AppScreenshot {
  url: string;
  caption: string;
}

export interface AppFeatureItem {
  title: string;
  description: string;
}

export interface AppDeveloperInfo {
  name: string;
  email: string;
  website: string;
}

export interface AndroidAppRecord {
  /** Unique URL-friendly identifier (no spaces, e.g. "my-new-app") */
  id: string;
  /** Official application name */
  name: string;
  /** Path or URL to the square app icon image (leave "" if not uploaded yet) */
  icon: string;
  /** Marketplace category */
  category: AppCategory;
  /** Concise 1-2 line summary shown on marketplace cards */
  shortDescription: string;
  /** Detailed overview displayed on the individual app details page */
  fullDescription: string;
  /** Current release version string (e.g. "1.0") */
  version: string;
  /** APK file size (e.g. "18.5 MB", or leave "" if unknown yet) */
  appSize: string;
  /** Direct official APK download URL. Leave "" if APK is not uploaded yet. */
  apkUrl: string;
  /** Minimum supported Android OS version (e.g. "Android 7.0+") */
  androidMinVersion?: string;
  /** Real application screenshots. Leave [] until real screenshots are ready. */
  screenshots: AppScreenshot[];
  /** Release date or expected launch window (leave "" if not finalized) */
  releaseDate: string;
  /** Release notes / What's New for the current version */
  whatsNew: string[];
  /** Optional list of core app features */
  features?: AppFeatureItem[];
  /** Current availability status */
  status: AppStatus;
  /** Publisher / developer details */
  developer?: AppDeveloperInfo;
}

/**
 * All supported marketplace categories ready for current & future expansion.
 */
export const APP_CATEGORIES: {
  name: AppCategory;
  summary: string;
}[] = [
  {
    name: 'Rewards & Earning',
    summary: 'Task-based activities, daily streaks, and interactive reward experiences.',
  },
  {
    name: 'Earning Apps',
    summary: 'Engagement-driven Android apps with activity challenges and referral programs.',
  },
  {
    name: 'Utility Apps',
    summary: 'Lightweight everyday Android tools built for speed and simplicity.',
  },
  {
    name: 'Android Tools',
    summary: 'Device helpers, file organizers, and practical system utilities.',
  },
  {
    name: 'Gaming Apps',
    summary: 'Casual, brain-training, and arcade mobile games for Android devices.',
  },
  {
    name: 'Entertainment Apps',
    summary: 'Fun interactive experiences designed for relaxing downtime.',
  },
  {
    name: 'Productivity Apps',
    summary: 'Focused planners, study helpers, and workflow enhancers.',
  },
  {
    name: 'Other Android Applications',
    summary: 'Experimental releases and specialized Android builds from our studio.',
  },
];

/**
 * CENTRALIZED APPLICATION CATALOG
 * Add every new Android application object inside this array.
 */
export const APPS_DATABASE: AndroidAppRecord[] = [
  {
    id: 'solved-and-easy-earn',
    name: 'Solved & Easy earn',
    icon: '/src/assets/images/solved_easy_earn_icon_1796752848693.jpg',
    category: 'Rewards & Earning',
    shortDescription:
      'Complete simple math tasks, collect daily gems, explore special offers, invite friends and manage your rewards.',
    fullDescription:
      'Solved & Easy earn is the inaugural Android release from Zuned Bhai Apps. Built around quick mental-math challenges and daily engagement activities, the app lets you solve simple math tasks, collect daily gems, build streaks, explore special offers, invite friends through Refer & Earn, and manage your activity in the built-in wallet and withdrawal request section.',
    version: '1.0',
    appSize: '', // Add real APK file size (e.g. "18.5 MB") once final APK is uploaded
    apkUrl: '', // Add your official APK download URL here when ready
    androidMinVersion: 'Android 7.0+ (SDK 24)',
    screenshots: [], // Add real screenshot objects { url, caption } once captured
    releaseDate: '2026',
    whatsNew: [
      'Initial v1.0 release of Solved & Easy earn.',
      'Includes Math Solver Tasks, Daily Gems, Special Offers, Refer & Earn, Daily Streak, Playtime Rewards, Wallet, and Withdrawal Requests.',
    ],
    features: [
      {
        title: 'Math Solver Tasks',
        description:
          'Practice quick arithmetic questions and complete simple math tasks at your own pace.',
      },
      {
        title: 'Daily Gems',
        description:
          'Check in every day to collect daily gems and keep your account activity growing.',
      },
      {
        title: 'Special Offers',
        description:
          'Browse optional partner tasks and featured in-app activities available inside the hub.',
      },
      {
        title: 'Refer & Earn',
        description:
          'Share your personal invite code with friends so both of you can join the community.',
      },
      {
        title: 'Daily Streak',
        description:
          'Maintain consecutive daily logins and task completions to unlock streak milestones.',
      },
      {
        title: 'Playtime Rewards',
        description:
          'Earn activity progress while exploring supported casual playtime sessions.',
      },
      {
        title: 'Wallet',
        description:
          'Track your collected gems, task history, and activity balance clearly in one place.',
      },
      {
        title: 'Withdrawal Requests',
        description:
          'Submit and monitor reward redemption requests directly from the wallet screen.',
      },
    ],
    status: 'Available',
    developer: {
      name: 'Zuned Bhai Apps',
      email: 'ngzuned@gmail.com',
      website: 'Zuned Bhai Apps Official Hub',
    },
  },
];

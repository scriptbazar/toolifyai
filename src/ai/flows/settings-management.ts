
'use server';

/**
 * @fileOverview Manages application settings in Firestore.
 *
 * - getSettings - Retrieves the entire settings document.
 * - updateSettings - Updates the settings document with new values.
 */

import { z } from 'zod';
import { getAdminDb, getSettingsData } from '@/lib/firebase-admin';
import { AppSettingsSchema, type AppSettings } from './settings-management.types';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { placeholderImages } from '@/lib/placeholder-images';
import { unstable_cache as cache, revalidatePath } from 'next/cache';


const SETTINGS_COLLECTION = 'settings';
const MAIN_SETTINGS_DOC_ID = 'main';

const defaultFaqSettings = {
    contactFaqs: [
      {
        id: 'faq_contact_1',
        icon: 'MessageSquare' as const,
        question: 'How fast does customer support respond?',
        answer: 'Our support team typically responds to all inquiries within 24 hours. Priority support is provided for Pro and Team subscribers.'
      },
      {
        id: 'faq_contact_2',
        icon: 'HelpCircle' as const,
        question: 'How can I report a bug or suggest a feature?',
        answer: 'You can submit a ticket from your account dashboard or use our Request a Tool page to suggest new utilities.'
      },
      {
        id: 'faq_contact_3',
        icon: 'Mail' as const,
        question: 'Do you offer custom enterprise solutions?',
        answer: 'Yes! Contact us with your custom requirements and our technical team will get back to you with a tailored plan.'
      }
    ],
    pricingFaqs: [
      {
        id: 'faq_price_1',
        icon: 'Zap' as const,
        question: 'Can I cancel my subscription anytime?',
        answer: 'Yes, you can cancel your subscription at any time from your account billing settings. You will retain access until the end of your billing cycle.'
      },
      {
        id: 'faq_price_2',
        icon: 'CreditCard' as const,
        question: 'What payment methods do you support?',
        answer: 'We accept all major credit cards, debit cards, PayPal, and UPI for seamless instant subscription.'
      },
      {
        id: 'faq_price_3',
        icon: 'ShieldCheck' as const,
        question: 'Is there a free trial for Pro features?',
        answer: 'We offer free daily credits to try out most tools. Upgrading unlocks unlimited usage, faster processing, and premium AI models.'
      }
    ],
    affiliateFaqs: [
      {
        id: 'faq_aff_1',
        icon: 'DollarSign' as const,
        question: 'How much commission can I earn?',
        answer: 'You earn a competitive 20% recurring commission for every paying customer who signs up through your unique referral link.'
      },
      {
        id: 'faq_aff_2',
        icon: 'Calendar' as const,
        question: 'When and how are affiliate payouts made?',
        answer: 'Payouts are processed automatically every month for earnings exceeding the $50 threshold via PayPal or bank transfer.'
      },
      {
        id: 'faq_aff_3',
        icon: 'Clock' as const,
        question: 'How long do referral cookies last?',
        answer: 'Referral cookies are tracked for 30 days. If a user signs up within 30 days of clicking your link, you receive the commission.'
      }
    ],
    requestToolFaqs: [
      {
        id: 'faq_req_1',
        icon: 'Send' as const,
        question: 'How do I request a new tool?',
        answer: 'It\'s simple! Just fill out the form with your name, email, the name of the tool you\'d like, and a brief description of what it should do. You can even use our AI to help generate the description. Once you\'re done, click "Submit Request".'
      },
      {
        id: 'faq_req_2',
        icon: 'Workflow' as const,
        question: 'What happens after I submit a request?',
        answer: 'Our team reviews every request to assess its feasibility, usefulness, and potential impact. If your idea is selected, it will be added to our development pipeline. We prioritize tools that are in high demand and align with our platform\'s goals.'
      },
      {
        id: 'faq_req_3',
        icon: 'Clock' as const,
        question: 'How long does it take for a requested tool to be developed?',
        answer: 'The development time varies based on the tool\'s complexity. A simple tool might take a few weeks, while a more complex one could take several months. We focus on quality and can\'t always provide a fixed timeline.'
      },
      {
        id: 'faq_req_4',
        icon: 'CircleDollarSign' as const,
        question: 'Is there a fee for requesting or using a new tool?',
        answer: 'Requesting a tool is completely free! We value our community\'s input. Once a tool is developed, it will be available on our platform under either a Free or Pro plan, depending on its features.'
      },
      {
        id: 'faq_req_5',
        icon: 'Mail' as const,
        question: 'Will I be notified about the status of my request?',
        answer: 'Yes! If your tool request is chosen for development, we will notify you via the email you provided. You\'ll also receive an update when the tool goes live on our platform.'
      },
      {
        id: 'faq_req_6',
        icon: 'Lightbulb' as const,
        question: 'What kind of tools can I request?',
        answer: 'You can request any kind of online utility that you believe would be a valuable addition. Whether it\'s for text manipulation, image editing, development, or an AI-powered feature, we\'re open to all innovative ideas.'
      },
      {
        id: 'faq_req_7',
        icon: 'Sparkles' as const,
        question: 'Do I get any credit if my tool idea is selected?',
        answer: 'We love to recognize our community contributors! With your permission, we often feature a "Suggested by" credit on the tool\'s page. We may also offer you a special discount on our Pro plan as a thank you.'
      },
      {
        id: 'faq_req_8',
        icon: 'PlusCircle' as const,
        question: 'Can I submit more than one tool request?',
        answer: 'Absolutely! Feel free to submit as many ideas as you have. Please use a separate form for each request so we can track each idea effectively.'
      },
      {
        id: 'faq_req_9',
        icon: 'MessageSquare' as const,
        question: 'How is this different from creating a support ticket?',
        answer: 'Requesting a tool is for new ideas and features that don\'t exist yet. A support ticket is for reporting issues with existing tools or for help with your account.'
      },
      {
        id: 'faq_req_10',
        icon: 'Users' as const,
        question: 'What if someone else has already requested the same tool?',
        answer: 'That often happens, and it helps us know that the tool is in high demand! We track all requests. If the tool is built, we do our best to notify everyone who initially suggested it.'
      }
    ],
};


const defaultSettings = AppSettingsSchema.parse({ 
  general: {
    siteTitle: 'ToolifyAI',
    slogan: 'Your All-in-One Smart Toolkit',
    siteDescription: 'Over 100 smart utility tools and AI-powered solutions.',
    metaKeywords: 'ai tools, utility, productivity, developer tools',
    copyrightText: '© {year} ToolifyAI. All rights reserved.',
    contactEmail: '',
  },
  page: { pages: [
    {
      id: 'about-us',
      slug: 'about-us',
      title: 'About Us',
      icon: 'Users',
      content: ``,
    },
    {
      id: 'contact-us',
      slug: 'contact-us',
      title: 'Contact Us',
      icon: 'Mail',
      content: '<p>Contact form coming soon. For now, please reach out to us at contact@toolifyai.com.</p>',
    },
    {
      id: 'privacy-policy',
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      icon: 'Shield',
      content: ``,
    },
    {
      id: 'terms-conditions',
      slug: 'terms-conditions',
      title: 'Terms & Conditions',
      icon: 'Gavel',
      content: ``,
    },
    {
      id: 'dmca',
      slug: 'dmca',
      title: 'DMCA',
      icon: 'Gavel',
      content: ``,
    },
  ] },
  plan: { plans: [
      {
        id: 'free',
        name: 'Free',
        description: 'For individuals and hobbyists starting out.',
        price: 0,
        priceSuffix: '/ month',
        features: [
          { id: 'f1', text: 'Access to basic tools' },
          { id: 'f2', text: '5 AI generations per day' },
          { id: 'f3', text: 'Standard Email Support' },
          { id: 'f4', text: 'Ad-supported experience' },
        ],
        isPopular: false,
        status: 'active' as const,
      },
      {
        id: 'pro',
        name: 'Pro',
        description: 'For professionals and power users who need more.',
        price: 19,
        priceSuffix: '/ month',
        features: [
          { id: 'p1', text: 'Access to all tools' },
          { id: 'p2', text: 'Unlimited AI generations' },
          { id: 'p3', text: 'Priority email support' },
          { id: 'p4', text: 'Advanced analytics' },
        ],
        isPopular: true,
        status: 'active' as const,
      },
      {
        id: 'team',
        name: 'Team',
        description: 'For collaborative teams and businesses.',
        price: 49,
        priceSuffix: '/ month',
        features: [
          { id: 't1', text: 'All Pro features' },
          { id: 't2', text: 'Team management' },
          { id: 't3', text: 'Shared workspaces' },
          { id: 't4', text: 'Dedicated support' },
        ],
        isPopular: false,
        status: 'active' as const,
      },
  ] },
  footer: {
    showLogo: true,
    description: "ToolifyAI is your go-to hub for powerful, easy-to-use online utilities that simplify everyday tasks. Whether you need converters, analyzers, or creative tools, ToolifyAI connects you to everything in one place.",
    topToolsTitle: 'Top Tools',
    quickLinksTitle: 'Quick Links',
    hostingLinksTitle: 'Best Hostings',
    moreToolsTitle: 'More Tools',
    topTools: [
        { id: 'tt1', name: 'Case Converter', href: '/tools/case-converter' },
        { id: 'tt2', name: 'Word Counter', href: '/tools/word-counter' },
        { id: 'tt3', name: 'Lorem Ipsum Generator', href: '/tools/lorem-ipsum-generator' },
        { id: 'tt4', name: 'Password Generator', href: '/tools/password-generator' },
        { id: 'tt5', name: 'JSON Formatter', href: '/tools/json-formatter' },
    ],
    quickLinks: [
        { id: 'ql1', name: 'About Us', href: '/about-us' },
        { id: 'ql2', name: 'Contact Us', href: '/contact-us' },
        { id: 'ql3', name: 'Privacy Policy', href: '/privacy-policy' },
        { id: 'ql4', name: 'Terms & Conditions', href: '/terms-conditions' },
        { id: 'ql5', name: 'DMCA', href: '/dmca' },
    ],
    moreTools: [
        { id: 'mt1', name: 'BMI Calculator', href: '/tools/bmi-calculator' },
        { id: 'mt2', name: 'Text to Speech', href: '/tools/text-to-speech' },
        { id: 'mt3', name: 'PDF Merger', href: '/tools/pdf-merger' },
    ],
    hostingLinks: [
        { id: 'hl1', name: 'Hostinger', href: '#' },
        { id: 'hl2', name: 'Hostarmada', href: '#' },
        { id: 'hl3', name: 'YouStable', href: '#' },
        { id: 'hl4', name: 'Sitecountry', href: '#' },
        { id: 'hl5', name: 'Hostwinds', href: '#' },
    ],
  },
  homepage: {
    steps: [
      {
        id: 'step1',
        icon: 'Wrench' as const,
        title: 'Select a Tool',
        description: 'Pick from 160+ utilities for AI, images, PDF, and developer tools.',
      },
      {
        id: 'step2',
        icon: 'Layers' as const,
        title: 'Input Your Data',
        description: 'Upload a file, paste text, or enter your prompt or requirements.',
      },
      {
        id: 'step3',
        icon: 'Zap' as const,
        title: 'Process Instantly',
        description: 'High-speed cloud engines process your task in milliseconds.',
      },
      {
        id: 'step4',
        icon: 'CheckCircle2' as const,
        title: 'Download & Share',
        description: 'Get your output instantly — zero watermarks, zero waiting.',
      },
    ],
    features: [
      {
        id: 'feat1',
        icon: 'Gem' as const,
        title: 'High-Quality Output',
        description: 'Crisp, clear, accurate results every time without compromising quality.',
      },
      {
        id: 'feat2',
        icon: 'MousePointerClick' as const,
        title: 'User-Friendly Design',
        description: 'Intuitive interface designed for everyone — no technical skill needed.',
      },
      {
        id: 'feat3',
        icon: 'Bot' as const,
        title: 'AI-Powered Tools',
        description: 'Harness the power of AI to automate tasks and unlock creative possibilities.',
      },
      {
        id: 'feat4',
        icon: 'ShieldCheck' as const,
        title: 'Secure & Reliable',
        description: 'Your data stays safe with enterprise-grade security and reliable infrastructure.',
      },
      {
        id: 'feat5',
        icon: 'LifeBuoy' as const,
        title: '24/7 Availability',
        description: 'Access all tools anytime, anywhere from any device around the clock.',
      },
      {
        id: 'feat6',
        icon: 'Wand2' as const,
        title: 'Wide Tool Range',
        description: 'From content creation to developer utilities — everything in one platform.',
      },
      {
        id: 'feat7',
        icon: 'Zap' as const,
        title: 'Lightning Fast',
        description: 'Optimized serverless architecture ensures sub-second processing speeds.',
      },
      {
        id: 'feat8',
        icon: 'Sparkles' as const,
        title: 'Free Access',
        description: 'Enjoy essential utilities completely free with optional Pro upgrades.',
      },
    ],
  },
  referral: {
    isReferralEnabled: true,
    commissionRate: 20,
    cookieDuration: 30,
    payoutThreshold: 50,
    isMultiLevel: false,
    referralProgramDescription: 'Earn a commission for every new paying customer you refer. Payments are made monthly via PayPal.',
  },
  faqs: defaultFaqSettings,
  sidebar: {
    toolSidebar: {
        showPopularTools: true,
        showRecentPosts: true,
    },
    blogSidebar: {
        showPopularTools: true,
        showRecentPosts: true,
    }
  },
  placeholderImages: placeholderImages,
});

/**
 * Checks if a value is an object and not null.
 */
function isObject(item: any): item is Record<string, any> {
  return item && typeof item === 'object' && !Array.isArray(item);
}

/**
 * Deeply merges two objects. The `source` object's properties overwrite the `target` object's properties.
 * This is especially useful for merging nested configuration objects.
 *
 * @param target - The target object to merge into.
 * @param source - The source object with new properties.
 * @returns The merged object.
 */
function deepMerge<T extends object, U extends object>(target: T, source: U): T & U {
  let output = { ...target } as any;

  if (isObject(target) && isObject(source)) {
    const src = source as any;
    const tgt = target as any;
    Object.keys(src).forEach(key => {
      if (isObject(src[key])) {
        if (!(key in tgt))
          Object.assign(output, { [key]: src[key] });
        else
          output[key] = deepMerge(tgt[key] as any, src[key]);
      } else {
        Object.assign(output, { [key]: src[key] });
      }
    });
  }

  return output;
}

/**
 * Retrieves the application settings from Firestore.
 * If no settings exist, it returns the default values defined in the schema.
 * This function is cached to prevent excessive database reads.
 * @returns {Promise<AppSettings>} The application settings.
 */
export const getSettings = cache(async (): Promise<AppSettings> => {
    try {
        const dbData = await getSettingsData();
        
        // Deep merge defaults with database data to ensure all properties are present
        const mergedSettings = deepMerge(defaultSettings, dbData);

        // Convert date strings to Date objects safely if they exist
        if (mergedSettings?.general?.security?.maintenanceModeUntil) {
            const dateVal = new Date(mergedSettings.general.security.maintenanceModeUntil);
            if (!isNaN(dateVal.getTime())) {
                mergedSettings.general.security.maintenanceModeUntil = dateVal.toISOString();
            } else {
                delete mergedSettings.general.security.maintenanceModeUntil;
            }
        }

        const parsedData = AppSettingsSchema.safeParse(mergedSettings);

        if (parsedData.success) {
            return parsedData.data;
        } else {
            console.warn("Firestore settings data is invalid after merge, returning defaults.", parsedData.error.flatten());
            return defaultSettings;
        }
    } catch (error: any) {
        console.error("Error getting settings:", error.message);
        // On any error, return the hardcoded default settings to prevent the app from crashing.
        return defaultSettings;
    }
}, ['settings'], { revalidate: 10, tags: ['settings'] });


/**
 * Updates the application settings in Firestore.
 * It performs a deep merge to only update the provided fields.
 * @param {Partial<AppSettings>} newSettings - The new settings values to save.
 * @returns {Promise<{ success: boolean; message: string }>} Result of the operation.
 */
export async function updateSettings(newSettings: Partial<AppSettings>): Promise<{ success: boolean; message: string }> {
  const adminDb = getAdminDb();
  if (!adminDb) {
      return { success: false, message: 'Database not initialized.' };
  }
  try {
    const docRef = adminDb.collection(SETTINGS_COLLECTION).doc(MAIN_SETTINGS_DOC_ID);
    
    // Using set with merge: true will perform a deep merge in Firestore.
    await docRef.set(newSettings, { merge: true });

    // Instantly purge Next.js settings cache & revalidate all pages so FAQs, Plans, and settings sync immediately
    try {
      revalidatePath('/', 'layout');
      revalidatePath('/contact-us');
      revalidatePath('/pricing');
      revalidatePath('/manage-subscription');
      revalidatePath('/affiliate-program');
      revalidatePath('/request-a-tool');
      revalidatePath('/admin/settings/faqs');
      revalidatePath('/admin/settings/plan');
      revalidatePath('/admin/dashboard');
      revalidatePath('/admin/analytics');
    } catch (rErr) {
      console.warn('Revalidation warning:', rErr);
    }

    // Sync updated Google API key to process.env and .env.local file
    const newApiKey = (newSettings as any).apiKeys?.googleApiKey || (newSettings as any).general?.apiKeys?.googleApiKey;
    if (newApiKey && typeof newApiKey === 'string' && newApiKey.trim()) {
        const keyVal = newApiKey.trim();
        process.env.GEMINI_API_KEY = keyVal;
        process.env.GOOGLE_GENAI_API_KEY = keyVal;
        
        try {
            const fs = await import('fs');
            const path = await import('path');
            const envPath = path.join(process.cwd(), '.env.local');
            if (fs.existsSync(envPath)) {
                let content = fs.readFileSync(envPath, 'utf8');
                if (content.includes('GEMINI_API_KEY=')) {
                    content = content.replace(/GEMINI_API_KEY=.*/g, `GEMINI_API_KEY=${keyVal}`);
                } else {
                    content += `\nGEMINI_API_KEY=${keyVal}\n`;
                }
                fs.writeFileSync(envPath, content, 'utf8');
            }
        } catch (envErr) {
            console.warn('Could not rewrite .env.local file:', envErr);
        }
    }
    
    return { success: true, message: "Settings updated & API keys synced successfully!" };
  } catch (error: any) {
    console.error("Error updating settings:", error);
    if (error instanceof z.ZodError) {
      return { success: false, message: `Validation error: ${error.errors.map(e => e.message).join(', ')}` };
    }
    return { success: false, message: error.message || 'An unknown error occurred while updating settings.' };
  }
}

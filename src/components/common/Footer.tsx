'use client';

import { useState, useEffect } from 'react';
import { Facebook, Instagram, Twitter, Youtube, ArrowUp, Sparkles, Heart, ShieldCheck, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { Logo } from './Logo';
import { getSettings } from '@/ai/flows/settings-management';
import type { FooterSettings, SocialLinks, AdvertisementSettings } from '@/ai/flows/settings-management.types';
import { AdPlaceholder } from './AdPlaceholder';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const defaultTopTools = [
  { name: 'Case Converter', href: '/tools/case-converter' },
  { name: 'Word Counter', href: '/tools/word-counter' },
  { name: 'Lorem Ipsum Generator', href: '/tools/lorem-ipsum-generator' },
  { name: 'Password Generator', href: '/tools/password-generator' },
  { name: 'JSON Formatter', href: '/tools/json-formatter' },
];

const defaultQuickLinks = [
  { name: 'About Us', href: '/about-us' },
  { name: 'Contact Us', href: '/contact-us' },
  { name: 'Request a Tool', href: '/request-a-tool' },
  { name: 'Pricing Plans', href: '/pricing' },
  { name: 'Blog & Articles', href: '/blog' },
];

const defaultMoreTools = [
  { name: 'BMI Calculator', href: '/tools/bmi-calculator' },
  { name: 'Text to Speech', href: '/tools/text-to-speech' },
  { name: 'PDF Merger', href: '/tools/pdf-merger' },
  { name: 'Barcode Generator', href: '/tools/barcode-generator' },
  { name: 'Date Calculator', href: '/tools/date-calculator' },
];

const defaultHostingLinks = [
  { name: 'Hostinger Cloud', href: 'https://www.hostinger.com' },
  { name: 'Bluehost Pro', href: 'https://www.bluehost.com' },
  { name: 'DigitalOcean', href: 'https://www.digitalocean.com' },
];

const FooterLinkColumn = ({ title, links }: { title: string; links: { name: string; href: string }[] }) => (
  <div className="space-y-4">
    <h3 className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
      <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
      {title}
    </h3>
    <ul className="space-y-2.5">
      {links.map((link) => {
        const isExternal = link.href.startsWith('http');
        return (
          <li key={link.name + link.href}>
            {isExternal ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-all duration-200 hover:translate-x-1"
              >
                <span>{link.name}</span>
                <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            ) : (
              <Link
                href={link.href}
                className="inline-block text-sm text-muted-foreground hover:text-primary transition-all duration-200 hover:translate-x-1"
              >
                {link.name}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  </div>
);

export default function Footer() {
  const [footerSettings, setFooterSettings] = useState<FooterSettings | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLinks | null>(null);
  const [copyrightText, setCopyrightText] = useState('');
  const [adSettings, setAdSettings] = useState<AdvertisementSettings | null>(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const appSettings = await getSettings();
        setFooterSettings(appSettings.footer ?? null);
        setSocialLinks(appSettings.general?.socialLinks ?? null);
        setAdSettings(appSettings.advertisement ?? null);
        const rawCopyright = appSettings.general?.copyrightText || `© {year} ToolifyAI. All rights reserved.`;
        setCopyrightText(rawCopyright.replace('{year}', new Date().getFullYear().toString()));
      } catch (error) {
        console.error("Failed to fetch footer settings:", error);
      }
    }
    fetchSettings();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialIcons = [
    { name: 'Facebook', href: socialLinks?.facebook || 'https://facebook.com', icon: Facebook, color: 'hover:text-blue-500' },
    { name: 'Twitter', href: socialLinks?.twitter || 'https://twitter.com', icon: Twitter, color: 'hover:text-sky-400' },
    { name: 'Instagram', href: socialLinks?.instagram || 'https://instagram.com', icon: Instagram, color: 'hover:text-pink-500' },
    { name: 'YouTube', href: socialLinks?.youtube || 'https://youtube.com', icon: Youtube, color: 'hover:text-red-500' },
  ];

  const topTools = (footerSettings?.topTools && footerSettings.topTools.length > 0) ? footerSettings.topTools : defaultTopTools;
  const quickLinks = (footerSettings?.quickLinks && footerSettings.quickLinks.length > 0) ? footerSettings.quickLinks : defaultQuickLinks;
  const moreTools = (footerSettings?.moreTools && footerSettings.moreTools.length > 0) ? footerSettings.moreTools : defaultMoreTools;
  const hostingLinks = (footerSettings?.hostingLinks && footerSettings.hostingLinks.length > 0) ? footerSettings.hostingLinks : defaultHostingLinks;

  return (
    <footer className="relative bg-card text-card-foreground border-t mt-12 overflow-hidden">
      {/* Decorative top accent glow */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      
      <div className="container mx-auto px-4 pt-12 pb-8">
        {/* Optional Ad Banner */}
        <AdPlaceholder adSlotId="footer-banner" adSettings={adSettings} className="mb-10" />

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-border/60">
          
          {/* Brand & Mission Column */}
          <div className="lg:col-span-4 space-y-5">
            {footerSettings?.showLogo !== false && (
              <Link href="/" className="flex items-center gap-2.5 group">
                <Logo />
                <span className="font-black text-2xl tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                  ToolifyAI
                </span>
              </Link>
            )}

            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              {footerSettings?.description ||
                "ToolifyAI is your all-in-one smart toolkit featuring 160+ online utilities and AI generators designed to boost your productivity."}
            </p>

            {/* System Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              All Systems Operational &amp; 99.9% Uptime
            </div>

            {/* Social Media Links */}
            <div className="pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Follow Us</p>
              <div className="flex items-center gap-2">
                {socialIcons.length > 0 ? (
                  socialIcons.map((social) => (
                    <a
                      key={social.name}
                      href={social.href!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex h-9 w-9 items-center justify-center rounded-xl bg-muted/80 text-muted-foreground transition-all duration-200 hover:scale-110 hover:bg-accent ${social.color}`}
                    >
                      <social.icon className="h-4 w-4" />
                      <span className="sr-only">{social.name}</span>
                    </a>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground italic">Connect with us on social media</p>
                )}
              </div>
            </div>
          </div>

          {/* Links Columns Grid */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8">
            <FooterLinkColumn
              title={footerSettings?.topToolsTitle || "Top Tools"}
              links={topTools}
            />
            <FooterLinkColumn
              title={footerSettings?.quickLinksTitle || "Quick Links"}
              links={quickLinks}
            />
            <FooterLinkColumn
              title={footerSettings?.moreToolsTitle || "More Tools"}
              links={moreTools}
            />
            <FooterLinkColumn
              title={footerSettings?.hostingLinksTitle || "Best Hostings"}
              links={hostingLinks}
            />
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p className="text-center sm:text-left font-medium">
            {copyrightText || `© ${new Date().getFullYear()} ToolifyAI. All rights reserved.`}
          </p>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              Made with <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500 animate-pulse inline" /> for Creators &amp; Developers
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={scrollToTop}
              className="h-8 w-8 rounded-full border shadow-sm hover:bg-primary hover:text-primary-foreground transition-all"
              title="Back to top"
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { ApprovedShell } from "@/components/approved/ApprovedShell";
import { BRAND_CHARCOAL } from "@/lib/p5/brand";
import {withBrandPageMetadata} from '@/lib/brand-page-metadata';
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Navigation, SiteActionBar } from '@/components/Navigation'
import { SkipLink } from '@/components/family/SkipLink'
import { ConditionalFooter } from '@/components/ConditionalFooter'
import { DeferredToaster } from '@/components/ui/deferred-toaster'
import { Providers } from '@/components/Providers'
import { ScrollToTop } from '@/components/ScrollToTop'
import { SITE_TAGLINE } from '@/shared/siteContent'
import { GoogleAnalytics } from '@/components/GoogleAnalytics'
import {MarketingAttribution} from '@/components/MarketingAttribution'
import {Suspense} from 'react'
import { MetaPixel } from '@/components/MetaPixel'
import { MicrosoftClarity } from '@/components/MicrosoftClarity'
import { clarityFieldMaskScript } from '@/lib/clarityMask'
import { thirdPartyGateScript } from '@/lib/thirdPartyGate'
import Script from 'next/script'
import { ConversionTracking } from '@/components/ConversionTracking'
import { AssistantWidget } from '@/components/assistant/AssistantWidget'
import './globals.css'
import './photo-view.css'
// The shared P5 family editorial layer. Imported after globals so it can build
// on the site's tokens; identical file in all four brand repositories.
import './family.css'
import './approved-family.css'
import './approved-system.css'
import './approved-interiors.css'
import './audit-accessibility.css'
import './design-refresh.css'
import './family-redesign.css'
// Shared P5 Home Co family tokens and chrome (header, menu, bar, footer, hero),
// synced byte-identical across the family; brand values come from lib/familyBrand.ts.
import '@/styles/family-tokens.css'
import '@/styles/family-chrome.css'
import './family-adoption.css'
import './mobile-polish.css'
// Interior page refinement (19 November 2026): landing, article and guide layouts.
import './interior-refinement.css'
import "./project-cover.css";
import "@/components/studio/project-studio.css";
import "@/components/studio/unified.css";
import "./mobile-reading.css";

// P5 family typefaces, self-hosted from the same two OFL variable files P5 Home Co serves.
const manrope = localFont({
  src: '../public/fonts/manrope-variable.woff2',
  weight: '200 800',
  variable: '--font-manrope',
  display: 'swap',
})

// Cormorant Garamond carries every serif moment - headings, the italic accent
// word, display numerals, pull quotes - as it does on P5. Wordmark and seal
// artwork keep their original face; marks and live type share a register.
const cormorant = localFont({
  src: '../public/fonts/cormorant-garamond-variable.woff2',
  weight: '300 700',
  variable: '--font-cormorant',
  display: 'swap',
})

export const metadata: Metadata = withBrandPageMetadata(({
  title: {
    default: 'Boise Remodeling Co | Treasure Valley Design-Build',
    template: '%s | Boise Remodeling Co',
  },
  description: `Design-build remodeling for Boise, Meridian, Eagle, Nampa & the Treasure Valley. Clear expectations and budget guidance. Schedule a free in-home consultation.`,
  manifest: '/site.webmanifest',
  // Feed discovery for readers, aggregators, and AI/answer-engine crawlers.
  alternates: {
    types: {
      'application/rss+xml': [
        { url: '/feed.xml', title: 'Boise Remodeling Co | Remodeling Guides and Insights' },
      ],
    },
  },
  authors: [{ name: 'Boise Remodeling Co' }],
  creator: 'Boise Remodeling Co',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://boiseremodeling.co'),
  // Favicon set built from the brand kit's small-size icon mark (the sage disc
  // with the script initial), which is drawn for favicon sizes where the seal
  // stops reading. Assets live in /public/brand/png/icon.
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Boise Remodeling Co',
    title: 'Boise Remodeling Co | Treasure Valley Design-Build',
    description: `${SITE_TAGLINE}. Kitchen, bathroom, whole-home, and addition remodeling across the Treasure Valley.`,
    images: [{ url: '/images/og-default.png', width: 1200, height: 630, alt: 'Boise Remodeling Co' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Boise Remodeling Co | Treasure Valley Design-Build',
    description: `${SITE_TAGLINE}. Design-build remodeling for Boise and the Treasure Valley.`,
    images: ['/images/og-default.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}), "__layout__")

export const viewport: Viewport = {
  themeColor: BRAND_CHARCOAL,
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  // Required for env(safe-area-inset-*) to resolve on notched devices, so
  // sticky bottom bars clear the iPhone home indicator.
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`dark ${manrope.variable} ${cormorant.variable}`} style={{ colorScheme: 'dark' }} suppressHydrationWarning>
      <head suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js')`,
          }}
        />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        <noscript>
          <style>{`.reveal-init{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <Providers>
          <ScrollToTop />
          <SkipLink />
          <ApprovedShell><div className="flex flex-col min-h-screen">
            <Navigation />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <ConditionalFooter />
            <SiteActionBar />
          </div></ApprovedShell>
          <DeferredToaster />
          <AssistantWidget />
        </Providers>
        <GoogleAnalytics />
        <Suspense fallback={null}><MarketingAttribution /></Suspense>
        {/* Opens on the first interaction or 5s after load; the Clarity network
            script waits behind it. The Meta Pixel loads fbevents.js at the
            window load event instead (owner decision 2026-11-01); gtag is exempt. */}
        <Script id="third-party-gate" strategy="beforeInteractive">
          {thirdPartyGateScript()}
        </Script>
        <MetaPixel />
        <Script id="clarity-field-mask" strategy="beforeInteractive">
          {clarityFieldMaskScript()}
        </Script>
        <MicrosoftClarity />
        <ConversionTracking />
      </body>
    </html>
  )
}

import Script from 'next/script';
import ClickTracking from './ClickTracking';

/**
 * Google Tag Manager container for the diner's analytics.
 *
 * Rendered by the homepage and /menu only, never from the root layout, for
 * two reasons:
 *
 *   - /cancel and /unsubscribe carry a private token in the address bar.
 *     A tag on those pages would send the full URL, token included, to
 *     Google with every page view.
 *   - /admin is staff-only and runs a strict nonce-based CSP. Tracking the
 *     owner's own clicks adds nothing but noise to the numbers.
 *
 * The domains this loads from are allowed by publicCsp() in lib/csp.mjs.
 * Add a tag in GTM that loads from somewhere else (a Facebook pixel, say)
 * and its host has to be added there as well, or the browser blocks it.
 */
export const GTM_ID = 'GTM-N6KDKQ47';

export default function GoogleTag() {
  return (
    <>
      {/* The 'gtm.js' event is what fires GTM's Page View / All Pages
          triggers; without it the container loads but no tag ever runs.
          It must be in the dataLayer before gtm.js itself loads. */}
      <Script id="google-tag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});`}
      </Script>
      <Script
        id="google-tag"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
      />
      {/* Button and social-link clicks, pushed to the same dataLayer. */}
      <ClickTracking />
    </>
  );
}

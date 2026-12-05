'use client';

import { useEffect } from 'react';
import {
  BUTTON_EVENT,
  SOCIAL_EVENT,
  buttonNameOf,
  locationOf,
  socialNetworkOf,
  track,
} from '@/lib/analytics';

/**
 * Reports button and social-link clicks to Google Tag Manager.
 *
 * One listener on the document rather than an onClick on every button, so
 * a button added later is counted without anyone remembering to wire it
 * up. What counts:
 *
 *   - any link to a social network          → social_click
 *   - anything else with the .btn class     → button_click
 *
 * Rendered by GoogleTag only, so it runs exactly where GTM does: the
 * homepage and /menu, never /cancel, /unsubscribe or /admin.
 *
 * The events only reach GA4 once a tag in GTM forwards them; see the
 * comment at the top of lib/analytics.ts for what that tag needs.
 */
export default function ClickTracking() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const el = target.closest('a[href], .btn');
      if (!el) return;

      // Disabled buttons still receive clicks in some browsers; nothing
      // happened, so nothing is reported.
      if (el instanceof HTMLButtonElement && el.disabled) return;

      const landmark = el.closest('header, footer, section[id]');
      const location = locationOf(
        landmark ? { tag: landmark.tagName, id: landmark.id } : null
      );

      const href = el instanceof HTMLAnchorElement ? el.href : null;
      const network = socialNetworkOf(href);

      if (network) {
        track(SOCIAL_EVENT, { social_network: network, button_location: location });
      } else if (el.classList.contains('btn')) {
        track(BUTTON_EVENT, {
          button_name: buttonNameOf(el.textContent, el.getAttribute('aria-label')),
          button_location: location,
        });
      }
    }

    // Capture phase, so a handler that stops propagation further down (a
    // form's own submit logic, the lightbox) can't hide the click from us.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}

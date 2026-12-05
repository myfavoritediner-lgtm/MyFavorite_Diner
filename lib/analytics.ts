/**
 * The naming rules behind the click events sent to Google Analytics.
 *
 * Kept free of the DOM so they can be tested on their own;
 * components/site/ClickTracking.tsx does the listening and calls these.
 *
 * Two events, and the parameters GA4 needs a custom dimension for each of
 * (Admin → Custom definitions, scope Event):
 *
 *   button_click   button_name, button_location
 *   social_click   social_network, button_location
 *
 * Nothing a visitor typed ever goes into one: the name comes from the
 * button's own label, which is written in the code or the admin panel.
 */

export const BUTTON_EVENT = 'button_click';
export const SOCIAL_EVENT = 'social_click';

/**
 * The outcomes, sent by the component where each one happens. Mark the
 * first three as Key events in GA4: they are what the site is for.
 *
 *   booking_started     first touch of the booking form, once per visit to the page
 *   booking_submitted   the server accepted a booking request
 *   newsletter_signup   the server accepted a mailing-list signup
 *   dish_photo_view     a photo opened full size; dish_name is the dish or caption
 */
export const BOOKING_STARTED = 'booking_started';
export const BOOKING_SUBMITTED = 'booking_submitted';
export const NEWSLETTER_SIGNUP = 'newsletter_signup';
export const PHOTO_VIEW = 'dish_photo_view';

/**
 * Hand an event to Google Tag Manager.
 *
 * Safe to call anywhere: on the server, or on a page without GTM, it only
 * adds to an array nobody reads. GTM forwards it to GA4 only where a tag
 * listens for that event name.
 */
export function track(event: string, params: Record<string, string> = {}): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...params });
}

/**
 * The name a photo view is reported under. Menu photos carry the dish
 * name; gallery photos may have no caption at all.
 */
export function photoNameOf(caption: string | null | undefined): string {
  return buttonNameOf(caption, null).replace('(no label)', '(gallery photo)');
}

/** Hostnames, and the network each one is reported as. */
const SOCIAL_HOSTS: [RegExp, string][] = [
  [/(^|\.)(facebook\.com|fb\.com|fb\.me|m\.me|messenger\.com)$/, 'facebook'],
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)tiktok\.com$/, 'tiktok'],
  [/(^|\.)(line\.me|lin\.ee)$/, 'line'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
];

/**
 * Which social network a link goes to, or null for any other link.
 * Relative links, mailto:, tel: and anything unparseable are null.
 */
export function socialNetworkOf(href: string | null | undefined): string | null {
  if (!href) return null;
  let host: string;
  try {
    const url = new URL(href);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    host = url.hostname.toLowerCase();
  } catch {
    return null;
  }
  for (const [pattern, network] of SOCIAL_HOSTS) {
    if (pattern.test(host)) return network;
  }
  return null;
}

/**
 * The name a button is reported under: its visible text, tidied, or its
 * aria-label when it has no text of its own (an icon button).
 *
 * Whitespace is collapsed so "Order\n   on Grab" and "Order on Grab" are
 * one row in the report, and the length is capped well inside GA4's 100
 * character limit on parameter values.
 */
export function buttonNameOf(
  text: string | null | undefined,
  ariaLabel?: string | null
): string {
  const tidy = (s: string | null | undefined) =>
    String(s ?? '').replace(/\s+/g, ' ').trim();
  const name = tidy(text) || tidy(ariaLabel) || '(no label)';
  return name.length > 60 ? `${name.slice(0, 59)}…` : name;
}

/**
 * Where on the page a click happened, from the landmarks around it: the
 * header and footer by name, otherwise the id of the nearest section
 * (hero is id="top", so it is reported as "hero"), otherwise "page".
 */
export function locationOf(landmark: { tag?: string; id?: string } | null): string {
  if (!landmark) return 'page';
  const tag = (landmark.tag ?? '').toLowerCase();
  if (tag === 'header' || tag === 'footer') return tag;
  const id = (landmark.id ?? '').trim();
  if (!id) return 'page';
  return id === 'top' ? 'hero' : id;
}

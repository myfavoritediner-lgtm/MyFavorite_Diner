import { describe, it, expect } from 'vitest';
import { socialNetworkOf, buttonNameOf, locationOf, photoNameOf, track } from '@/lib/analytics';

/** What a click is reported as in GA4: the names staff will read in reports. */

describe('socialNetworkOf', () => {
  it("recognises the diner's own accounts", () => {
    expect(socialNetworkOf('https://www.facebook.com/share/14k2USxexJm/')).toBe('facebook');
    expect(socialNetworkOf('https://www.instagram.com/myfav.diner')).toBe('instagram');
  });

  it('recognises the other networks and their short links', () => {
    expect(socialNetworkOf('https://m.facebook.com/x')).toBe('facebook');
    expect(socialNetworkOf('https://m.me/x')).toBe('facebook');
    expect(socialNetworkOf('https://www.tiktok.com/@x')).toBe('tiktok');
    expect(socialNetworkOf('https://line.me/R/ti/p/@x')).toBe('line');
    expect(socialNetworkOf('https://lin.ee/abc')).toBe('line');
    expect(socialNetworkOf('https://youtu.be/abc')).toBe('youtube');
  });

  it('does not count look-alike domains', () => {
    expect(socialNetworkOf('https://notfacebook.com/x')).toBeNull();
    expect(socialNetworkOf('https://facebook.com.evil.example/x')).toBeNull();
  });

  it('treats Grab, Maps and everything else as not social', () => {
    expect(socialNetworkOf('https://grab.onelink.me/2695613898?c=3-C8EBNKX2VXVTN6')).toBeNull();
    expect(socialNetworkOf('https://maps.app.goo.gl/k3wm3n4QXgfEiKjy5')).toBeNull();
    expect(socialNetworkOf('tel:0381234567')).toBeNull();
    expect(socialNetworkOf('#menu')).toBeNull();
    expect(socialNetworkOf('')).toBeNull();
    expect(socialNetworkOf(null)).toBeNull();
  });
});

describe('buttonNameOf', () => {
  it('uses the visible text, tidied', () => {
    expect(buttonNameOf('  Order\n      on Grab  ')).toBe('Order on Grab');
  });

  it('falls back to the aria-label for an icon-only button', () => {
    expect(buttonNameOf('   ', 'Back to top')).toBe('Back to top');
  });

  it('never sends an empty name', () => {
    expect(buttonNameOf('', null)).toBe('(no label)');
  });

  it('stays inside the GA4 parameter length limit', () => {
    expect(buttonNameOf('x'.repeat(500)).length).toBeLessThanOrEqual(60);
  });
});

describe('locationOf', () => {
  it('names the header and footer', () => {
    expect(locationOf({ tag: 'HEADER', id: '' })).toBe('header');
    expect(locationOf({ tag: 'FOOTER' })).toBe('footer');
  });

  it('reports the hero as "hero" rather than its id', () => {
    expect(locationOf({ tag: 'SECTION', id: 'top' })).toBe('hero');
  });

  it('uses the section id otherwise', () => {
    expect(locationOf({ tag: 'SECTION', id: 'visit' })).toBe('visit');
  });

  it('falls back to "page"', () => {
    expect(locationOf(null)).toBe('page');
    expect(locationOf({ tag: 'SECTION', id: '' })).toBe('page');
  });
});

describe('photoNameOf', () => {
  it('reports a menu photo under its dish name', () => {
    expect(photoNameOf('  MFD Classic   Bacon Cheeseburger ')).toBe('MFD Classic Bacon Cheeseburger');
  });

  it('names an uncaptioned gallery photo rather than sending nothing', () => {
    expect(photoNameOf('')).toBe('(gallery photo)');
    expect(photoNameOf(null)).toBe('(gallery photo)');
  });
});

describe('track', () => {
  it('does nothing on the server, where there is no window', () => {
    expect(() => track('booking_submitted')).not.toThrow();
  });

  it('pushes the event and its parameters onto the dataLayer', () => {
    const g = globalThis as unknown as { window?: { dataLayer?: unknown[] } };
    g.window = {};
    try {
      track('dish_photo_view', { dish_name: 'Pancakes' });
      track('booking_submitted');
      expect(g.window.dataLayer).toEqual([
        { event: 'dish_photo_view', dish_name: 'Pancakes' },
        { event: 'booking_submitted' },
      ]);
    } finally {
      delete g.window;
    }
  });
});

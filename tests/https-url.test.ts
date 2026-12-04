import { describe, it, expect } from 'vitest';
import { httpsUrl, SETTING_KEYS } from '@/lib/validation';

/**
 * The Grab link is typed into Admin → Settings and rendered as an href on
 * the homepage, so whatever gets past httpsUrl() is clickable by every
 * visitor.
 */
describe('httpsUrl', () => {
  it('accepts the links Grab hands out', () => {
    expect(httpsUrl('https://food.grab.com/th/en/restaurant/my-favorite-diner-delivery/3-C6XXXXXX')).toBe(
      'https://food.grab.com/th/en/restaurant/my-favorite-diner-delivery/3-C6XXXXXX'
    );
    expect(httpsUrl('https://r.grab.com/g/6-20261205_xyz')).toBe('https://r.grab.com/g/6-20261205_xyz');
  });

  it('trims the spaces a copy and paste brings along', () => {
    expect(httpsUrl('  https://food.grab.com/th/  ')).toBe('https://food.grab.com/th/');
  });

  it('treats empty as "no link" rather than an error', () => {
    expect(httpsUrl('')).toBeNull();
    expect(httpsUrl('   ')).toBeNull();
    expect(httpsUrl(undefined)).toBeNull();
    expect(httpsUrl(null)).toBeNull();
  });

  it('refuses anything that could run script', () => {
    expect(httpsUrl('javascript:alert(1)')).toBeNull();
    expect(httpsUrl('JavaScript:alert(1)')).toBeNull();
    expect(httpsUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
  });

  it('refuses plain http and half-typed addresses', () => {
    expect(httpsUrl('http://food.grab.com/th/')).toBeNull();
    expect(httpsUrl('food.grab.com/th/')).toBeNull();
    expect(httpsUrl('https://localhost/')).toBeNull();
    expect(httpsUrl('grab')).toBeNull();
  });
});

describe('grab_url setting', () => {
  it('is one the admin panel is allowed to save', () => {
    expect(SETTING_KEYS).toContain('grab_url');
  });
});

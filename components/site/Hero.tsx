import Image from 'next/image';
import type { Settings } from '@/lib/types';
import { httpsUrl } from '@/lib/validation';

/** The dashes-and-stars rule that sits under the headline. */
function Ornament() {
  return (
    <span className="orn" aria-hidden="true">
      <i />
      <svg viewBox="0 0 60 12">
        <path d="M8 6h44" />
        <path d="M6 3l-4 3 4 3M54 3l4 3-4 3" />
      </svg>
      <i />
    </span>
  );
}

/**
 * The Grab rider that sits on the "Order on Grab" button.
 *
 * The picture (public/grab-rider-body.webp) is the rider and scooter with the
 * wheels cut out; the wheels are drawn here underneath it, so they can
 * spin while it drives in. Both share the picture's own 633 × 562 grid,
 * which is what the wheel centres below are measured in.
 */
function GrabRider() {
  const wheel = (cx: number) => (
    <g className="grab-wheel" transform={`translate(${cx} 476)`}>
      <g className="grab-wheel-spin">
        <circle r="84" fill="#3D2E2C" />
        <circle r="52" fill="#fff" />
        <g stroke="#3D2E2C" strokeWidth="7" strokeLinecap="round">
          {[0, 72, 144, 216, 288].map((a) => (
            <line key={a} x2="0" y2="-46" transform={`rotate(${a})`} />
          ))}
        </g>
        <circle r="19" fill="#3D2E2C" />
        <circle r="6" fill="#fff" />
      </g>
    </g>
  );
  return (
    <span className="grab-rider" aria-hidden="true">
      <svg className="grab-wheels" viewBox="0 0 633 562">
        {wheel(112)}
        {wheel(548)}
      </svg>
      <Image src="/grab-rider-body.webp" alt="" width={320} height={284} priority />
    </span>
  );
}

export default function Hero({ settings }: { settings: Settings }) {
  /* The headline lives here, not in the database. It's the one piece of
     copy that has to sit exactly right against the artwork, so it isn't
     something to change casually from the admin panel. */
  const boldText = 'Classic American';

  const address =
    [settings.address_line1, settings.address_line2].filter(Boolean).join(', ') ||
    'Jomtien Complex, Pattaya, Thailand';

  const grabUrl = httpsUrl(settings.grab_url);

  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        {/* ---------------- words ---------------- */}
        <div className="hero-copy" id="heroIn">
          {/* Three parts, because the two layouts break the sentence in
              different places: desktop reads "CLASSIC AMERICAN" big with
              "Comfort Food" in script beneath, while the phone leads with a
              small red "CLASSIC AMERICAN" and stacks "COMFORT" over "Food". */}
          <h1>
            <span className="h-kick">{boldText}</span>
            <span className="h-line">
              <span className="h-a">Comfort</span>{' '}
              <span className="h-b">Food</span>
            </span>
          </h1>

          <Ornament />

          <p className="hero-tail">Made to feel like home.</p>

          {/* Mobile Image Placement */}
          <div className="hero-cut-wrapper mobile-only">
            <Image
              className="hero-cut"
              src="/hero-plate-v5.png"
              alt="A bacon cheeseburger with fries and a milkshake on a diner plate"
              width={1200}
              height={1200}
              quality={95}
              priority
              sizes="(max-width: 768px) 90vw, 620px"
            />
          </div>

          <p className="hero-sub">
            Burgers, steaks, pancakes and more classic favourites — right in
            the heart of <b>Jomtien, Pattaya.</b>
          </p>

          <div className="hero-cta">
            <a className="btn" href="#menu">
              Browse Menu
            </a>
            {/* Only when Admin → Settings has a usable Grab link. Clicks are
                counted by ClickTracking like every other .btn.
                The rider sits outside the link, on top of it: .btn clips its
                children (overflow:hidden, for the gloss), and the picture
                says nothing the label doesn't, so screen readers skip it. */}
            {grabUrl ? (
              <span className="grab-ride">
                <a className="btn grab" href={grabUrl} target="_blank" rel="noopener noreferrer">
                  Order on Grab
                </a>
                <GrabRider />
              </span>
            ) : null}
            <a className="btn ghost-dark" href="#visit">
              Find Us
            </a>
          </div>

          <p className="hero-where">
            <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            {address}
          </p>
        </div>

        {/* Desktop Image Placement */}
        <div className="hero-cut-wrapper desktop-only">
          <Image
            className="hero-cut"
            src="/hero-plate-v5.png"
            alt="A bacon cheeseburger with fries and a milkshake on a diner plate"
            width={1200}
            height={1200}
            quality={95}
            priority
            sizes="(max-width: 768px) 100vw, 620px"
          />
        </div>
      </div>
    </section>
  );
}

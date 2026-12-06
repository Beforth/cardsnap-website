import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { CONTACT, POLICY, UPDATED } from './content.js';

const PLAY = 'https://play.google.com/store/apps/details?id=com.cardsnap.bizman&hl=en_IN';

const TITLES = {
  '/': 'CardSnap: Business Card Scanner',
  '/privacy': 'Privacy policy · CardSnap',
  '/delete-account': 'Delete your account · CardSnap',
  '/support': 'Support · CardSnap',
};
const Words = ({ text, start = 0 }) =>
  text.split(' ').map((w, i) => (
    <Fragment key={i}><span className="w"><span style={{ '--i': start + i }}>{w}</span></span>{' '}</Fragment>
  ));

export const titleFor = (url) => TITLES[url.replace(/\/$/, '') || '/'] || 'CardSnap';

/* scroll chrome: progress bar, and a header that tucks away on the way down and returns on the way up */
function useChrome(path) {
  const [state, setState] = useState({ stuck: false, hide: false });
  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const on = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
      setState((s) => {
        const stuck = y > 40;
        let hide = s.hide;
        if (Math.abs(y - last) > 6) { hide = y > last && y > 160; last = y; }
        return stuck === s.stuck && hide === s.hide ? s : { stuck, hide };
      });
    };
    const req = () => { raf ||= requestAnimationFrame(on); };
    on();
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', req); window.removeEventListener('resize', req); };
  }, [path]);
  return state;
}

function Layout({ children }) {
  const path = useLocation().pathname;
  const home = path === '/';
  const { stuck, hide } = useChrome(path);
  return (
    <>
      <div className="progress" aria-hidden="true" />
      <header className={home ? `bar${stuck ? ' stuck' : ''}${hide ? ' hide' : ''}` : 'bar solid'}>
        <Link to="/" className="brand">
          <img src="/icon.png" alt="" width="34" height="34" />
          CardSnap
        </Link>
        <nav>
          <NavLink to="/privacy">Privacy</NavLink>
          <NavLink to="/delete-account">Delete account</NavLink>
          <NavLink to="/support">Support</NavLink>
        </nav>
      </header>
      {home ? children : <main className="page">{children}</main>}
      <footer>
        <span>CardSnap · Beforth · {CONTACT}</span>
        <nav>
          <Link to="/privacy">Privacy</Link>
          <Link to="/delete-account">Delete account</Link>
          <Link to="/support">Support</Link>
        </nav>
      </footer>
    </>
  );
}

/* ---------- the sample card and the scanner outline ---------- */

const W = 856, H = 540; // a business card is 85.6 x 54 mm
const LOOSE = [[-90, -60], [70, -90], [110, 80], [-60, 120]]; // where the outline starts, before it snaps
const CORNERS = [[0, 0], [W, 0], [W, H], [0, H]];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);

const SAMPLE = {
  name: 'Meera Kapoor',
  title: 'Head of Procurement',
  company: 'Northwind Textiles',
  phone: '+91 98765 43210',
  email: 'meera@northwind.example',
  website: 'northwind.example',
};
const FIELDS = [
  ['Name', 'name'], ['Title', 'title'], ['Company', 'company'],
  ['Phone', 'phone'], ['Email', 'email'], ['Website', 'website'],
];

function Card({ snap = 1, fill = 1, hot = -1, beam = false, style }) {
  const pts = CORNERS.map(([x, y], i) => [x + LOOSE[i][0] * (1 - snap), y + LOOSE[i][1] * (1 - snap)]);
  const lit = (k) => (FIELDS[hot] && FIELDS[hot][1] === k ? 'hl' : undefined);
  return (
    <div className="card-wrap" style={style}>
      <div className="card-face" aria-hidden="true">
        <div className="co"><i />{' '}<span className={lit('company')}>{SAMPLE.company}</span></div>
        <div>
          <div className="nm"><span className={lit('name')}>{SAMPLE.name}</span></div>
          <div className="tt"><span className={lit('title')}>{SAMPLE.title}</span></div>
        </div>
        <div className="ct">
          <span className={lit('phone')}>{SAMPLE.phone}</span><br />
          <span className={lit('email')}>{SAMPLE.email}</span><br />
          <span className={lit('website')}>{SAMPLE.website}</span>
        </div>
        {beam && <i className="beam" />}
      </div>
      <svg className="outline" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" style={{ opacity: clamp(snap * 4) }}>
        <polygon points={pts.map((p) => p.join(',')).join(' ')} style={{ fillOpacity: fill }} />
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="11" />)}
      </svg>
    </div>
  );
}

function useReduced() {
  const [r, setR] = useState(false);
  useEffect(() => { setR(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  return r;
}

/* the hero card: the outline lands once, then the card is read on a loop, field by field */
function HeroCard() {
  const reduced = useReduced();
  const [snap, setSnap] = useState(1);
  const [hot, setHot] = useState(-1);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf, t0, iv, n = 0;
    setSnap(0);
    const go = (t) => {
      t0 ??= t;
      const k = clamp((t - t0 - 500) / 1500);
      setSnap(ease(k));
      if (k < 1) raf = requestAnimationFrame(go);
      else iv = setInterval(() => { n = (n + 1) % (FIELDS.length + 2); setHot(n < FIELDS.length ? n : -1); }, 650);
    };
    raf = requestAnimationFrame(go);
    return () => { cancelAnimationFrame(raf); clearInterval(iv); };
  }, [reduced]);
  return (
    <div className="hero-card">
      <Card snap={snap} hot={hot} beam={!reduced} style={{ transform: 'rotate(-5deg)' }} />
      <p className="tag">Sample card. The blue outline is what the app draws when it finds a card.</p>
    </div>
  );
}

/* ---------- the signature: scroll to watch a card get read ---------- */

function Scan() {
  const box = useRef(null);
  const [p, setP] = useState(1); // 1 = finished, so the page reads fine without scripting
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // the scroll position is the target; the scene eases toward it, so wheel notches glide instead of jump
    let target = 1, cur = null, raf = 0;
    const tick = () => {
      raf = 0;
      cur = cur === null ? target : cur + (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.0004) cur = target;
      setP(cur);
      if (cur !== target) raf = requestAnimationFrame(tick);
    };
    const on = () => {
      const r = box.current.getBoundingClientRect();
      target = clamp(-r.top / (r.height - window.innerHeight));
      raf ||= requestAnimationFrame(tick);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);

  const snap = ease(clamp((p - 0.04) / 0.22));
  const cut = ease(clamp((p - 0.34) / 0.3));
  const read = clamp((p - 0.66) / 0.3);
  const per = 0.85 / FIELDS.length;
  const done = FIELDS.map((_, i) => clamp((read - i * per) / (per * 1.5)));
  const hot = read > 0 && read < 1 ? done.findIndex((d) => d > 0 && d < 1) : -1;

  const status =
    p < 0.04 ? 'Point at a card'
    : snap < 0.97 ? 'Looking for the edges'
    : cut < 0.05 ? 'Card found'
    : cut < 0.97 ? 'Cutting it out and straightening'
    : read < 1 ? 'Reading the text'
    : 'Review, fix, save';

  return (
    <section className="scan" id="how" ref={box} aria-labelledby="how-h">
      <div className="stage">
        <div className="cam" aria-hidden="true" style={{ '--gy': `${-p * 220}px` }}>
          <span className="shot">{cut < 0.5 ? 'LIVE' : 'CUT OUT'}</span>
          <Card
            snap={snap}
            fill={1 - cut}
            hot={hot}
            style={{ width: `min(${70 + 20 * cut}%, 520px)`, transform: `rotate(${-9 * (1 - cut)}deg) translateY(${-14 * (1 - cut)}px)` }}
          />
          <div className="status"><b key={status}>{status}</b></div>
        </div>
        <div className="steps">
          <h2 id="how-h">Outline. Cut out. Read.</h2>
          <p className="sr">
            CardSnap finds the card in the camera view, cuts it out and straightens it, then reads the
            text into a contact: name, title, company, phone, email and website. You check the
            details and save.
          </p>
          <div className="rail" aria-hidden="true">
            <i style={{ transform: `scaleX(${clamp(p / 0.96)})` }} />
            {['Outline', 'Cut out', 'Read'].map((t, i) => (
              <span key={t} className={(p < 0.34 ? 0 : p < 0.66 ? 1 : 2) === i ? 'on' : undefined}>{t}</span>
            ))}
          </div>
          <dl className="contact">
            {FIELDS.map(([label, key], i) => {
              const v = SAMPLE[key];
              const n = Math.round(v.length * done[i]);
              return (
                <div key={key}>
                  <dt>{label}</dt>
                  <dd className={hot === i ? 'caret' : undefined}>{v.slice(0, n) || ' '}</dd>
                </div>
              );
            })}
          </dl>
          <div className="save" style={{ opacity: read >= 1 ? 1 : 0.25 }}>
            <u>Save</u> <span>Nothing leaves the phone.</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- home ---------- */

/* sections ease in once, as they arrive; anything already on screen is left alone */
function useReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } }),
      { threshold: 0.2 },
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) { el.classList.add('pre'); io.observe(el); }
    });
    return () => io.disconnect();
  }, []);
}

function Home() {
  useReveal();
  return (
    <>
      <section className="hero">
        <div className="hint" aria-hidden="true"><i />Scroll</div>
        <div>
          <h1><Words text="Hand it a card. Get back a" /><span className="corners"><Words text="contact." start={6} /></span></h1>
          <p className="lede">
            CardSnap finds the card in your camera, cuts it out, reads both sides and fills in the
            details. You check them, then you save.
          </p>
          <div className="actions">
            <a className="btn" href="#how">See it read a card</a>
            <a className="btn ghost" href={PLAY} target="_blank" rel="noopener noreferrer">Get it on Google Play</a>
          </div>
        </div>
        <HeroCard />
      </section>

      <Scan />

      <section className="sec">
        <h2 data-reveal>Your cards stay in your hand.</h2>
        <div className="keep">
          <section data-reveal style={{ '--i': 0 }}>
            <h3>On your phone</h3>
            <p>The photo of every card.</p>
            <p>Your whole contact book.</p>
            <p>The reading of the text, done by the phone itself.</p>
          </section>
          <section data-reveal style={{ '--i': 1 }}>
            <h3>Only if you say yes</h3>
            <p>A backup of the card text, so a new phone gets your cards back.</p>
            <p>Never the photos. Delete it any time and it is gone within 30 days.</p>
          </section>
          <section data-reveal style={{ '--i': 2 }}>
            <h3>Never</h3>
            <p>Ads. Tracking. Selling or sharing what you scan.</p>
            <p><Link to="/privacy">Read the full privacy policy</Link></p>
          </section>
        </div>
        <p className="muted" style={{ marginTop: 24, maxWidth: '52em' }}>
          One more thing, in the open: after you save a card the app sends a small note of which
          fields you had to fix (never the card text), so we can make reading better. You can turn it
          off in Settings.
        </p>
      </section>

      <div className="more"><section className="sec">
        <h2 data-reveal>The rest of it.</h2>
        <dl>
          <div data-reveal style={{ '--i': 0 }}><dt>Both sides, one screen</dt><dd>Scan the front, then the back without leaving the camera. Or tap Done, front only.</dd></div>
          <div data-reveal style={{ '--i': 1 }}><dt>Duplicates caught</dt><dd>Scan someone you already have and CardSnap asks whether to save separately or merge.</dd></div>
          <div data-reveal style={{ '--i': 2 }}><dt>Follow up</dt><dd>Notes, favourites and reminders on every contact, with search across all of it.</dd></div>
          <div data-reveal style={{ '--i': 3 }}><dt>Take it with you</dt><dd>Export to vCard or CSV, or save a card to your phone's address book.</dd></div>
          <div data-reveal style={{ '--i': 4 }}><dt>Your own AI key</dt><dd>Optional. Add a key and the text is sorted by the provider you chose. It goes from your phone straight to them, not through us.</dd></div>
          <div data-reveal style={{ '--i': 5 }}><dt>Leave when you want</dt><dd>Delete your cloud data, or your whole account, from Settings. The app clears the phone too.</dd></div>
        </dl>
      </section>
      </div>

      <section className="sec end">
        <h2 data-reveal>Get CardSnap on Google Play.</h2>
        <div className="actions" data-reveal style={{ '--i': 1 }}>
          <a className="btn" href={PLAY} target="_blank" rel="noopener noreferrer">Get it on Google Play</a>
          <a className="btn ghost" href="https://www.beforth.in/contact" target="_blank" rel="noopener noreferrer">Write to us</a>
          <Link className="btn ghost" to="/privacy">Privacy policy</Link>
        </div>
      </section>
    </>
  );
}

function Privacy() {
  return (
    <article className="doc">
      <h1>Privacy policy</h1>
      <p className="muted">Last updated {UPDATED}</p>
      {POLICY.map((s, i) => (
        <section key={i}>
          {s.title && <h2>{s.title}</h2>}
          {s.lead && <p>{s.lead}</p>}
          {s.list ? (
            <ul>{s.items.map((x) => <li key={x}>{x}</li>)}</ul>
          ) : (
            s.items.map((x) => <p key={x}>{x}</p>)
          )}
        </section>
      ))}
    </article>
  );
}

function DeleteAccount() {
  return (
    <article className="doc">
      <h1>Delete your CardSnap account</h1>
      <p className="muted">Last updated {UPDATED}</p>

      <h2>In the app (fastest)</h2>
      <ol>
        <li>Open CardSnap and go to <b>Settings</b>.</li>
        <li>Tap <b>Delete account</b>.</li>
        <li>Enter your password if asked, and confirm.</li>
      </ol>

      <h2>What happens</h2>
      <ul>
        <li>Your account is deleted at once and you are signed out everywhere.</li>
        <li>Your backed-up cards (if you used cloud backup) are hidden at once and permanently erased within 30 days.</li>
        <li>The app erases everything it kept on your phone: cards, photos, reminders, settings and your AI key. Export your contacts first if you want to keep them.</li>
      </ul>

      <h2>What we keep</h2>
      <p>
        So we can count sign-ups and deletions, we keep your name, email address, sign-in method,
        sign-up date, last sign-in date and number of sign-ins. Nothing else. To have that erased
        too, email us from the address on the account.
      </p>

      <h2>Can't open the app?</h2>
      <p>
        Email <a href={`mailto:${CONTACT}?subject=Delete%20my%20CardSnap%20account`}>{CONTACT}</a>{' '}
        from the email address of your account with the subject "Delete my CardSnap account". We
        will confirm and delete it.
      </p>

      <h2>Only delete the backup</h2>
      <p>
        To erase your cloud backup but keep your account: <b>Settings → Delete cloud data</b>. Your
        cards on the phone are not touched, and the backup is erased within 30 days.
      </p>
    </article>
  );
}

function Support() {
  return (
    <article className="doc">
      <h1>Support</h1>
      <p>Questions, problems or ideas? Email <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
      <p>Please include your phone model and the CardSnap version (Settings → About).</p>
      <p>
        See also the <Link to="/privacy">privacy policy</Link> and how to{' '}
        <Link to="/delete-account">delete your account</Link>.
      </p>
    </article>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/delete-account" element={<DeleteAccount />} />
        <Route path="/support" element={<Support />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Layout>
  );
}

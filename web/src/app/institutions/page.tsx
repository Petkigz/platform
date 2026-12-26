import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'For schools and institutions',
  description:
    'An overview for schools, madrasahs and community organisations interested in AyahSpring institutional learning.',
};

/** Public introduction for prospective organisations; `/institution` is for members. */
export default function InstitutionsPage() {
  return (
    <div className="container section institution-prospect" lang="en" dir="ltr">
      <section className="institution-prospect-hero" aria-labelledby="institution-prospect-title">
        <div className="institution-prospect-copy">
          <p className="eyebrow">AyahSpring for institutions</p>
          <h1 id="institution-prospect-title">Learning that can grow with your community</h1>
          <p className="lede">
            Bring Qur’an, Arabic, fiqh, hadith and more into the learning journey of your school,
            madrasah or community organisation, with courses taught by qualified teachers.
          </p>
          <div className="institution-prospect-actions">
            <Link className="btn" href="/catalogue">Browse the course catalogue</Link>
            <Link className="btn secondary" href="/institution">Already a member? Open your portal</Link>
          </div>
        </div>
        <div className="institution-prospect-aside">
          <span className="institution-prospect-mark" aria-hidden="true">✳</span>
          <p>For schools, madrasahs and community learning groups</p>
          <span className="muted">A public overview — not the member portal</span>
        </div>
      </section>

      <section className="institution-prospect-grid" aria-label="How institution access works">
        <article className="card institution-prospect-card">
          <span className="institution-prospect-number" aria-hidden="true">01</span>
          <h2>Course access</h2>
          <p>
            Where institution seats are available, an administrator can share a one-time code for
            an eligible course. A learner or their guardian redeems it for the right learner.
          </p>
        </article>
        <article className="card institution-prospect-card">
          <span className="institution-prospect-number" aria-hidden="true">02</span>
          <h2>Useful, careful reporting</h2>
          <p>
            Members can see aggregate course participation and completion. Reports do not show
            learner names or email addresses, but small totals can still point to a person and
            should be handled with care.
          </p>
        </article>
        <article className="card institution-prospect-card">
          <span className="institution-prospect-number" aria-hidden="true">03</span>
          <h2>A clear member boundary</h2>
          <p>
            The signed-in member portal is where a person joins an institution, sees its member
            information or leaves. This public page does not create membership or change an
            account.
          </p>
        </article>
      </section>

      <section className="institution-prospect-next" aria-labelledby="institution-prospect-next-title">
        <div>
          <p className="eyebrow">Before you begin</p>
          <h2 id="institution-prospect-next-title">Institutional purchases are handled separately</h2>
        </div>
        <div>
          <p>
            This page does not set a price, accept an order or issue an invoice. Institutional
            purchases require separately agreed terms and an available payment arrangement; no
            purchase is created by browsing here.
          </p>
          <p className="muted">
            If you already belong to an institution, use the member portal. If you are exploring
            courses, the public catalogue is open without an account.
          </p>
        </div>
      </section>
    </div>
  );
}

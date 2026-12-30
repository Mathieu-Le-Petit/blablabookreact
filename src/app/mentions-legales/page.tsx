import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactLink, LegalPage, LegalSection, legalLinkClassName } from '@/components/legal-page';
import { PHOTO_CREDIT, PHOTO_LICENSE, PHOTO_PAGE } from '@/lib/home-content';
import { PUBLISHER_NAME } from '@/lib/legal';

export const metadata: Metadata = { title: 'Mentions légales – BlaBlaBook' };

export default function LegalNoticePage() {
  return (
    <LegalPage title="Mentions légales">
      <LegalSection title="Éditeur du site">
        <p>
          Ce site est un projet personnel, édité à titre non professionnel par {PUBLISHER_NAME},
          également responsable de la publication.
        </p>
        <p>Contact&nbsp;: <ContactLink /></p>
      </LegalSection>

      <LegalSection title="Hébergeur">
        <address className="not-italic">
          Cloudflare, Inc.
          <br />
          101 Townsend Street, San Francisco, CA 94107, États-Unis
          <br />
          Téléphone&nbsp;: +1 (650) 319-8930
          <br />
          <a href="https://www.cloudflare.com/fr-fr/" className={legalLinkClassName}>
            www.cloudflare.com
          </a>
        </address>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          Sauf mention contraire, les contenus de ce site sont protégés par le droit d’auteur. Les
          couvertures et les descriptions de livres, fournies par Google Books et Open Library,
          restent la propriété de leurs ayants droit.
        </p>
        <p>
          <a href={PHOTO_PAGE} className={legalLinkClassName}>
            {PHOTO_CREDIT}
          </a>
          , sous licence{' '}
          <a href={PHOTO_LICENSE} className={legalLinkClassName}>
            CC BY-SA 4.0
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Données personnelles">
        <p>
          La page{' '}
          <Link href="/rgpd" className={legalLinkClassName}>
            Données personnelles
          </Link>{' '}
          explique quelles données sont traitées et comment exercer vos droits.
        </p>
      </LegalSection>
    </LegalPage>
  );
}

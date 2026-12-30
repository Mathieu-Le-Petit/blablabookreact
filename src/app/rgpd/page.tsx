import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ContactLink,
  LegalPage,
  LegalSection,
  legalLinkClassName,
  legalListClassName,
} from '@/components/legal-page';
import { PUBLISHER_NAME } from '@/lib/legal';

export const metadata: Metadata = { title: 'Données personnelles – BlaBlaBook' };

// Describes what the code really does: update it when the data stored, the
// cookies or the third-party services change.
export default function PrivacyPage() {
  return (
    <LegalPage title="Données personnelles">
      <LegalSection title="Responsable du traitement">
        <p>
          {PUBLISHER_NAME}, éditeur du site. Contact&nbsp;: <ContactLink />
        </p>
      </LegalSection>

      <LegalSection title="Données traitées">
        <ul className={legalListClassName}>
          <li>
            Votre compte&nbsp;: nom d’utilisateur, adresse e-mail et mot de passe, conservé sous
            forme chiffrée irréversible (hachage).
          </li>
          <li>
            Votre bibliothèque&nbsp;: livres, étagères, notes, avis, progression, dates et
            historique de lecture.
          </li>
          <li>
            Des données techniques&nbsp;: adresse IP et journaux de connexion, traités par nos
            prestataires.
          </li>
        </ul>
        <p>
          Lorsque vous scannez un code-barres, l’image de la caméra est analysée sur votre appareil
          et n’est pas envoyée au site.
        </p>
      </LegalSection>

      <LegalSection title="Finalités et bases légales">
        <ul className={legalListClassName}>
          <li>
            Gérer votre compte, votre bibliothèque et vos statistiques&nbsp;: exécution du service
            que vous demandez en vous inscrivant.
          </li>
          <li>
            Assurer la sécurité et le bon fonctionnement du site&nbsp;: intérêt légitime de
            l’éditeur.
          </li>
        </ul>
        <p>
          Vos données ne sont ni vendues, ni utilisées à des fins publicitaires. Les autres
          utilisateurs n’ont pas accès à votre bibliothèque.
        </p>
      </LegalSection>

      <LegalSection title="Destinataires">
        <ul className={legalListClassName}>
          <li>Cloudflare, qui héberge le site.</li>
          <li>Supabase, qui fournit la base de données et la connexion aux comptes.</li>
          <li>
            Google Books et Open Library, qui reçoivent les recherches de livres depuis notre
            serveur, sans votre identité. Les couvertures sont chargées directement depuis leurs
            serveurs, qui reçoivent donc votre adresse IP.
          </li>
        </ul>
        <p>
          Certains de ces prestataires sont établis hors de l’Union européenne, notamment aux
          États-Unis&nbsp;: des données peuvent y être transférées.
        </p>
      </LegalSection>

      <LegalSection title="Durée de conservation">
        <p>
          Votre compte et votre bibliothèque sont conservés jusqu’à la suppression de votre compte,
          que vous pouvez effectuer à tout moment depuis la page{' '}
          <Link href="/account" className={legalLinkClassName}>
            Mon compte
          </Link>
          . Un livre retiré de votre bibliothèque est effacé
          avec sa note, son avis et son historique. Les journaux techniques suivent les durées
          fixées par nos prestataires.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          Le site n’utilise que les cookies nécessaires à votre connexion. Il n’y a ni mesure
          d’audience, ni publicité, ni traceur&nbsp;: votre consentement n’est donc pas requis.
        </p>
      </LegalSection>

      <LegalSection title="Vos droits">
        <p>
          Vous pouvez demander l’accès à vos données, leur rectification, leur effacement, leur
          portabilité ou la limitation de leur traitement, et vous opposer aux traitements fondés
          sur l’intérêt légitime. Écrivez à <ContactLink />&nbsp;: une réponse vous sera donnée sous
          un mois.
        </p>
        <p>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une
          réclamation à la{' '}
          <a href="https://www.cnil.fr/fr/plaintes" className={legalLinkClassName}>
            CNIL
          </a>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}

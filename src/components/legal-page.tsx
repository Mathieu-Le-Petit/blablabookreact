import { CONTACT_EMAIL } from '@/lib/legal';

interface PageProps {
  title: string;
  children: React.ReactNode;
}

export function LegalPage({ title, children }: PageProps) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">{title}</h1>
      <div className="max-w-prose break-words">{children}</div>
    </main>
  );
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

export function LegalSection({ title, children }: SectionProps) {
  return (
    <section className="mt-8 space-y-3">
      <h2 className="font-serif text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export const legalLinkClassName = 'text-library underline underline-offset-2';
export const legalListClassName = 'list-disc space-y-1 pl-5';

export function ContactLink() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className={legalLinkClassName}>
      {CONTACT_EMAIL}
    </a>
  );
}

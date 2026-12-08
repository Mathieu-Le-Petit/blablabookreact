interface Props {
  title: string;
  intro: string;
  children: React.ReactNode;
}

export function AuthPanel({ title, intro, children }: Props) {
  return (
    <main className="mx-auto max-w-sm px-5 py-14">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mb-8 mt-2 text-muted">{intro}</p>
      {children}
    </main>
  );
}

export const primaryButtonClassName =
  'w-full rounded bg-library px-4 py-2.5 font-medium text-white hover:bg-library-dark disabled:opacity-60';

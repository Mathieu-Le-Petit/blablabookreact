import { SearchForm } from './search-form';

export default function SearchPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Rechercher des livres</h1>
      <p className="mb-8 mt-2 text-muted">
        Les résultats viennent de Google Books et d’Open Library. Les livres trouvés par titre vont sur l’étagère « À lire » ; en scannant un code-barres, vous choisissez l’étagère.
      </p>
      <SearchForm />
    </main>
  );
}

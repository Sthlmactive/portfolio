import BookList from "@/components/BookList";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(site.pages.books);

export default function BooksPage() {
  const { books } = site;
  return (
    <main className="books">
      <header className="books-head">
        <p className="books-eyebrow">{books.eyebrow}</p>
        <h1 className="books-title">{books.title}</h1>
        <p className="books-sub">{books.sub}</p>
        <p className="books-count">{books.note}</p>
      </header>

      <BookList />
    </main>
  );
}

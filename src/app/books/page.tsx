import BookList from "@/components/BookList";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, site, type Book } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumb, graph } from "@/lib/structuredData";

export const metadata = pageMetadata(site.pages.books);

// Full names when the page shortens them ("Willink & Babin").
const authors = (book: Book) =>
  (book.authors ?? [book.author]).map((name) => ({ "@type": "Person", name }));

const itemList = {
  "@type": "ItemList",
  "@id": `${absoluteUrl(site.pages.books.path)}#itemlist`,
  name: "Books read by Oskar Tang",
  url: absoluteUrl(site.pages.books.path),
  numberOfItems: site.books.list.length,
  itemListElement: site.books.list.map((book, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: { "@type": "Book", name: book.title, author: authors(book) },
  })),
};

const structuredData = graph(itemList, breadcrumb(site.pages.books));

export default function BooksPage() {
  const { books } = site;
  return (
    <main className="books">
      <JsonLd data={structuredData} />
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

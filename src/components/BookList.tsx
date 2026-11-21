"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { site } from "@/content/site";

const BOOKS = site.books.list;

type IndexVar = CSSProperties & { "--i"?: number };

export default function BookList() {
  const ref = useRef<HTMLOListElement>(null);

  // Reveal each row as it scrolls into view (one-shot).
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const rows = root.querySelectorAll<HTMLElement>(".book-row");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  return (
    <ol className="book-list" ref={ref}>
      {BOOKS.map((book, i) => (
        <li
          className="book-row"
          key={book.title}
          style={{ "--i": i % 6 } as IndexVar}
        >
          <span className="book-num">{String(i + 1).padStart(2, "0")}</span>
          <div className="book-content">
            <h2 className="book-title">{book.title}</h2>
            <p className="book-author">{book.author}</p>
            <p className="book-desc">{book.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

import { site } from "@/content/site";

// Fixed "Let's talk" pill. A plain link to the booking page, so it works
// without JavaScript and is visible to crawlers.
export default function FloatingIsland() {
  return (
    <div className="island-wrap">
      <div className="island">
        <span className="island-status">
          <span className="island-dot" aria-hidden="true" />
          <span className="island-status-text">{site.island.status}</span>
        </span>
        <a
          className="island-btn"
          href={site.links.booking}
          target="_blank"
          rel="noopener noreferrer"
        >
          {site.island.cta}
        </a>
      </div>
    </div>
  );
}

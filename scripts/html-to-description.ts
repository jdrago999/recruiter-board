const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: " ",
};

/** Converts a job board's HTML to the format documented on roles.description. */
export function htmlToDescription(html: string): string {
  let depth = 0;
  return (
    html
      // Some postings use a fully bold paragraph as a heading.
      .replace(/<p[^>]*><strong>([^<]+)<\/strong><\/p>/g, "<h2>$1</h2>")
      .replace(/\s*\n\s*/g, " ")
      .replace(/<(\/?)(\w+)[^>]*>/g, (_, close: string, tag: string) => {
        switch (tag.toLowerCase()) {
          case "ul":
          case "ol":
            depth += close ? -1 : 1;
            return depth === 0 || (!close && depth === 1) ? "\n\n" : "";
          case "li":
            return close ? "" : `\n${"  ".repeat(depth - 1)}- `;
          case "h1":
          case "h2":
          case "h3":
            return close ? "\n" : "\n\n## ";
          case "p":
          case "div":
          case "br":
            return depth > 0 ? "" : "\n\n";
          default:
            return "";
        }
      })
      .replace(/&([#\w]+);/g, (entity, name) => ENTITIES[name] ?? entity)
      .replace(/[^\S\n]+$/gm, "")
      .replace(/^(\s*- )\s+/gm, "$1")
      .replace(/^(## .*?):?\n+/gm, "$1\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}

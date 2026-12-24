/** Renders the plain-text format documented on roles.description. */
export function JobDescription({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-[0.9375rem] leading-relaxed">
      {text.split(/\n{2,}/).map((block, i) => {
        const lines = block.split("\n");
        const heading = lines[0].startsWith("## ") ? lines.shift() : undefined;
        const bullets = lines.filter((l) => /^\s*- /.test(l));
        const prose = lines.filter((l) => !/^\s*- /.test(l)).join(" ");
        return (
          <div key={i}>
            {heading && <h3 className="mb-1.5 font-bold">{heading.slice(3)}</h3>}
            {prose && <p>{prose}</p>}
            {bullets.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 marker:text-muted">
                {bullets.map((b) => (
                  <li key={b} className={b.startsWith(" ") ? "ml-5" : undefined}>
                    {b.replace(/^\s*- /, "")}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

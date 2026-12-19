/**
 * Numbered section header divider used across primary landing sections.
 */
export default function SectionHead({ number, label }) {
  return (
    <div className="section__head">
      <span className="label">{number}</span>
      <span className="label">{label}</span>
    </div>
  );
}

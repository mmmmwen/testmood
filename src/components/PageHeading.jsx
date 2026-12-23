export default function PageHeading({
  className = 'hero',
  eyebrow,
  title,
  subtitle,
}) {
  return (
    <header className={className}>
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {subtitle && <p className="subtitle">{subtitle}</p>}
    </header>
  );
}

export default function ExamplePicker({ examples, label, ariaLabel, onPick }) {
  return (
    <div className="examples" aria-label={ariaLabel}>
      <span className="examples-label">{label}</span>
      {examples.map((example) => (
        <button
          key={example.key}
          className="example-btn"
          type="button"
          onClick={() => onPick(example)}
        >
          {example.label}
        </button>
      ))}
    </div>
  );
}

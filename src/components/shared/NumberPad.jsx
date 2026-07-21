// src/components/shared/NumberPad.jsx
// Large tap-friendly numeric input pad — TRD §12

export default function NumberPad({ value, onChange, onSubmit, max = 108 }) {
  const digits = ['1','2','3','4','5','6','7','8','9','0'];

  function handleDigit(d) {
    const next = value + d;
    if (parseInt(next, 10) > max) return;
    onChange(next);
  }
  function handleDelete() {
    onChange(value.slice(0, -1));
  }

  return (
    <div className="number-pad">
      {digits.map((d) => (
        <button
          key={d}
          className="num-btn"
          onClick={() => handleDigit(d)}
          aria-label={`Digit ${d}`}
        >
          {d}
        </button>
      ))}
      <button className="num-btn num-del" onClick={handleDelete} aria-label="Delete">⌫</button>
      <button
        className="num-btn num-ok"
        onClick={onSubmit}
        disabled={!value}
        aria-label="Submit answer"
      >
        Check ✓
      </button>
    </div>
  );
}

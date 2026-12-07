type TouchControlsProps = {
  onMove: (x: number, z: number) => void;
  onJump: () => void;
};

const DIRECTIONS = [
  { label: "Move forward", symbol: "↑", x: 0, z: -1, className: "touch-up" },
  { label: "Move left", symbol: "←", x: -1, z: 0, className: "touch-left" },
  { label: "Move back", symbol: "↓", x: 0, z: 1, className: "touch-down" },
  { label: "Move right", symbol: "→", x: 1, z: 0, className: "touch-right" },
];

export default function TouchControls({ onMove, onJump }: TouchControlsProps) {
  return (
    <div className="touch-controls" aria-label="Touch game controls">
      <div className="touch-dpad">
        {DIRECTIONS.map((direction) => (
          <button
            key={direction.label}
            aria-label={direction.label}
            className={direction.className}
            onPointerCancel={() => onMove(0, 0)}
            onPointerDown={(event) => {
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              onMove(direction.x, direction.z);
            }}
            onPointerUp={() => onMove(0, 0)}
            type="button"
          >
            {direction.symbol}
          </button>
        ))}
      </div>
      <button
        className="touch-jump"
        onPointerDown={(event) => {
          event.preventDefault();
          onJump();
        }}
        type="button"
      >
        Jump
      </button>
    </div>
  );
}

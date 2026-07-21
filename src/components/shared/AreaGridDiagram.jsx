// src/components/shared/AreaGridDiagram.jsx
// Reusable animated SVG area grid — TRD §6

export default function AreaGridDiagram({
  length,
  width,
  missingSlot,
  tileEmoji = '🟦',
  animated = false,
  size = 'medium',
  showLabel = true,
}) {
  const cellSize = size === 'large' ? 48 : size === 'medium' ? 36 : 26;
  const gap = 3;
  const pad = 12;

  const svgWidth  = length * (cellSize + gap) - gap + pad * 2;
  const svgHeight = width  * (cellSize + gap) - gap + pad * 2 + (showLabel ? 30 : 0);

  const COLOURS = [
    ['#D5EEFF', '#4A90D9'],
    ['#D5FFE8', '#52C77A'],
    ['#FFFBD5', '#F5C542'],
    ['#FFE8D5', '#FF9852'],
    ['#F0D5FF', '#9B59B6'],
    ['#FFD5EC', '#FF6BB5'],
  ];

  const labelLength = missingSlot === 'length' ? '?' : length;
  const labelWidth  = missingSlot === 'width'  ? '?' : width;
  const labelArea   = missingSlot === 'area'   ? '?' : length * width;

  return (
    <svg
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      xmlns="http://www.w3.org/2000/svg"
      style={{ maxWidth: '100%', height: 'auto' }}
    >
      {Array(width).fill(0).map((_, row) =>
        Array(length).fill(0).map((_, col) => {
          const x = pad + col * (cellSize + gap);
          const y = pad + row * (cellSize + gap);
          const cellIndex = row * length + col;

          const isMissingRow = missingSlot === 'width'  && row === width  - 1;
          const isMissingCol = missingSlot === 'length' && col === length - 1;
          const colourPair = COLOURS[(row + col * 2) % COLOURS.length];

          return (
            <g
              key={`${row}-${col}`}
              style={animated ? { animation: `gridCellPop 350ms ease ${cellIndex * 30}ms both` } : {}}
            >
              <rect
                x={x} y={y}
                width={cellSize} height={cellSize}
                rx="5"
                fill={isMissingRow || isMissingCol ? '#F7F3FF' : colourPair[0]}
                stroke={isMissingRow || isMissingCol ? '#C0B0E0' : colourPair[1]}
                strokeWidth="2"
                strokeDasharray={(isMissingRow || isMissingCol) ? '5,3' : '0'}
              />
              {!(isMissingRow || isMissingCol) && (
                <text
                  x={x + cellSize / 2}
                  y={y + cellSize / 2 + 6}
                  textAnchor="middle"
                  fontSize={Math.max(cellSize * 0.55, 14)}
                >
                  {tileEmoji}
                </text>
              )}
              {(isMissingRow || isMissingCol) && (
                <text
                  x={x + cellSize / 2}
                  y={y + cellSize / 2 + 5}
                  textAnchor="middle"
                  fontSize="14"
                  fill="#9B59B6"
                  fontWeight="bold"
                >
                  ?
                </text>
              )}
            </g>
          );
        })
      )}

      {showLabel && (
        <text
          x={svgWidth / 2}
          y={svgHeight - 6}
          textAnchor="middle"
          fontSize="14"
          fill="#2D2260"
          fontWeight="900"
          fontFamily="Nunito, sans-serif"
        >
          {`${labelLength} × ${labelWidth} = ${labelArea} sq units`}
        </text>
      )}
    </svg>
  );
}

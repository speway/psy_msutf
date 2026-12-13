/** Line studies for the case and statistics labs. */
export function LabPlate({ distribution = false }: { distribution?: boolean }) {
  return (
    <svg
      className="lab-plate"
      viewBox="0 0 240 210"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {distribution ? (
        <>
          <path d="M10 175H235M120 190V12" strokeDasharray="3 4" />
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={`M5 175 C90 175 64 ${24 + i * 10} 120 ${24 + i * 10} S150 175 235 175`}
            />
          ))}
          <circle cx="120" cy="24" r="6" fill="currentColor" />
        </>
      ) : (
        <>
          <circle cx="121" cy="100" r="91" strokeDasharray="2 4" />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              transform={`translate(${i * 6} 0)`}
              d="M128 202 Q112 157 143 118 C187 34 51 -10 47 76 L32 101 Q30 105 45 106 L44 117 L48 120 L46 126 Q52 128 51 137 Q50 149 78 143 L83 196"
            />
          ))}
          <path d="M10 78H212" strokeDasharray="3 4" />
          <circle cx="63" cy="78" r="5" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

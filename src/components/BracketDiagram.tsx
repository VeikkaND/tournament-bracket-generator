import type { Format } from '../tournament'

export function BracketDiagram({ format }: { format: Format }) {
  if (format === 'groups') {
    return (
      <div className="diagram" aria-hidden="true">
        <svg viewBox="0 0 284 154" fill="none">
          {[23, 149].map((x) => (
            <g key={x}>
              <rect x={x} y="23" width="112" height="108" rx="8" className="diagram-box" />
              <path d={`M${x + 12} 43h36`} className="diagram-highlight" strokeWidth="4" strokeLinecap="round" />
              {[63, 83, 103].map((y) => <path key={y} d={`M${x + 12} ${y}h59m10 0h7`} className="diagram-line" strokeWidth="4" strokeLinecap="round" />)}
            </g>
          ))}
        </svg>
      </div>
    )
  }
  const secondBracket = format === 'double'
  return (
    <div className="diagram" aria-hidden="true">
      <svg viewBox="0 0 284 154" fill="none">
        <path d={secondBracket ? 'M83 29h14v31H83m14-16h16M83 93h14v31H83m14-15h16M170 44h18v65h-18m18-32h17' : 'M83 29h14v31H83m14-16h16M83 93h14v31H83m14-15h16M173 44h17v65h-17m17-32h16'} className="diagram-line" strokeWidth="1.5" />
        {[19, 50, 83, 114].map((y) => (
          <g key={y}>
            <rect x="18" y={y} width="65" height="20" rx="4" className="diagram-box" />
            <path d={`M27 ${y + 10}h${y === 19 || y === 83 ? 28 : 19}`} className="diagram-line" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
        {[32, 97].map((y) => (
          <g key={y}>
            <rect x="113" y={y} width="60" height="24" rx="5" className={secondBracket && y === 97 ? 'diagram-final' : 'diagram-box'} />
            <path d={`M122 ${y + 12}h24`} className="diagram-line" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
        <rect x="205" y="63" width="61" height="28" rx="6" className="diagram-final" />
        <path d="M225 83h10m-5-3v3m-4-12h8v4a4 4 0 0 1-8 0v-4Zm0 1h-3v1a3 3 0 0 0 3 3m8-4h3v1a3 3 0 0 1-3 3" className="diagram-highlight" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M244 77h11" className="diagram-highlight" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  )
}

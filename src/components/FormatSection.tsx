import { formats } from '../tournament'
import type { Format } from '../tournament'
import { Icon } from './Icon'
import { SectionHeading } from './SectionHeading'

const formatIcons = { single: 'bracket', double: 'double', groups: 'groups' } as const
const formatOptions = Object.keys(formats) as Format[]

export function FormatSection({ format, onChange }: { format: Format; onChange: (format: Format) => void }) {
  return (
    <section className="panel">
      <SectionHeading icon="bracket">Tournament format</SectionHeading>
      <div className="format-options" role="radiogroup" aria-label="Tournament format">
        {formatOptions.map((option) => (
          <label className="format-option" key={option}>
            <input type="radio" name="format" value={option} checked={format === option} onChange={() => onChange(option)} />
            <span className="format-card">
              <Icon name={formatIcons[option]} size={23} />
              <span className="radio-indicator" />
              <strong>{formats[option].label}</strong>
              <small>{formats[option].description}</small>
            </span>
          </label>
        ))}
      </div>
    </section>
  )
}

import type { ReactNode } from 'react'
import { Icon } from './Icon'

export function SelectField({ label, children, value, onChange }: { label: string; children: ReactNode; value: string | number; onChange: (value: string) => void }) {
  return (
    <label className="select-field">
      <span className="field-label">{label}</span>
      <span className="select-control">
        <select value={value} onChange={(event) => onChange(event.target.value)}>{children}</select>
        <Icon name="chevron" size={16} />
      </span>
    </label>
  )
}

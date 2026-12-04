import type { ReactNode } from 'react'
import { Icon } from './Icon'
import type { IconName } from './Icon'

export function SectionHeading({ icon, children }: { icon: IconName; children: ReactNode }) {
  return <h2 className="section-title"><span className="section-icon"><Icon name={icon} size={19} /></span>{children}</h2>
}

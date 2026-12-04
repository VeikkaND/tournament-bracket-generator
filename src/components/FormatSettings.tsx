import type { Format, Settings } from '../tournament'
import { SectionHeading } from './SectionHeading'
import { SelectField } from './SelectField'
import { Toggle } from './Toggle'

type FormatSettingsProps = {
  format: Format
  settings: Settings
  groupCount: number
  maxGroups: number
  changeSetting: <Key extends keyof Settings>(key: Key, value: Settings[Key]) => void
}

export function FormatSettings({ format, settings, groupCount, maxGroups, changeSetting }: FormatSettingsProps) {
  return (
    <section className="panel">
      <SectionHeading icon="settings">Format settings</SectionHeading>
      <div className="settings-fields">
        <SelectField label={format === 'groups' ? 'Group assignment' : 'Seeding'} value={settings.seeding} onChange={(value) => changeSetting('seeding', value === 'random' ? 'random' : 'listed')}>
          <option value="listed">In entry order</option>
          <option value="random">Randomized</option>
        </SelectField>
        {format === 'single' && <Toggle label="Third-place match" description="Play for third place with at least four participants." checked={settings.thirdPlace} onChange={(value) => changeSetting('thirdPlace', value)} />}
        {format === 'double' && <Toggle label="Grand final reset" description="Play a second final if the lower-bracket finalist wins the first." checked={settings.resetFinal} onChange={(value) => changeSetting('resetFinal', value)} />}
        {format === 'groups' && (
          <div className="group-settings">
            <SelectField label="Number of groups" value={groupCount} onChange={(value) => changeSetting('groupCount', Number(value))}>
              {Array.from({ length: maxGroups }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}
            </SelectField>
            <SelectField label="Matches per pairing" value={settings.legs} onChange={(value) => changeSetting('legs', Number(value))}>
              <option value="1">One match</option>
              <option value="2">Two matches</option>
            </SelectField>
          </div>
        )}
      </div>
    </section>
  )
}

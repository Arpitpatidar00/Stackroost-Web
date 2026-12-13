import { ICONS, Icon } from '@/components/shared/icon';

const EVERY_PLAN: [string, string][] = [
  [ICONS.lock, 'Passwords in Keychain'],
  [ICONS.eye, 'Read-only by default'],
  [ICONS.key, 'Licence checked offline'],
  [ICONS.download, 'Updates included'],
  [ICONS.list, 'Every change journaled'],
];

/** What every plan includes, in one frosted strip under the plans. */
export function EveryPlan() {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3.5 rounded-[22px] panel px-6 py-[18px]">
      <span className="text-[14px] font-semibold">Every plan</span>
      {EVERY_PLAN.map(([icon, label]) => (
        <div key={label} className="flex items-center gap-2.5 text-[14px]">
          <span className="flex size-8 items-center justify-center rounded-[10px] bg-ember/14 text-ember-light">
            <Icon svg={icon} size={16} />
          </span>
          {label}
        </div>
      ))}
    </div>
  );
}

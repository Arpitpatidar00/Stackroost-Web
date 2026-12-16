import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ModuleChip, ModuleIcon } from '@/components/shared/page';
import { money } from '@/lib/format';
import { modulesAddedBy, unlocksEverything } from '@/lib/modules';
import type { Plan, Price } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Routes, routeTo } from '@/lib/routes';

interface PlanCardProps {
  plan: Plan;
  price: Price;
  lower: Plan | undefined;
  featured: boolean;
  action: string;
  disabled: boolean;
  busy: boolean;
  onChoose: () => void;
}

/** One plan: price, the call to action and the modules it adds over the plan below it. */
export function PlanCard({
  plan,
  price,
  lower,
  featured,
  action,
  disabled,
  busy,
  onChoose,
}: PlanCardProps) {
  const added = modulesAddedBy(plan, lower);
  return (
    <Card
      plain
      className={cn(
        'gap-5 p-8',
        featured
          ? 'border border-ember bg-white/6 shadow-[0_0_0_4px_rgba(255,122,47,0.18),0_30px_80px_rgba(0,0,0,0.4)]'
          : 'border border-border bg-card'
      )}
    >
      <div className="flex items-center gap-2.5">
        <h2 className="m-0 text-[26px] font-semibold tracking-[-0.02em]">{plan.name}</h2>
        {unlocksEverything(plan.modules) && (
          <Badge variant="warning" className="ml-auto whitespace-nowrap">
            Every module
          </Badge>
        )}
      </div>
      {plan.description && (
        <span className="-mt-2.5 text-[15px] text-muted-foreground">{plan.description}</span>
      )}
      <div className="flex items-baseline gap-2">
        <span className="text-[52px] font-medium tracking-[-0.035em]">
          {money(price.amountMinor, price.currency)}
        </span>
        <span className="text-[15px] text-muted-foreground">
          {price.interval === 'year' ? 'per year' : 'per month'}
        </span>
      </div>
      <Button
        type="button"
        size="pill"
        variant={featured ? 'default' : 'line'}
        disabled={disabled}
        onClick={onChoose}
        aria-busy={busy}
      >
        {busy ? 'One moment…' : action}
      </Button>
      {added.length > 0 && (
        <>
          <Separator />
          <span className="text-[13px] font-medium text-muted-foreground">
            {lower ? `Everything in ${lower.name}, plus` : 'Includes'}
          </span>
          <ul
            aria-label={`${plan.name} modules`}
            className="m-0 flex list-none flex-wrap gap-2 p-0"
          >
            {added.map((m) => (
              <li key={m.anchor}>
                <ModuleChip
                  href={routeTo(Routes.Features, m.anchor)}
                  icon={<ModuleIcon svg={m.icon} />}
                >
                  {m.label}
                </ModuleChip>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

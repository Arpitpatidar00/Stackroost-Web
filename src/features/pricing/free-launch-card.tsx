import Link from 'next/link';
import { ModuleChip, ModuleIcon } from '@/components/shared/page';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { signInPath } from '@/lib/api';
import { modulesAddedBy } from '@/lib/modules';
import type { Plan } from '@/lib/types';
import { Routes, routeTo } from '@/lib/routes';

/** The free launch: the plan every account has at no charge. Signing in is all it takes. */
export function FreeLaunchCard({ plan, signedIn }: { plan: Plan; signedIn: boolean }) {
  return (
    <Card
      plain
      className="mx-auto w-full max-w-[760px] gap-5 border border-ember bg-white/6 p-8 shadow-[0_0_0_4px_rgba(255,122,47,0.18),0_30px_80px_rgba(0,0,0,0.4)]"
    >
      <h2 className="m-0 text-[26px] font-semibold tracking-[-0.02em]">{plan.name}</h2>
      {plan.description && (
        <span className="-mt-2.5 text-[15px] text-muted-foreground">{plan.description}</span>
      )}
      <div className="flex items-baseline gap-2">
        <span className="text-[52px] font-medium tracking-[-0.035em]">Free</span>
        <span className="text-[15px] text-muted-foreground">during launch, no card needed</span>
      </div>
      <Button asChild size="pill">
        <Link href={signedIn ? Routes.Account : signInPath(Routes.Account)}>
          {signedIn ? 'Go to your account' : `Get ${plan.name} free`}
        </Link>
      </Button>
      <Separator />
      <span className="text-[13px] font-medium text-muted-foreground">Includes</span>
      <ul aria-label={`${plan.name} modules`} className="m-0 flex list-none flex-wrap gap-2 p-0">
        {modulesAddedBy(plan, undefined).map((m) => (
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
    </Card>
  );
}

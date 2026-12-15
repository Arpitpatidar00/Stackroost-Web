import { Badge } from '@/components/ui/badge';
import { Container, Eyebrow, SectionHeading } from '@/components/shared/page';
import { cn } from '@/lib/utils';

const STEPS = [
  'Subscribe and we email you a licence key.',
  'Paste it in Settings › License. This Mac takes one seat.',
  'Your plan turns its modules on, and renews in the background.',
];

/** "How licensing works", with the app's Settings › License pane as an illustration. */
export function Licensing({ topPlan, free }: { topPlan: string | null; free: boolean }) {
  const steps = free ? ['Sign in and we email you a licence key.', ...STEPS.slice(1)] : STEPS;
  return (
    <Container asChild>
      <section className="pt-[72px] pb-24">
        <div className="mb-8 flex flex-wrap items-end gap-x-16 gap-y-6">
          <div className="flex flex-[1_1_420px] flex-col gap-3.5">
            <Eyebrow>How licensing works</Eyebrow>
            <SectionHeading>One key. Checked offline.</SectionHeading>
          </div>
          <ol className="m-0 flex flex-[1_1_420px] list-none flex-col gap-3.5 p-0 text-[16px]">
            {steps.map((step, i) => (
              <li key={step} className="flex items-baseline gap-3.5">
                <span className="font-mono text-ember-light">0{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <div
          aria-hidden="true"
          className="overflow-hidden rounded-[32px] bg-glow p-[clamp(20px,4vw,56px)] shadow-[0_40px_100px_rgba(0,0,0,0.45)]"
        >
          <div className="mx-auto max-w-[820px]">
            <SettingsWindow topPlan={topPlan} />
          </div>
        </div>
      </section>
    </Container>
  );
}

function SettingsWindow({ topPlan }: { topPlan: string | null }) {
  return (
    <div className="overflow-hidden rounded-[14px] border-[0.5px] border-white/22 bg-[rgba(22,19,23,0.92)] bg-[radial-gradient(500px_300px_at_90%_0%,rgba(255,122,47,0.12),transparent_70%)] shadow-[0_0_0_0.5px_rgba(0,0,0,0.6),0_30px_70px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
      <div className="relative flex h-[38px] items-center gap-2 border-b border-white/6 px-3.5">
        {['bg-[#FF5F57]', 'bg-[#FEBC2E]', 'bg-[#28C840]'].map((c) => (
          <span key={c} className={cn('size-3 rounded-full', c)} />
        ))}
        <span className="absolute left-1/2 -translate-x-1/2 text-[13px] font-semibold whitespace-nowrap text-foreground/70 lte-760:hidden">
          Stackroost — Settings
        </span>
      </div>
      <div className="flex">
        <div className="flex flex-[0_0_170px] flex-col gap-0.5 border-r border-white/6 bg-[rgba(10,9,11,0.35)] px-2 py-3 text-[13px] text-muted-foreground lte-760:hidden">
          {['Features', 'Appearance', 'License', 'Servers', 'Mac Clean'].map((s) => (
            <span
              key={s}
              className={cn(
                'px-2.5 py-[7px]',
                s === 'License' && 'rounded-[10px] bg-white/10 text-foreground'
              )}
            >
              {s}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-[1_1_0] flex-col gap-3 px-5 pt-[18px] pb-[22px]">
          <div className="flex items-center gap-2.5">
            <span className="text-[18px] font-semibold">License</span>
            {topPlan && (
              <Badge variant="muted" className="ml-auto">
                {topPlan}
              </Badge>
            )}
          </div>
          <span className="text-[13px] leading-[1.5] text-muted-foreground">
            Your plan decides which features are on. Stackroost checks it offline and renews it in
            the background.
          </span>
          <div className="flex h-10 items-center rounded-[12px] border border-white/16 bg-white/4 px-3 font-mono text-[13px]">
            SRST-••••-••••-••••
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="success">Active</Badge>
            <span className="text-[13px] text-muted-foreground">Renews in the background.</span>
            <span className="ml-auto flex gap-1.5">
              <span className="rounded-full border border-white/16 px-3 py-[5px] text-[12px]">
                Refresh
              </span>
              <span className="rounded-full border border-destructive/60 px-3 py-[5px] text-[12px] text-destructive">
                Deactivate this Mac
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

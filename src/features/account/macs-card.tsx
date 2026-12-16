import Link from 'next/link';
import { ICONS, Icon } from '@/components/shared/icon';
import { Muted, Row } from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { lastSeen } from '@/lib/format';
import type { AccountOverview, Device } from '@/lib/types';
import { AccountSection, Routes } from '@/lib/routes';

/** The Macs on the licence, the seats they use, and a way to free one. */
export function MacsCard({
  license,
  onRemove,
  onOpenLicence,
}: {
  license: AccountOverview['license'];
  onRemove: (d: Device) => void;
  onOpenLicence?: () => void;
}) {
  const devices = license?.devices ?? [];
  const max = license?.maxDevices ?? 0;
  return (
    <Card asChild className="gap-5">
      <section data-account-section={AccountSection.Macs} aria-label="Macs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <CardTitle>Macs</CardTitle>
              {license && (
                <Badge variant={devices.length >= max ? 'warning' : 'muted'}>
                  {devices.length} of {max} seats in use
                </Badge>
              )}
            </div>
            <CardDescription>
              Each Mac running Stackroost uses one seat. Deactivate a Mac to free its seat.
            </CardDescription>
          </div>
          {license && onOpenLicence && (
            <Button
              type="button"
              variant="line"
              size="pill"
              className="h-9 px-4 text-[13px]"
              onClick={onOpenLicence}
            >
              <Icon svg={ICONS.key} size={14} />
              View licence key
            </Button>
          )}
        </div>

        {license && <Progress aria-label="Seats in use" value={devices.length} max={max} />}

        {devices.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-[20px] border border-dashed border-white/12 bg-white/[0.02] p-5">
            <p className="m-0 text-[15px] leading-[1.55] text-muted-foreground">
              {license
                ? 'No Macs activated yet. Paste your licence key in Stackroost › Settings › License.'
                : 'Macs show up here once you subscribe and activate Stackroost.'}
            </p>
            {license && onOpenLicence ? (
              <Button type="button" variant="line" size="pill" className="h-9 text-[13px]" onClick={onOpenLicence}>
                Open licence key
              </Button>
            ) : (
              <Button asChild variant="line" size="pill" className="h-9 text-[13px]">
                <Link href={Routes.Pricing}>See plans</Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {devices.map((d) => (
              <Row key={d.id} className="border border-white/6 bg-white/[0.035] transition-colors hover:border-white/12">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-white/6 text-foreground">
                  <Icon svg={ICONS.laptop} size={20} />
                </span>
                <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-[3px]">
                  <span className="text-[15px] font-medium [overflow-wrap:anywhere]">{d.name}</span>
                  <Muted className="font-mono text-[12px]">
                    Stackroost {d.appVersion} · {lastSeen(d.lastSeenAt)}
                  </Muted>
                </div>
                <Button
                  type="button"
                  variant="line"
                  size="pill"
                  className="ml-auto h-9 px-4 text-[13px]"
                  onClick={() => onRemove(d)}
                >
                  Deactivate
                </Button>
              </Row>
            ))}
          </div>
        )}
      </section>
    </Card>
  );
}

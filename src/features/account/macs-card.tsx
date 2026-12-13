import { ICONS, Icon } from '@/components/shared/icon';
import { Muted, Row } from '@/components/shared/page';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { lastSeen } from '@/lib/format';
import type { AccountOverview, Device } from '@/lib/types';

/** The Macs on the licence, the seats they use, and a way to free one. */
export function MacsCard({
  license,
  onRemove,
}: {
  license: AccountOverview['license'];
  onRemove: (d: Device) => void;
}) {
  const devices = license?.devices ?? [];
  const max = license?.maxDevices ?? 0;
  return (
    <Card asChild>
      <section id="macs">
        <div className="flex items-baseline gap-2.5">
          <CardTitle>Macs</CardTitle>
          {license && (
            <Muted>
              {devices.length} of {max} seats in use
            </Muted>
          )}
        </div>
        {license && <Progress aria-label="Seats in use" value={devices.length} max={max} />}
        {devices.length === 0 && (
          <p className="m-0 text-[15px] leading-[1.5] text-muted-foreground">
            {license
              ? 'No Macs activated yet. Paste your licence key in Stackroost › Settings › License.'
              : 'Macs show up here once you subscribe and activate Stackroost.'}
          </p>
        )}
        {devices.map((d) => (
          <Row key={d.id}>
            <span className="flex size-11 items-center justify-center rounded-[12px] bg-white/6 text-foreground">
              <Icon svg={ICONS.laptop} size={20} />
            </span>
            <div className="flex min-w-0 flex-[1_1_160px] flex-col gap-[3px]">
              <span className="text-[15px] font-medium [overflow-wrap:anywhere]">{d.name}</span>
              <span className="font-mono text-[12px] text-muted-foreground">
                Stackroost {d.appVersion} · {lastSeen(d.lastSeenAt)}
              </span>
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
      </section>
    </Card>
  );
}

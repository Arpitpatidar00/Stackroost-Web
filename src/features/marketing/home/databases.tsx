import { HomeSection } from '@/lib/routes';

export function HomeDatabases() {
  return (
    <section id={HomeSection.Databases} className="mx-auto my-0 max-w-[1200px] scroll-mt-[96px] px-6 pt-0 pb-24">
      <div className="mb-9 flex flex-col items-center gap-4.5 text-center">
        <p className="m-0 text-[17px] font-medium text-ember-light">Databases</p>
        <h2 className="m-0 text-[length:clamp(36px,5vw,64px)] leading-[1.04] font-semibold tracking-[-0.035em]">
          Read your data.
          <br />
          Don't risk it.
        </h2>
        <p className="m-0 max-w-[700px] text-[19px] leading-[1.55] text-muted-foreground">
          PostgreSQL, MySQL, MongoDB and Redis, direct or through an SSH tunnel. Browse rows, follow
          foreign keys and map the whole schema. Read-only unless you allow writes.
        </p>
      </div>
      <div className="relative">
        <div className="relative overflow-hidden rounded-[32px] bg-glow px-[clamp(20px,4vw,48px)] pt-[clamp(20px,4vw,48px)] pb-[clamp(70px,9vw,100px)] [box-shadow:0_40px_100px_rgba(0,0,0,0.45)]">
          <div className="max-w-[900px] overflow-hidden rounded-[14px] border-[0.5px] border-white/22 bg-[rgba(22,19,23,0.92)] [background-image:radial-gradient(500px_300px_at_90%_0%,rgba(255,122,47,0.12),transparent_70%)] [box-shadow:0_0_0_0.5px_rgba(0,0,0,0.6),0_30px_70px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-[40px] backdrop-saturate-[150%]">
            <div className="relative flex h-[38px] items-center gap-2 border-b border-b-white/6 px-3.5 py-0">
              <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
              <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
              <span className="h-3 w-3 rounded-full bg-[#28C840]" />
              <span className="absolute left-1/2 [transform:translateX(-50%)] text-[13px] font-semibold whitespace-nowrap text-foreground/70 lte-760:hidden">
                Stackroost — Databases
              </span>
            </div>
            <div className="flex min-h-[320px] flex-wrap">
              <div className="flex flex-[0_0_210px] flex-col gap-0.5 border-r border-r-white/6 bg-[rgba(10,9,11,0.35)] px-2.5 py-3.5 font-mono text-[12px] text-muted-foreground lte-760:hidden">
                <div className="mb-1.5 flex items-center gap-2 rounded-[12px] bg-white/8 px-2.5 py-2 [font-family:Outfit,sans-serif] text-[13px] text-foreground">
                  <span className="rounded-[6px] bg-white/8 px-[5px] py-0.5 font-mono text-[10px] text-muted-foreground">
                    PG
                  </span>
                  app-dev
                  <span className="ml-auto">
                    <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                      Read-only
                    </span>
                  </span>
                </div>
                <div className="flex justify-between px-2.5 py-[7px]">
                  <span>accounts</span>
                  <span>1.2k</span>
                </div>
                <div className="flex justify-between rounded-[10px] bg-ember/16 px-2.5 py-[7px] text-ember-light">
                  <span>orders</span>
                  <span>48k</span>
                </div>
                <div className="flex justify-between px-2.5 py-[7px]">
                  <span>order_items</span>
                  <span>131k</span>
                </div>
                <div className="flex justify-between px-2.5 py-[7px]">
                  <span>products</span>
                  <span>860</span>
                </div>
                <div className="flex justify-between px-2.5 py-[7px]">
                  <span>payments</span>
                  <span>47k</span>
                </div>
                <div className="flex justify-between px-2.5 py-[7px]">
                  <span>refunds</span>
                  <span>2.1k</span>
                </div>
              </div>
              <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3 px-5 py-4.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[22px] font-semibold tracking-[-0.02em]">orders</span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    ≈ 48,210 rows · links 2 out, 1 in
                  </span>
                  <span className="ml-auto flex gap-0.5 rounded-full bg-white/5 p-[3px] text-[12px]">
                    <span className="rounded-full bg-foreground px-3 py-[5px] font-medium text-ink">
                      Documents
                    </span>
                    <span className="px-3 py-[5px] text-muted-foreground">Schema</span>
                    <span className="px-3 py-[5px] text-muted-foreground">Relations</span>
                  </span>
                </div>
                <div className="overflow-x-auto rounded-[14px] border border-white/8">
                  <table className="w-full min-w-[480px] border-collapse text-left font-mono text-[12px]">
                    <thead>
                      <tr className="border-b border-b-white/8 text-muted-foreground">
                        <th className="px-3.5 py-2.5 font-medium">id</th>
                        <th className="px-3.5 py-2.5 font-medium">account_id</th>
                        <th className="px-3.5 py-2.5 font-medium">status</th>
                        <th className="px-3.5 py-2.5 font-medium">total</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-b-white/5">
                        <td className="px-3.5 py-2.5 text-[#7CC4FF]">10482</td>
                        <td className="px-3.5 py-2.5">
                          311 <span className="text-ember-light">→ accounts</span>
                        </td>
                        <td className="px-3.5 py-2.5">paid</td>
                        <td className="px-3.5 py-2.5">84.00</td>
                      </tr>
                      <tr className="border-b border-b-white/5 bg-white/4">
                        <td className="px-3.5 py-2.5 text-[#7CC4FF]">10483</td>
                        <td className="px-3.5 py-2.5">
                          207 <span className="text-ember-light">→ accounts</span>
                        </td>
                        <td className="px-3.5 py-2.5">refunded</td>
                        <td className="px-3.5 py-2.5">19.50</td>
                      </tr>
                      <tr className="border-b border-b-white/5">
                        <td className="px-3.5 py-2.5 text-[#7CC4FF]">10484</td>
                        <td className="px-3.5 py-2.5">
                          311 <span className="text-ember-light">→ accounts</span>
                        </td>
                        <td className="px-3.5 py-2.5">pending</td>
                        <td className="px-3.5 py-2.5">240.00</td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2.5 text-[#7CC4FF]">10485</td>
                        <td className="px-3.5 py-2.5">
                          118 <span className="text-ember-light">→ accounts</span>
                        </td>
                        <td className="px-3.5 py-2.5">paid</td>
                        <td className="px-3.5 py-2.5">12.00</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center gap-2.5 rounded-[12px] bg-[rgba(247,198,75,0.14)] px-3.5 py-2.5 text-[13px] text-[#F7C64B]">
                  Worth a look: 3 foreign keys have no index.
                </div>
              </div>
            </div>
          </div>
          <div className="absolute right-[clamp(16px,4%,48px)] bottom-[clamp(16px,5%,48px)] h-[210px] w-[330px] overflow-hidden rounded-[16px] border-[0.5px] border-white/22 bg-[rgba(22,19,23,0.96)] [box-shadow:0_30px_70px_rgba(0,0,0,0.55)] lte-760:hidden">
            <div className="flex h-[30px] items-center gap-1.5 border-b border-b-white/6 px-3 py-0 text-[11px] text-muted-foreground">
              <span className="h-[9px] w-[9px] rounded-full bg-[#FF5F57]" />
              <span className="h-[9px] w-[9px] rounded-full bg-[#FEBC2E]" />
              <span className="h-[9px] w-[9px] rounded-full bg-[#28C840]" />
              <span className="ml-2">Diagram · app-dev</span>
            </div>
            <div className="absolute top-19.5 left-34 h-[2px] w-[46px] bg-ember" />
            <div className="absolute top-28 left-74 h-0 w-0" />
            <div className="absolute top-29.5 left-45.5 h-[2px] w-[30px] bg-ember/60" />
            <div className="absolute top-12.5 left-2 w-32 rounded-[10px] border-[0.5px] border-white/20 bg-[#1E1C20] pb-[5px] font-mono text-[10px]">
              <div className="border-b border-b-white/8 px-2.5 py-1.5 font-medium text-foreground">
                accounts
              </div>
              <div className="px-2.5 py-[3px] text-muted-foreground">id PK</div>
              <div className="px-2.5 py-[3px] text-muted-foreground">email UK</div>
            </div>
            <div className="absolute top-12.5 left-45.5 w-32 rounded-[10px] border border-ember bg-[#1E1C20] pb-[5px] font-mono text-[10px] [box-shadow:0_0_0_4px_rgba(255,122,47,0.22)]">
              <div className="border-b border-b-white/8 px-2.5 py-1.5 font-medium text-foreground">
                orders
              </div>
              <div className="px-2.5 py-[3px] text-muted-foreground">id PK</div>
              <div className="px-2.5 py-[3px] text-muted-foreground">account_id FK</div>
            </div>
            <div className="absolute top-33.5 left-24 w-32 rounded-[10px] border-[0.5px] border-white/20 bg-[#1E1C20] pb-[5px] font-mono text-[10px]">
              <div className="border-b border-b-white/8 px-2.5 py-1.5 font-medium text-foreground">
                order_items
              </div>
              <div className="px-2.5 py-[3px] text-muted-foreground">order_id FK</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

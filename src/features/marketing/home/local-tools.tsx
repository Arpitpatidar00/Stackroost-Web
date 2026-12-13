export function HomeLocalTools() {
  return (
    <section className="mx-auto my-0 max-w-[1200px] px-6 pt-0 pb-24">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-5">
        <div className="flex min-h-[280px] flex-col gap-4 rounded-[28px] bg-ember p-7 text-[#1A0F08]">
          <span className="text-[15px] font-medium">Doctor</span>
          <span className="text-[34px] leading-[1.1] font-semibold tracking-[-0.02em]">
            A read-only check of your Mac's health.
          </span>
          <span className="text-[16px] leading-[1.5]">
            System, VS Code, browser, disk and startup items, scanned in one pass. It tells you what
            it found and changes nothing.
          </span>
          <span className="mt-auto flex flex-wrap gap-2 text-[13px] font-medium">
            <span className="rounded-full bg-[rgba(26,15,8,0.12)] px-3 py-1.5">
              Memory pressure
            </span>
            <span className="rounded-full bg-[rgba(26,15,8,0.12)] px-3 py-1.5">Orphan caches</span>
            <span className="rounded-full bg-[rgba(26,15,8,0.12)] px-3 py-1.5">Launch agents</span>
          </span>
        </div>
        <div className="flex min-h-[280px] flex-col gap-3.5 rounded-[28px] p-7 glass">
          <span className="text-[15px] font-medium text-muted-foreground">Storage</span>
          <span className="text-[30px] leading-[1.15] font-semibold tracking-[-0.02em]">
            See what is safe to clean.
          </span>
          <div className="mt-auto flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[14px]">
                <span>Developer caches</span>
                <span className="font-mono text-muted-foreground">21.1 GB</span>
              </div>
              <div className="h-[6px] rounded-full bg-white/5">
                <div className="h-[6px] w-[72%] rounded-full bg-ember" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[14px]">
                <span>Simulators & AVDs</span>
                <span className="font-mono text-muted-foreground">9.4 GB</span>
              </div>
              <div className="h-[6px] rounded-full bg-white/5">
                <div className="h-[6px] w-[38%] rounded-full bg-foreground" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[14px]">
                <span>Swap</span>
                <span className="font-mono text-muted-foreground">7.0 GB</span>
              </div>
              <div className="h-[6px] rounded-full bg-white/5">
                <div className="h-[6px] w-[28%] rounded-full bg-foreground" />
              </div>
            </div>
          </div>
        </div>
        <div className="flex min-h-[280px] flex-col gap-3.5 rounded-[28px] p-7 glass">
          <span className="text-[15px] font-medium text-muted-foreground">Ports</span>
          <span className="text-[30px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Find out who took :3000.
          </span>
          <div className="mt-auto flex flex-col gap-2 font-mono text-[13px]">
            <div className="flex justify-between rounded-[16px] bg-white/5 px-3.5 py-2.5">
              <span>:3000</span>
              <span className="text-muted-foreground">node · PID 48213</span>
            </div>
            <div className="flex justify-between rounded-[16px] bg-white/5 px-3.5 py-2.5">
              <span>:5432</span>
              <span className="text-muted-foreground">postgres</span>
            </div>
            <div className="flex justify-between rounded-[16px] bg-white/5 px-3.5 py-2.5">
              <span>:8080</span>
              <span className="text-muted-foreground">docker-proxy</span>
            </div>
          </div>
        </div>
        <div className="flex min-h-[250px] flex-col gap-3.5 rounded-[28px] p-7 glass">
          <span className="text-[15px] font-medium text-muted-foreground">Containers</span>
          <span className="text-[30px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Compose stacks without the CLI.
          </span>
          <span className="text-[16px] leading-[1.5] text-muted-foreground">
            Start, stop and read logs for every container and compose project. Each action is
            confirmed and journaled.
          </span>
        </div>
        <div className="flex min-h-[250px] flex-col gap-4 rounded-[28px] bg-[#D9F26B] p-8 text-ink">
          <span className="text-[15px] font-medium">Packages</span>
          <span className="text-[30px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Homebrew, handled.
          </span>
          <span className="text-[16px] leading-[1.5]">
            See every formula and cask, what's outdated and what's taking space. Install and remove
            with a confirm.
          </span>
        </div>
        <div className="flex min-h-[250px] flex-col gap-3.5 rounded-[28px] p-7 glass">
          <span className="text-[15px] font-medium text-muted-foreground">
            Claude Chats and Terminal
          </span>
          <span className="text-[30px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Your Claude Code chats and a terminal, a keystroke away.
          </span>
          <span className="mt-auto font-mono text-[13px] text-muted-foreground">
            Up to 8 terminal tabs · opens from a service, host or container
          </span>
        </div>
      </div>
    </section>
  );
}

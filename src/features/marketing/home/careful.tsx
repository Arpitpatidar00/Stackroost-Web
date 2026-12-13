export function HomeCareful() {
  return (
    <section className="mx-auto my-0 max-w-[1200px] px-6 pt-0 pb-24">
      <div className="flex flex-col gap-9 rounded-[36px] bg-foreground [background-image:radial-gradient(700px_400px_at_100%_0%,rgba(226,96,15,0.16),transparent_70%)] bg-no-repeat p-[clamp(28px,5vw,64px)] text-[#0C0C0E]">
        <div className="flex flex-wrap items-end gap-x-16 gap-y-6">
          <div className="flex flex-[1_1_460px] flex-col gap-4">
            <p className="m-0 text-[17px] font-medium text-[#9C3D08]">Built to be careful</p>
            <h2 className="m-0 text-[length:clamp(36px,5vw,64px)] leading-[1.04] font-semibold tracking-[-0.035em]">
              Read-only until you say otherwise.
            </h2>
          </div>
          <p className="m-0 flex-[1_1_340px] text-[19px] leading-[1.55] text-[#5A5860]">
            Stackroost looks before it touches. Every change is a button you press, confirmed in a
            native macOS sheet, and anything destructive looks destructive.
          </p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4">
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-white px-5.5 py-5 [box-shadow:0_1px_0_rgba(12,12,14,0.06),0_10px_30px_rgba(12,12,14,0.06)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(226,96,15,0.12)] text-[#9C3D08]">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <span className="text-[18px] font-semibold tracking-[-0.01em]">
              Passwords in Keychain
            </span>
            <span className="text-[15px] leading-[1.5] text-[#5A5860]">
              Database and server secrets never sit in a plain file.
            </span>
          </div>
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-white px-5.5 py-5 [box-shadow:0_1px_0_rgba(12,12,14,0.06),0_10px_30px_rgba(12,12,14,0.06)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(226,96,15,0.12)] text-[#9C3D08]">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
                <circle cx="16.5" cy="7.5" r=".5" />
              </svg>
            </span>
            <span className="text-[18px] font-semibold tracking-[-0.01em]">Your own SSH keys</span>
            <span className="text-[15px] leading-[1.5] text-[#5A5860]">
              No agent on your servers. Connect is always your click.
            </span>
          </div>
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-white px-5.5 py-5 [box-shadow:0_1px_0_rgba(12,12,14,0.06),0_10px_30px_rgba(12,12,14,0.06)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(226,96,15,0.12)] text-[#9C3D08]">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
              </svg>
            </span>
            <span className="text-[18px] font-semibold tracking-[-0.01em]">Read-only queries</span>
            <span className="text-[15px] leading-[1.5] text-[#5A5860]">
              Writes stay off until you turn them on for one connection.
            </span>
          </div>
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-white px-5.5 py-5 [box-shadow:0_1px_0_rgba(12,12,14,0.06),0_10px_30px_rgba(12,12,14,0.06)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(226,96,15,0.12)] text-[#9C3D08]">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </span>
            <span className="text-[18px] font-semibold tracking-[-0.01em]">
              See before you clean
            </span>
            <span className="text-[15px] leading-[1.5] text-[#5A5860]">
              Every cleanup lists what it removes, and how much, first.
            </span>
          </div>
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-white px-5.5 py-5 [box-shadow:0_1px_0_rgba(12,12,14,0.06),0_10px_30px_rgba(12,12,14,0.06)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(226,96,15,0.12)] text-[#9C3D08]">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 7V4h16v3" />
                <path d="M9 20h6" />
                <path d="M12 4v16" />
              </svg>
            </span>
            <span className="text-[18px] font-semibold tracking-[-0.01em]">
              Typed-name prod confirm
            </span>
            <span className="text-[15px] leading-[1.5] text-[#5A5860]">
              Restart on prod only after you type the host's name.
            </span>
          </div>
          <div className="flex flex-col gap-2.5 rounded-[22px] bg-white px-5.5 py-5 [box-shadow:0_1px_0_rgba(12,12,14,0.06),0_10px_30px_rgba(12,12,14,0.06)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(226,96,15,0.12)] text-[#9C3D08]">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M8 6h13" />
                <path d="M8 12h13" />
                <path d="M8 18h13" />
                <path d="M3 6h.01" />
                <path d="M3 12h.01" />
                <path d="M3 18h.01" />
              </svg>
            </span>
            <span className="text-[18px] font-semibold tracking-[-0.01em]">
              Everything journaled
            </span>
            <span className="text-[15px] leading-[1.5] text-[#5A5860]">
              A history of every change the app made, on your Mac.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

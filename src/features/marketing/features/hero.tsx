import { FeatureSection, sectionHref } from '@/lib/routes';

export function FeaturesHero() {
  return (
    <section className="mx-auto my-0 flex max-w-[1200px] flex-col items-center gap-5 px-6 pt-20 pb-16 text-center">
      <p className="m-0 text-[20px] font-medium">Features</p>
      <h1 className="m-0 max-w-[960px] text-[length:clamp(44px,7vw,84px)] leading-[1.02] font-semibold tracking-[-0.035em]">
        Every module.
        <br />
        One quiet window.
      </h1>
      <p className="m-0 max-w-[680px] text-[20px] leading-[1.5] text-muted-foreground">
        Twenty-one modules for the whole developer Mac. Turn on only what you use; the rest stays
        out of the way.
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2.5">
        <a
          href={sectionHref(FeatureSection.Local)}
          className="inline-flex h-11 items-center gap-2.5 rounded-full border border-white/10 bg-white/6 px-[18px] text-[15px] text-foreground hover:bg-white/11 hover:text-foreground"
        >
          <span className="font-mono text-ember-light">01</span>Local development
          <span className="font-mono text-muted-foreground">7</span>
        </a>
        <a
          href={sectionHref(FeatureSection.CloudGroup)}
          className="inline-flex h-11 items-center gap-2.5 rounded-full border border-white/10 bg-white/6 px-[18px] text-[15px] text-foreground hover:bg-white/11 hover:text-foreground"
        >
          <span className="font-mono text-ember-light">02</span>Servers and cloud
          <span className="font-mono text-muted-foreground">5</span>
        </a>
        <a
          href={sectionHref(FeatureSection.MacGroup)}
          className="inline-flex h-11 items-center gap-2.5 rounded-full border border-white/10 bg-white/6 px-[18px] text-[15px] text-foreground hover:bg-white/11 hover:text-foreground"
        >
          <span className="font-mono text-ember-light">03</span>Your Mac
          <span className="font-mono text-muted-foreground">4</span>
        </a>
        <a
          href={sectionHref(FeatureSection.ToolsGroup)}
          className="inline-flex h-11 items-center gap-2.5 rounded-full border border-white/10 bg-white/6 px-[18px] text-[15px] text-foreground hover:bg-white/11 hover:text-foreground"
        >
          <span className="font-mono text-ember-light">04</span>Tools
          <span className="font-mono text-muted-foreground">5</span>
        </a>
        <a
          href={sectionHref(FeatureSection.MenuBar)}
          className="inline-flex h-11 items-center gap-2.5 rounded-full border border-white/10 bg-white/6 px-[18px] text-[15px] text-foreground hover:bg-white/11 hover:text-foreground"
        >
          <span className="font-mono text-ember-light">05</span>Menu bar
          <span className="font-mono text-muted-foreground" />
        </a>
      </div>
    </section>
  );
}

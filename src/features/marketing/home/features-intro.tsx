import Link from 'next/link';
import { FeatureSection, HomeSection, Routes, routeTo } from '@/lib/routes';

export function HomeFeaturesIntro() {
  return (
    <section id={HomeSection.Features} className="mx-auto my-0 max-w-[1200px] scroll-mt-[96px] px-6 pt-0 pb-10">
      <p className="mx-0 mt-0 mb-3 text-[17px] font-medium text-ember-light">Services</p>
      <h2 className="mx-0 mt-0 mb-5 max-w-[820px] text-[length:clamp(36px,5vw,64px)] leading-[1.05] font-semibold tracking-[-0.03em]">
        Start the stack.
        <br />
        Stop guessing what's running.
      </h2>
      <p className="mx-0 mt-0 mb-4 max-w-[720px] text-[19px] leading-[1.55] text-muted-foreground">
        Every Homebrew service, its port, memory and uptime on one screen. Group the ones a project
        needs into a workspace and start them together. Logs and a CLI are one click away.
      </p>
      <Link href={routeTo(Routes.Features, FeatureSection.Services)} className="text-[17px]">
        Learn more about Services ›
      </Link>
    </section>
  );
}

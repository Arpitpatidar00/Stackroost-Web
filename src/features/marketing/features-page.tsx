import { HashScroll } from './hash-scroll';
import { FeaturesClosingCta } from './features/closing-cta';
import { FeaturesCloud } from './features/cloud';
import { FeaturesHero } from './features/hero';
import { FeaturesLocal } from './features/local';
import { FeaturesMac } from './features/mac';
import { FeaturesMenuBar } from './features/menu-bar';
import { FeaturesTools } from './features/tools';

/** `/features`: every module, grouped as on the design canvas. */
export function FeaturesPage() {
  return (
    <HashScroll>
      <FeaturesHero />
      <FeaturesLocal />
      <FeaturesCloud />
      <FeaturesMac />
      <FeaturesTools />
      <FeaturesMenuBar />
      <FeaturesClosingCta />
    </HashScroll>
  );
}

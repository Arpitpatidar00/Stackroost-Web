import { HashScroll } from './hash-scroll';
import { HomeAppPreview } from './home/app-preview';
import { HomeCareful } from './home/careful';
import { HomeClosingCta } from './home/closing-cta';
import { HomeDatabases } from './home/databases';
import { HomeFeaturesIntro } from './home/features-intro';
import { HomeHero } from './home/hero';
import { HomeKeyboard } from './home/keyboard';
import { HomeLocalTools } from './home/local-tools';
import { HomeModules } from './home/modules';
import { HomeResources } from './home/resources';
import { HomeServers } from './home/servers';

/** `/`: the landing page, section by section as designed. */
export function HomePage() {
  return (
    <HashScroll>
      <HomeHero />
      <HomeAppPreview />
      <HomeFeaturesIntro />
      <HomeLocalTools />
      <HomeServers />
      <HomeDatabases />
      <HomeCareful />
      <HomeKeyboard />
      <HomeModules />
      <HomeResources />
      <HomeClosingCta />
    </HashScroll>
  );
}

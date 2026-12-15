import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Container, Eyebrow, SectionHeading } from '@/components/shared/page';
import { config } from '@/lib/config';

const FAQ: [string, string][] = [
  [
    'How do I activate Stackroost?',
    'Subscribe here and we email you a licence key. Paste it in Stackroost › Settings › License. The app checks your plan offline and renews it in the background.',
  ],
  [
    'Can I move my licence to another Mac?',
    'Yes. Deactivate the old Mac from the app or from your account to free its seat, then activate the new one.',
  ],
  [
    'What happens if my subscription ends?',
    'Modules your plan no longer covers turn off. Your settings and data stay on your Mac for when you come back.',
  ],
  [
    'Does Stackroost send my data anywhere?',
    'No. Passwords stay in your Keychain and Stackroost talks to your servers and databases directly from your Mac. On its own it only checks your licence and looks for updates.',
  ],
  [
    'Can it change things on my servers by accident?',
    "No action runs without a click, and prod actions ask you to type the host's name first.",
  ],
  ['Which Macs are supported?', `macOS 11 or later, on ${config.supportedMacs}.`],
];

const FREE_ACTIVATE =
  'Sign in and we email you a licence key. Paste it in Stackroost › Settings › License. The app checks your plan offline and renews it in the background.';

/** Questions before subscribing (or, in the free launch, starting); the first one starts open. */
export function Faq({ free }: { free: boolean }) {
  return (
    <Container asChild>
      <section id="faq" className="pb-24">
        <div className="mb-7 flex flex-col gap-3.5">
          <Eyebrow>Questions</Eyebrow>
          <SectionHeading>{free ? 'Before you start.' : 'Before you subscribe.'}</SectionHeading>
        </div>
        <Accordion
          type="multiple"
          defaultValue={[FAQ[0]![0]]}
          className="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] items-start gap-3.5"
        >
          {FAQ.map(([q, a], i) => (
            <AccordionItem key={q} value={q} className="rounded-[22px] panel px-[22px] py-5">
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionContent>
                <p className="mt-3 mb-0 text-[15px] leading-[1.55] text-muted-foreground">
                  {free && i === 0 ? FREE_ACTIVATE : a}
                </p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </Container>
  );
}

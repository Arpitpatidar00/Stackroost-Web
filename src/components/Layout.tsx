import type { ReactNode } from 'react';

const HOME_GLOW =
  'radial-gradient(900px 600px at 85% -5%, rgba(255, 122, 47, 0.16), transparent 70%), radial-gradient(800px 600px at 0% 40%, rgba(196, 178, 166, 0.08), transparent 70%)';
const PAGE_GLOW =
  'radial-gradient(900px 600px at 85% -2%, rgba(255, 122, 47, 0.16), transparent 70%)';

/** The design's page canvas: warm ember glow top-right; the home page adds a cool glow left. */
export function Canvas({ home, children }: { home: boolean; children: ReactNode }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        fontFamily: "'Outfit Variable', Outfit, ui-sans-serif, system-ui, sans-serif",
        color: '#F4F1EC',
        backgroundColor: '#141215',
        backgroundImage: home ? HOME_GLOW : PAGE_GLOW,
        backgroundRepeat: 'no-repeat',
      }}
    >
      {children}
    </div>
  );
}

import type { Catalogue } from './types';

type CheckoutConfig = NonNullable<Catalogue['checkout']>;

interface PaddleGlobal {
  Environment: { set(env: string): void };
  Initialize(opts: { token: string }): void;
  Checkout: { open(opts: { transactionId: string; settings?: Record<string, unknown> }): void };
}

let ready: Promise<PaddleGlobal> | null = null;

/** Loads Paddle.js v2 once (only when someone subscribes), initialised for the API's environment. */
function loadPaddle(checkout: CheckoutConfig): Promise<PaddleGlobal> {
  return (ready ??= new Promise<PaddleGlobal>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    script.async = true;
    script.onload = () => {
      const paddle = (window as unknown as { Paddle?: PaddleGlobal }).Paddle;
      if (!paddle) return reject(new Error('Paddle.js did not load'));
      if (checkout.environment === 'sandbox') paddle.Environment.set('sandbox');
      paddle.Initialize({ token: checkout.clientToken });
      resolve(paddle);
    };
    script.onerror = () => {
      ready = null;
      reject(new Error('Paddle.js could not be loaded'));
    };
    document.head.appendChild(script);
  }));
}

/** Opens Paddle's checkout for a server-created transaction (bound to the signed-in account). */
export async function openCheckout(checkout: Catalogue['checkout'], transactionId: string) {
  if (!checkout) throw new Error('Checkout is off');
  const paddle = await loadPaddle(checkout);
  paddle.Checkout.open({
    transactionId,
    settings: { successUrl: `${location.origin}/account?welcome=1` },
  });
}

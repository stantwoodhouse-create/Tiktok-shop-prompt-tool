import Stripe from "stripe";

let _stripe: Stripe | null = null;

function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder", {
      apiVersion: "2026-05-27.dahlia",
    });
  }
  return _stripe;
}

export const stripe: Stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    return (getStripe() as unknown as Record<string | symbol, unknown>)[prop];
  },
});

export async function createPaymentLink(opts: {
  name: string;
  description: string;
  priceCents: number;
  opportunityId: string;
}): Promise<string> {
  const product = await stripe.products.create({
    name: opts.name,
    description: opts.description,
  });

  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: opts.priceCents,
    currency: "usd",
  });

  const link = await stripe.paymentLinks.create({
    line_items: [{ price: price.id, quantity: 1 }],
    metadata: { opportunityId: opts.opportunityId },
  });

  return link.url;
}

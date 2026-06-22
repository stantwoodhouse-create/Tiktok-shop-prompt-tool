import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import type Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature ?? "",
      process.env.STRIPE_WEBHOOK_SECRET ?? ""
    );
  } catch (err: unknown) {
    return NextResponse.json({ error: `Invalid signature: ${(err as Error).message}` }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    await prisma.earning.create({
      data: {
        opportunityId: session.metadata?.opportunityId,
        source: "stripe",
        amountCents: session.amount_total ?? 0,
        currency: session.currency ?? "usd",
        stripePaymentId: session.payment_intent as string | undefined,
      },
    });
  }

  return NextResponse.json({ received: true });
}

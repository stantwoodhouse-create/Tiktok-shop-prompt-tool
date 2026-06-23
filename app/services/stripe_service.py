import os

import stripe


def _client():
    stripe.api_key = os.environ.get("STRIPE_SECRET_KEY")
    if not stripe.api_key:
        raise RuntimeError("STRIPE_SECRET_KEY is not set in the environment.")
    return stripe


def create_payment_link(business_name: str, kind: str, amount_gbp: int = 200):
    """kind is 'deposit' or 'completion'."""
    client = _client()

    product = client.Product.create(name=f"{business_name} website — {kind} (£{amount_gbp})")
    price = client.Price.create(
        product=product.id,
        unit_amount=amount_gbp * 100,
        currency="gbp",
    )
    link = client.PaymentLink.create(
        line_items=[{"price": price.id, "quantity": 1}],
    )
    return link.url


def create_deposit_and_completion_links(business_name: str, amount_gbp: int = 200):
    deposit_url = create_payment_link(business_name, "deposit", amount_gbp)
    completion_url = create_payment_link(business_name, "completion", amount_gbp)
    return deposit_url, completion_url

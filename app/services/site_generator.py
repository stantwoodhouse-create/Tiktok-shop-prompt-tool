import os
import re
from datetime import datetime

from jinja2 import Environment, FileSystemLoader

from app.services.unsplash import get_photos_for_trade

TRADE_LABELS = {
    "pressure_washing": "Pressure Washing",
    "landscaping": "Landscaping",
    "cleaning": "Cleaning Services",
    "plumbing": "Plumbing",
    "electrician": "Electrical Services",
    "other": "Local Services",
}

TRADE_SERVICES = {
    "pressure_washing": ["Driveway Cleaning", "Patio & Decking", "Render & Roof Cleaning"],
    "landscaping": ["Garden Design", "Lawn Care", "Hedge & Tree Trimming"],
    "cleaning": ["Domestic Cleaning", "End of Tenancy", "Office Cleaning"],
    "plumbing": ["Emergency Call-Outs", "Boiler Repairs", "Bathroom Installs"],
    "electrician": ["Rewiring", "Fault Finding", "EV Charger Installs"],
    "other": ["Service One", "Service Two", "Service Three"],
}

TEMPLATE_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "site_templates")


def slugify(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return slug or "business"


def generate_site(*, business_name, trade, location, phone, email, output_root):
    trade = trade if trade in TRADE_LABELS else "other"
    trade_label = TRADE_LABELS[trade]
    services = TRADE_SERVICES[trade]
    photos = get_photos_for_trade(trade, count=4)

    env = Environment(loader=FileSystemLoader(TEMPLATE_DIR))
    template = env.get_template("index.html")

    html = template.render(
        business_name=business_name,
        trade_label=trade_label,
        location=location or "your area",
        phone=phone or "Contact us",
        email=email or "info@example.com",
        services=services,
        photos=photos,
        headline=f"{business_name} — Trusted {trade_label} in {location or 'Your Area'}",
        tagline=f"Fast, reliable {trade_label.lower()} you can count on.",
        about_text=(
            f"{business_name} provides professional {trade_label.lower()} to homes and "
            f"businesses across {location or 'the local area'}. We pride ourselves on "
            f"quality workmanship, punctuality, and friendly service."
        ),
        year=datetime.now().year,
    )

    with open(os.path.join(TEMPLATE_DIR, "style.css"), "r", encoding="utf-8") as f:
        css = f.read()

    slug = f"{slugify(business_name)}"
    site_dir = os.path.join(output_root, slug)
    os.makedirs(site_dir, exist_ok=True)

    with open(os.path.join(site_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    with open(os.path.join(site_dir, "style.css"), "w", encoding="utf-8") as f:
        f.write(css)

    return slug, site_dir

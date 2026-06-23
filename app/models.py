from datetime import datetime

from app.extensions import db

CRM_STATUSES = [
    "new",
    "messaged",
    "demo_sent",
    "deposit_paid",
    "completed",
    "final_paid",
]

TRADES = [
    "pressure_washing",
    "landscaping",
    "cleaning",
    "plumbing",
    "electrician",
    "other",
]


class Lead(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    location = db.Column(db.String(200))
    trade = db.Column(db.String(50), default="other")
    facebook_link = db.Column(db.String(500))
    phone = db.Column(db.String(50))
    email = db.Column(db.String(200))
    notes = db.Column(db.Text)

    website_checked = db.Column(db.Boolean, default=False)
    has_website = db.Column(db.Boolean, nullable=True)
    website_check_result = db.Column(db.String(500))

    crm_status = db.Column(db.String(50), default="new")

    preview_url = db.Column(db.String(500))
    generated_site_slug = db.Column(db.String(200))

    deposit_payment_link = db.Column(db.String(500))
    completion_payment_link = db.Column(db.String(500))

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "location": self.location,
            "trade": self.trade,
            "facebook_link": self.facebook_link,
            "phone": self.phone,
            "email": self.email,
            "has_website": self.has_website,
            "crm_status": self.crm_status,
            "preview_url": self.preview_url,
            "deposit_payment_link": self.deposit_payment_link,
            "completion_payment_link": self.completion_payment_link,
        }

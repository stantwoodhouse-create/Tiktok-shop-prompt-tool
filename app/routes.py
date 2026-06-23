from flask import Blueprint, current_app, jsonify, redirect, render_template, request, url_for

from app.extensions import db
from app.models import CRM_STATUSES, Lead, TRADES
from app.services.google_check import business_has_website
from app.services.site_generator import generate_site
from app.services.stripe_service import create_deposit_and_completion_links
from app.services.vercel_deploy import deploy_site

bp = Blueprint("main", __name__)


@bp.route("/")
def dashboard():
    todays_no_website = (
        Lead.query.filter_by(has_website=False)
        .order_by(Lead.created_at.desc())
        .limit(20)
        .all()
    )
    all_leads = Lead.query.order_by(Lead.created_at.desc()).all()
    return render_template(
        "dashboard.html",
        todays_no_website=todays_no_website,
        all_leads=all_leads,
        statuses=CRM_STATUSES,
    )


@bp.route("/leads/import", methods=["GET", "POST"])
def import_leads():
    if request.method == "POST":
        raw = request.form.get("bulk_text", "")
        default_trade = request.form.get("default_trade", "other")
        created = 0
        for line in raw.splitlines():
            line = line.strip()
            if not line:
                continue
            parts = [p.strip() for p in line.split("|")]
            name = parts[0] if len(parts) > 0 else ""
            trade = parts[1] if len(parts) > 1 and parts[1] in TRADES else default_trade
            location = parts[2] if len(parts) > 2 else ""
            fb_link = parts[3] if len(parts) > 3 else ""
            if not name:
                continue
            lead = Lead(name=name, trade=trade, location=location, facebook_link=fb_link)
            db.session.add(lead)
            created += 1
        db.session.commit()
        return redirect(url_for("main.dashboard", imported=created))
    return render_template("import_leads.html", trades=TRADES)


@bp.route("/leads/<int:lead_id>/check-website", methods=["POST"])
def check_website(lead_id):
    lead = Lead.query.get_or_404(lead_id)
    has_site, detail = business_has_website(lead.name, lead.location or "")
    lead.website_checked = True
    lead.has_website = has_site
    lead.website_check_result = detail
    db.session.commit()
    return jsonify(lead.to_dict())


@bp.route("/leads/check-all", methods=["POST"])
def check_all_websites():
    unchecked = Lead.query.filter_by(website_checked=False).all()
    for lead in unchecked:
        has_site, detail = business_has_website(lead.name, lead.location or "")
        lead.website_checked = True
        lead.has_website = has_site
        lead.website_check_result = detail
    db.session.commit()
    return redirect(url_for("main.dashboard"))


@bp.route("/leads/<int:lead_id>/status", methods=["POST"])
def update_status(lead_id):
    lead = Lead.query.get_or_404(lead_id)
    status = request.form.get("status")
    if status in CRM_STATUSES:
        lead.crm_status = status
        db.session.commit()
    return redirect(url_for("main.dashboard"))


@bp.route("/generate", methods=["GET", "POST"])
def generate():
    result = None
    error = None
    if request.method == "POST":
        business_name = request.form.get("business_name", "").strip()
        trade = request.form.get("trade", "other")
        location = request.form.get("location", "").strip()
        phone = request.form.get("phone", "").strip()
        email = request.form.get("email", "").strip()
        lead_id = request.form.get("lead_id")

        if not business_name:
            error = "Business name is required."
        else:
            slug, site_dir = generate_site(
                business_name=business_name,
                trade=trade,
                location=location,
                phone=phone,
                email=email,
                output_root=current_app.config["GENERATED_SITES_DIR"],
            )
            preview_url = None
            deploy_error = None
            try:
                preview_url = deploy_site(site_dir, slug)
            except Exception as exc:  # noqa: BLE001 - surfaced to the UI
                deploy_error = str(exc)

            lead = None
            if lead_id:
                lead = Lead.query.get(int(lead_id))
            if lead is None:
                lead = Lead.query.filter_by(name=business_name).first()
            if lead is None:
                lead = Lead(name=business_name, trade=trade, location=location)
                db.session.add(lead)

            lead.phone = phone or lead.phone
            lead.email = email or lead.email
            lead.generated_site_slug = slug
            if preview_url:
                lead.preview_url = preview_url
                lead.crm_status = "demo_sent" if lead.crm_status == "new" else lead.crm_status
            db.session.commit()

            result = {
                "slug": slug,
                "site_dir": site_dir,
                "preview_url": preview_url,
                "deploy_error": deploy_error,
                "lead_id": lead.id,
            }

    leads = Lead.query.order_by(Lead.created_at.desc()).all()
    return render_template("generate.html", result=result, error=error, trades=TRADES, leads=leads)


@bp.route("/leads/<int:lead_id>/create-payment-links", methods=["POST"])
def create_payment_links(lead_id):
    lead = Lead.query.get_or_404(lead_id)
    try:
        deposit_url, completion_url = create_deposit_and_completion_links(lead.name)
        lead.deposit_payment_link = deposit_url
        lead.completion_payment_link = completion_url
        db.session.commit()
    except Exception as exc:  # noqa: BLE001 - surfaced to the UI
        return redirect(url_for("main.dashboard", payment_error=str(exc)))
    return redirect(url_for("main.dashboard"))

from flask import Blueprint, request, jsonify
from app import db
from app.models.event_model import Event
from app.models.application_model import Application
from app.models.volunteer_model import Volunteer
from flask_jwt_extended import verify_jwt_in_request, get_jwt, jwt_required
from app.routes.auth_routes import admin_required
from app.services.email_services import send_email
from app.models.event_volunteer_match_model import EventVolunteerMatch

admin_bp = Blueprint("admin", __name__)


# GET DASHBOARD STATISTICS
@admin_bp.route("/stats", methods=["GET"])
@jwt_required()
@admin_required
def get_dashboard_stats():
    try:
        total_events = Event.query.filter_by(status="Active").count()
        total_applicants = Application.query.count()
        approved = Application.query.filter_by(status="Approved").count()
        pending = Application.query.filter_by(status="Pending").count()

        return (
            jsonify(
                {
                    "total_events": total_events,
                    "total_applicants": total_applicants,
                    "approved": approved,
                    "pending": pending,
                }
            ),
            200,
        )

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# GET ALL APPLICATIONS
@admin_bp.route("/applications", methods=["GET"])
@jwt_required()
@admin_required
def get_all_applications():
    try:
        status_filter = request.args.get("status")

        query = (
            db.session.query(Application, Volunteer, Event)
            .join(Volunteer, Application.volunteer_id == Volunteer.volunteer_id)
            .join(Event, Application.event_id == Event.event_id)
        )

        if status_filter:
            query = query.filter(Application.status == status_filter)

        applications = query.order_by(Application.applied_at.desc()).all()

        result = []
        for app, volunteer, event in applications:
            result.append(
                {
                    "application_id": app.application_id,
                    "status": app.status,
                    "confirmation_status": app.confirmation_status,
                    "applied_at": (
                        app.applied_at.isoformat() if app.applied_at else None
                    ),
                    "volunteer": {
                        "volunteer_id": volunteer.volunteer_id,
                        "name": volunteer.name,
                        "email": volunteer.email,
                        "phone": volunteer.phone,
                        "skills": (
                            volunteer.skills.split(",") if volunteer.skills else []
                        ),
                        "profile": volunteer.profile,
                    },
                    "event": {
                        "event_id": event.event_id,
                        "title": event.title,
                        "description": event.description,
                        "location": event.location,
                        "event_date": (
                            event.event_date.isoformat() if event.event_date else None
                        ),
                        "event_time": event.event_time,
                        "category": event.category,
                    },
                }
            )

        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# APPROVE/REJECT APPLICATION
@admin_bp.route("/applications/<int:application_id>", methods=["PATCH"])
@jwt_required()
@admin_required
def update_application_status(application_id):
    try:
        data = request.get_json()
        status = data.get("status")

        valid_statuses = ["Approved", "Rejected"]
        if status not in valid_statuses:
            return (
                jsonify(
                    {"message": "Invalid status. Must be 'Approved' or 'Rejected'"}
                ),
                400,
            )

        application = Application.query.get(application_id)

        if not application:
            return jsonify({"message": "Application not found"}), 404

        if application.status != "Pending":
            return jsonify({"message": "Application has already been processed"}), 400

        application.status = status

        if status == "Approved":
            application.confirmation_status = "Pending"

            volunteer = Volunteer.query.get(application.volunteer_id)
            event = Event.query.get(application.event_id)

            if volunteer and event:
                send_email(
                    to=volunteer.email,
                    subject="Application Approved!",
                    body=(
                        f"Hello {volunteer.name},\n\n"
                        f"Congratulations! You have been approved for the event '{event.title}'.\n\n"
                        f"Date: {event.event_date}\n"
                        f"Time: {event.event_time}\n"
                        f"Location: {event.location}\n\n"
                        f"Thank you for volunteering!\n\n"
                        f"Volunexus Team"
                    ),
                )

        db.session.commit()
        return jsonify({"message": f"Application {status.lower()}"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


# GET SINGLE APPLICATION DETAILS
@admin_bp.route("/applications/<int:application_id>", methods=["GET"])
@jwt_required()
@admin_required
def get_application_details(application_id):
    try:
        result = (
            db.session.query(Application, Volunteer, Event)
            .join(Volunteer, Application.volunteer_id == Volunteer.volunteer_id)
            .join(Event, Application.event_id == Event.event_id)
            .filter(Application.application_id == application_id)
            .first()
        )

        if not result:
            return jsonify({"message": "Application not found"}), 404

        app, volunteer, event = result

        return (
            jsonify(
                {
                    "application_id": app.application_id,
                    "status": app.status,
                    "confirmation_status": app.confirmation_status,
                    "applied_at": (
                        app.applied_at.isoformat() if app.applied_at else None
                    ),
                    "volunteer": {
                        "volunteer_id": volunteer.volunteer_id,
                        "name": volunteer.name,
                        "email": volunteer.email,
                        "phone": volunteer.phone,
                        "skills": (
                            volunteer.skills.split(",") if volunteer.skills else []
                        ),
                        "interests": (
                            volunteer.interests.split(",")
                            if volunteer.interests
                            else []
                        ),
                        "availability": volunteer.availability,
                        "profile": volunteer.profile,
                    },
                    "event": {
                        "event_id": event.event_id,
                        "title": event.title,
                        "description": event.description,
                        "location": event.location,
                        "event_date": (
                            event.event_date.isoformat() if event.event_date else None
                        ),
                        "event_time": event.event_time,
                        "category": event.category,
                        "required_skills": event.required_skills,
                    },
                }
            ),
            200,
        )

    except Exception as e:
        return jsonify({"error": str(e)}), 500



# GET VOLUNTEER MATCHES FOR AN EVENT
@admin_bp.route('/events/<int:event_id>/matches', methods=['GET'])
@jwt_required()
@admin_required
def get_event_matches(event_id):
    from app.services.matching import compute_match_score

    event = Event.query.get(event_id)
    if not event:
        return jsonify({'error': 'Event not found'}), 404

    # Recompute scores for ALL volunteers so no one is missing
    all_volunteers = Volunteer.query.all()
    for volunteer in all_volunteers:
        compute_match_score(volunteer, event)

    # Now fetch all match records ordered by score
    matches = (
        db.session.query(EventVolunteerMatch, Volunteer)
        .join(Volunteer, EventVolunteerMatch.volunteer_id == Volunteer.volunteer_id)
        .filter(EventVolunteerMatch.event_id == event_id)
        .order_by(EventVolunteerMatch.match_score.desc())
        .all()
    )

    response = []
    for match, volunteer in matches:
        response.append({
            "volunteer_id": volunteer.volunteer_id,
            "name": volunteer.name,
            "email": volunteer.email,
            "skills": volunteer.skills,
            "availability": volunteer.availability,
            "match_score": match.match_score,
            "keyword_score": match.keyword_score,
            "availability_bonus": match.availability_bonus,
        })

    return jsonify(response), 200

# GET APPLIED VOLUNTEERS RANKING FOR AN EVENT
@admin_bp.route("/events/<int:event_id>/applied-matches", methods=["GET"])
@jwt_required()
@admin_required
def get_event_applied_matches(event_id):
    from app.services.matching import get_applied_ranking

    matches = get_applied_ranking(event_id)

    response = []
    for match in matches:
        volunteer = Volunteer.query.get(match.volunteer_id)

        application = Application.query.filter_by(
            volunteer_id=match.volunteer_id, event_id=event_id
        ).first()

        response.append(
            {
                "volunteer_id": volunteer.volunteer_id,
                "name": volunteer.name,
                "skills": volunteer.skills,
                "availability": volunteer.availability,
                "match_score": match.match_score,
                "keyword_score": match.keyword_score,
                "availability_bonus": match.availability_bonus,
                "application_id": application.application_id if application else None,
                "applied_at": (
                    application.applied_at.isoformat()
                    if application and application.applied_at
                    else None
                ),
                "status": application.status if application else None,
            }
        )

    return jsonify(response), 200


# GREEDY ASSIGNMENT
@admin_bp.route("/events/<int:event_id>/greedy-assign", methods=["POST"])
@jwt_required()
@admin_required
def trigger_greedy_assign(event_id):
    from app.services.matching import greedy_assign

    result = greedy_assign(event_id)

    if "error" in result:
        return jsonify(result), 404

    return jsonify(result), 200


# RECOMPUTE ALL MATCHES
@admin_bp.route("/recompute-matches", methods=["POST"])
def recompute_all():
    from app.services.matching import compute_all_matches

    compute_all_matches()
    return jsonify({"message": "All match scores recomputed"}), 200


# INVITE VOLUNTEER TO EVENT
@admin_bp.route('/invite', methods=['POST', 'OPTIONS'])
def invite_volunteer():
    if request.method == 'OPTIONS':
        return '', 204

    try:
        verify_jwt_in_request()
    except Exception:
        return jsonify({'error': 'Unauthorized'}), 401

    claims = get_jwt()
    if claims.get('role') != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    try:
        from app.models.notification_model import Notification
        from datetime import datetime

        data = request.get_json()
        volunteer_id = data.get('volunteer_id')
        event_id = data.get('event_id')

        if not volunteer_id or not event_id:
            return jsonify({'message': 'volunteer_id and event_id are required'}), 400

        volunteer = Volunteer.query.get(volunteer_id)
        if not volunteer:
            return jsonify({'message': 'Volunteer not found'}), 404

        event = Event.query.get(event_id)
        if not event:
            return jsonify({'message': 'Event not found'}), 404

        # Send invitation email
        send_email(
            to=volunteer.email,
            subject=f"You're Invited to Volunteer: {event.title}",
            body=(
                f"Hello {volunteer.name},\n\n"
                f"We think you'd be a great fit for the following volunteer opportunity!\n\n"
                f"Event: {event.title}\n"
                f"Description: {event.description}\n"
                f"Date: {event.event_date}\n"
                f"Time: {event.event_time}\n"
                f"Location: {event.location}\n"
                f"Category: {event.category}\n\n"
                f"Please log in to Volunexus to apply:\n"
                f"http://localhost:3000/events\n\n"
                f"We hope to see you there!\n\n"
                f"Volunexus Team"
            )
        )

       
        notification = Notification(
            volunteer_id=volunteer_id,
            message=(
                f"You have been invited to volunteer for '{event.title}'. "
                f"Date: {event.event_date}, Time: {event.event_time}, "
                f"Location: {event.location}. "
                f"Please visit the events page to apply!"
            ),
            type='admin_message',
            sender='admin',
            is_read=False,
            status='Unread',
            sent_at=datetime.utcnow(),
            related_application_id=None,
            action_required=True
        )
        db.session.add(notification)
        db.session.commit()

        return jsonify({
            'message': f'Invitation sent to {volunteer.name} successfully!'
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

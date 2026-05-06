
from flask import Blueprint, request, jsonify
from app import db
from app.models.event_model import Event
from app.models.application_model import Application
from app.models.volunteer_model import Volunteer
from app.models.event_volunteer_match_model import EventVolunteerMatch
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from app.routes.auth_routes import admin_required
from app.services.matching import compute_match_score
from datetime import datetime

events_bp = Blueprint('events', __name__)


# GET ALL EVENTS (Public - for volunteers to browse)
@events_bp.route('/', methods=['GET'], strict_slashes=False)
def get_all_events():
    try:
        events = Event.query.all()
        events_data = [event.to_dict() for event in events]
        return jsonify(events_data), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# GET RECOMMENDED EVENTS FOR LOGGED-IN VOLUNTEER
@events_bp.route('/recommended', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_recommended_events():
    try:
        claims = get_jwt()

        # Only volunteers get recommendations
        if claims.get('role') != 'volunteer':
            return jsonify({'error': 'Only volunteers can get recommendations'}), 403

        volunteer_id = int(get_jwt_identity())  # JWT stores volunteer_id directly

        volunteer = Volunteer.query.get(volunteer_id)
        if not volunteer:
            return jsonify({'error': 'Volunteer not found'}), 404

        events = Event.query.all()

        # Recompute match scores fresh for this volunteer
        for event in events:
            compute_match_score(volunteer, event)

        result = []
        for event in events:
            match = EventVolunteerMatch.query.filter_by(
                volunteer_id=volunteer.volunteer_id,
                event_id=event.event_id
            ).first()

            match_score = match.match_score if match else 0
            keyword_score = match.keyword_score if match else 0
            availability_bonus = match.availability_bonus if match else 0

            application = Application.query.filter_by(
                event_id=event.event_id,
                volunteer_id=volunteer.volunteer_id
            ).first()

            approved_count = Application.query.filter_by(
                event_id=event.event_id,
                status='Approved'
            ).count()

            event_dict = event.to_dict()
            event_dict['match_score'] = match_score
            event_dict['keyword_score'] = keyword_score
            event_dict['availability_bonus'] = availability_bonus
            event_dict['is_recommended'] = keyword_score >= 1  # at least 1 skill/interest overlap
            event_dict['already_applied'] = application is not None
            event_dict['application_status'] = application.status if application else None
            event_dict['approved_count'] = approved_count

            result.append(event_dict)

        # Sort: highest match score first, then by date
        result.sort(key=lambda x: (-x['match_score'], str(x.get('event_date', ''))))

        return jsonify(result), 200

    except Exception as e:
        print(f"Recommended events error: {str(e)}")
        return jsonify({'error': str(e)}), 500


# GET SINGLE EVENT
@events_bp.route('/<int:event_id>', methods=['GET'], strict_slashes=False)
def get_event(event_id):
    try:
        event = Event.query.get(event_id)
        if not event:
            return jsonify({'message': 'Event not found'}), 404
        return jsonify(event.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# CREATE EVENT (Admin only)
@events_bp.route('/', methods=['POST'], strict_slashes=False)
@jwt_required()
@admin_required
def create_event():
    try:
        data = request.get_json()
        event_date = datetime.strptime(data['event_date'], '%Y-%m-%d').date()

        new_event = Event(
            title=data['title'],
            description=data['description'],
            event_date=event_date,
            event_time=data['event_time'],
            location=data['location'],
            category=data.get('category'),
            max_volunteers=data['max_volunteers'],
            required_skills=data.get('required_skills', ''),
            urgency=data.get('urgency', 'Normal'),
            created_by=int(get_jwt()['sub']),
            status='Active'
        )

        db.session.add(new_event)
        db.session.commit()

        return jsonify({
            'message': 'Event created successfully',
            'event': new_event.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# UPDATE EVENT (Admin only)
@events_bp.route('/<int:event_id>', methods=['PUT'], strict_slashes=False)
@jwt_required()
@admin_required
def update_event(event_id):
    try:
        event = Event.query.get(event_id)
        if not event:
            return jsonify({'message': 'Event not found'}), 404

        data = request.get_json()
        event.title = data.get('title', event.title)
        event.description = data.get('description', event.description)
        event.location = data.get('location', event.location)
        event.category = data.get('category', event.category)
        event.max_volunteers = data.get('max_volunteers', event.max_volunteers)
        event.required_skills = data.get('required_skills', event.required_skills)
        event.urgency = data.get('urgency', event.urgency)
        event.event_time = data.get('event_time', event.event_time)
        event.status = data.get('status', event.status)

        if 'event_date' in data:
            event.event_date = datetime.strptime(data['event_date'], '%Y-%m-%d').date()

        db.session.commit()

        return jsonify({
            'message': 'Event updated successfully',
            'event': event.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# DELETE EVENT (Admin only)
@events_bp.route('/<int:event_id>', methods=['DELETE'], strict_slashes=False)
@jwt_required()
@admin_required
def delete_event(event_id):
    try:
        event = Event.query.get(event_id)
        if not event:
            return jsonify({'message': 'Event not found'}), 404

        db.session.delete(event)
        db.session.commit()

        return jsonify({'message': 'Event deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@events_bp.route('/list', methods=['GET'])
def get_events_list():
    """Lightweight event list for dropdown"""
    events = Event.query.order_by(Event.event_date.desc()).all()
    return jsonify([
        {"event_id": e.event_id, "title": e.title, "event_date": e.event_date.isoformat()}
        for e in events
    ])
    


@events_bp.route('/<int:event_id>/status', methods=['PATCH'], strict_slashes=False)
@jwt_required()
@admin_required
def update_event_status(event_id):
    try:
        event = Event.query.get(event_id)
        if not event:
            return jsonify({'message': 'Event not found'}), 404

        data = request.get_json()
        new_status = data.get('status')

        if new_status not in ['Active', 'Cancelled', 'Completed']:
            return jsonify({'error': 'Invalid status. Must be Active, Cancelled, or Completed'}), 400

        event.status = new_status
        db.session.commit()

        return jsonify({
            'message': f'Event status updated to {new_status}',
            'event': event.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
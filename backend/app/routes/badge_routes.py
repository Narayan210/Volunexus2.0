# from flask import Blueprint, jsonify
# from app.extensions import db                              
# from app.models.badge_model import Badge, VolunteerBadge  

# badge_bp = Blueprint('badges', __name__)

# @badge_bp.route('/volunteer/<int:volunteer_id>', methods=['GET'])
# def get_volunteer_badges(volunteer_id):
#     results = (
#         db.session.query(Badge.badge_name, Badge.description, VolunteerBadge.awarded_at)
#         .join(VolunteerBadge, VolunteerBadge.badge_id == Badge.badge_id)
#         .filter(VolunteerBadge.volunteer_id == volunteer_id)
#         .all()
#     )

#     badge_list = [
#         {
#             "badge_name": row.badge_name,
#             "description": row.description,
#             "awarded_at": b.awarded_at.isoformat() if b.awarded_at else None
#         }
#         for row in results
#     ]

#     return jsonify(badge_list)


# =====================================================

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from app.extensions import db
from app.models.badge_model import Badge, VolunteerBadge
from app.models.volunteer_model import Volunteer

badge_bp = Blueprint('badges', __name__)


# GET VOLUNTEER BADGES
@badge_bp.route('/volunteer/<int:volunteer_id>', methods=['GET'])
def get_volunteer_badges(volunteer_id):
    results = (
        db.session.query(Badge, VolunteerBadge)
        .join(VolunteerBadge, VolunteerBadge.badge_id == Badge.badge_id)
        .filter(VolunteerBadge.volunteer_id == volunteer_id)
        .all()
    )

    badge_list = [
        {
            "badge_name": badge.badge_name,
            "description": badge.description,
            "awarded_at": volunteer_badge.awarded_at.isoformat() if volunteer_badge.awarded_at else None
        }
        for badge, volunteer_badge in results
    ]

    return jsonify(badge_list), 200


# MANUALLY TRIGGER BADGE CHECK FOR A SINGLE VOLUNTEER
@badge_bp.route('/check/<int:volunteer_id>', methods=['POST'])
def trigger_badge_check(volunteer_id):
    try:
        from app.services.badge_service import check_and_assign_badges
        check_and_assign_badges(volunteer_id)
        return jsonify({'message': f'Badge check completed for volunteer {volunteer_id}'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@badge_bp.route('/check-all', methods=['POST'])
def trigger_badge_check_all():
    try:
        from app.services.badge_service import check_and_assign_badges
        volunteers = Volunteer.query.all()
        for volunteer in volunteers:
            check_and_assign_badges(volunteer.volunteer_id)
        return jsonify({'message': f'Badge check completed for {len(volunteers)} volunteers'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
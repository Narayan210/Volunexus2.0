

# from app.extensions import db
# from app.models import Attendance, Badge, VolunteerBadge

# def check_and_assign_badges(volunteer_id):
#     # Count present attendance
#     present_count = db.session.query(Attendance)\
#         .filter_by(volunteer_id=volunteer_id, status='present')\
#         .count()

#     # Get eligible badges
#     eligible_badges = db.session.query(Badge)\
#         .filter(Badge.criteria_events <= present_count)\
#         .all()

#     # Assign badge if not already assigned
#     for badge in eligible_badges:
#         existing = db.session.query(VolunteerBadge)\
#             .filter_by(volunteer_id=volunteer_id, badge_id=badge.badge_id)\
#             .first()

#         if not existing:
#             new_badge = VolunteerBadge(
#                 volunteer_id=volunteer_id,
#                 badge_id=badge.badge_id
#             )
#             db.session.add(new_badge)

#     db.session.commit()


from app.extensions import db
from app.models.attendance_model import Attendance, AttendanceStatus
from app.models.badge_model import Badge, VolunteerBadge

def check_and_assign_badges(volunteer_id):
    
    present_count = db.session.query(Attendance)\
        .filter_by(volunteer_id=volunteer_id, status=AttendanceStatus.present)\
        .count()

    eligible_badges = db.session.query(Badge)\
        .filter(Badge.criteria_events <= present_count)\
        .all()

    for badge in eligible_badges:
        existing = db.session.query(VolunteerBadge)\
            .filter_by(volunteer_id=volunteer_id, badge_id=badge.badge_id)\
            .first()

        if not existing:
            new_badge = VolunteerBadge(
                volunteer_id=volunteer_id,
                badge_id=badge.badge_id
            )
            db.session.add(new_badge)

    db.session.commit()
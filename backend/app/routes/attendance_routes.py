

    
# from flask import Blueprint, request, jsonify
# from app.models.attendance_model import Attendance, AttendanceStatus
# from app.models.application_model import Application
# from app.models.badge_model import Badge, VolunteerBadge
# from app.models.volunteer_model import Volunteer
# from app.models.event_model import Event
# from app.extensions import db
# from datetime import datetime

# attendance_bp = Blueprint('attendance', __name__)

# @attendance_bp.route('/mark', methods=['POST'])
# def mark_attendance():
#     data = request.get_json()

#     application_id = data.get('application_id')
#     status = data.get('status')
#     remarks = data.get('remarks')
#     marked_by = data.get('marked_by')

#     application = Application.query.get(application_id)
#     if not application:
#         return jsonify({"error": "Application not found"}), 404

#     attendance = Attendance.query.filter_by(application_id=application_id).first()

#     if not attendance:
#         attendance = Attendance(
#             application_id=application_id,
#             volunteer_id=application.volunteer_id,
#             event_id=application.event_id,
#             status=AttendanceStatus[status],
#             remarks=remarks,
#             marked_by=marked_by,
#             marked_at=datetime.utcnow()
#         )
#         db.session.add(attendance)
#     else:
#         attendance.status = AttendanceStatus[status]
#         attendance.remarks = remarks
#         attendance.marked_by = marked_by
#         attendance.marked_at = datetime.utcnow()

#     db.session.commit()

#     # -------------------------------
#     # BADGE AUTO ASSIGN LOGIC
#     # -------------------------------
#     if status.lower() == "present":
#         volunteer_id = application.volunteer_id

#         try:
#             # Count present events
#             present_count = Attendance.query.filter_by(
#                 volunteer_id=volunteer_id,
#                 status=AttendanceStatus.present
#             ).count()

#             print(f"DEBUG: volunteer_id={volunteer_id}, present_count={present_count}")

#             # Get eligible badges
#             eligible_badges = Badge.query.filter(
#                 Badge.criteria_events <= present_count
#             ).all()

#             print(f"DEBUG: eligible_badges={eligible_badges}")

#             for badge in eligible_badges:
#                 existing = VolunteerBadge.query.filter_by(
#                     volunteer_id=volunteer_id,
#                     badge_id=badge.badge_id
#                 ).first()

#                 if not existing:
#                     new_badge = VolunteerBadge(
#                         volunteer_id=volunteer_id,
#                         badge_id=badge.badge_id
#                     )
#                     db.session.add(new_badge)
#                     print(f"DEBUG: Added badge {badge.badge_id} to volunteer {volunteer_id}")

#             db.session.commit()
#             print("DEBUG: Badge commit successful")

#         except Exception as e:
#             print(f"BADGE ERROR: {e}")
#             db.session.rollback()

#     return jsonify({"message": "Attendance marked successfully"})


# # -------------------------------
# # GET EVENT ATTENDANCE
# # -------------------------------
# @attendance_bp.route('/event/<int:event_id>', methods=['GET'])
# def get_event_attendance(event_id):
#     records = Attendance.query.filter_by(event_id=event_id).all()
#     result = []
#     for r in records:
#         result.append({
#             "attendance_id": r.attendance_id,
#             "application_id": r.application_id,
#             "volunteer_id": r.volunteer_id,
#             "status": r.status.value,
#             "remarks": r.remarks,
#             "marked_by": r.marked_by,
#             "marked_at": r.marked_at
#         })
#     return jsonify(result)


# # -------------------------------
# # GET VOLUNTEER ATTENDANCE
# # -------------------------------
# @attendance_bp.route('/volunteer/<int:volunteer_id>', methods=['GET'])
# def get_volunteer_attendance(volunteer_id):
#     records = Attendance.query.filter_by(volunteer_id=volunteer_id).all()
#     result = []
#     for r in records:
#         result.append({
#             "event_id": r.event_id,
#             "status": r.status.value,
#             "remarks": r.remarks,
#             "marked_at": r.marked_at
#         })
#     return jsonify(result)


# # -------------------------------
# # GET ALL VOLUNTEERS FOR EVENT
# # -------------------------------
# @attendance_bp.route('/event/<int:event_id>/volunteers', methods=['GET'])
# def get_event_volunteers(event_id):
#     """Get all approved volunteers for an event with their attendance status"""
#     applications = Application.query.filter_by(
#         event_id=event_id,
#         status='Approved'
#     ).all()

#     result = []
#     for app in applications:
#         attendance = Attendance.query.filter_by(
#             application_id=app.application_id
#         ).first()

#         result.append({
#             "application_id": app.application_id,
#             "volunteer_id": app.volunteer_id,
#             "volunteer_name": app.volunteer.name,
#             "attendance_status": attendance.status.value if attendance else "pending",
#             "attendance_id": attendance.attendance_id if attendance else None,
#             "remarks": attendance.remarks if attendance else ""
#         })

#     return jsonify(result)




from flask import Blueprint, request, jsonify
from app.models.attendance_model import Attendance, AttendanceStatus
from app.models.application_model import Application
from app.models.badge_model import Badge, VolunteerBadge
from app.models.volunteer_model import Volunteer
from app.models.event_model import Event
from app.extensions import db
from datetime import datetime

attendance_bp = Blueprint('attendance', __name__)

@attendance_bp.route('/mark', methods=['POST'])
def mark_attendance():
    data = request.get_json()

    application_id = data.get('application_id')
    status = data.get('status')
    remarks = data.get('remarks')
    marked_by = data.get('marked_by')

    application = Application.query.get(application_id)
    if not application:
        return jsonify({"error": "Application not found"}), 404

    attendance = Attendance.query.filter_by(application_id=application_id).first()

    if not attendance:
        attendance = Attendance(
            application_id=application_id,
            volunteer_id=application.volunteer_id,
            event_id=application.event_id,
            status=AttendanceStatus[status],
            remarks=remarks,
            marked_by=marked_by,
            marked_at=datetime.utcnow()
        )
        db.session.add(attendance)
    else:
        attendance.status = AttendanceStatus[status]
        attendance.remarks = remarks
        attendance.marked_by = marked_by
        attendance.marked_at = datetime.utcnow()
        if attendance.application_id is None:
            attendance.application_id = application_id
        if attendance.event_id is None:
            attendance.event_id = application.event_id

    db.session.commit()

    if status.lower() == "present":
        volunteer_id = application.volunteer_id

        try:
            present_count = Attendance.query.filter_by(
                volunteer_id=volunteer_id,
                status=AttendanceStatus.present
            ).count()

            print(f"DEBUG: volunteer_id={volunteer_id}, present_count={present_count}")

            eligible_badges = Badge.query.filter(
                Badge.criteria_events <= present_count
            ).all()

            print(f"DEBUG: eligible_badges={eligible_badges}")

            for badge in eligible_badges:
                existing = VolunteerBadge.query.filter_by(
                    volunteer_id=volunteer_id,
                    badge_id=badge.badge_id
                ).first()

                if not existing:
                    new_badge = VolunteerBadge(
                        volunteer_id=volunteer_id,
                        badge_id=badge.badge_id
                    )
                    db.session.add(new_badge)
                    print(f"DEBUG: Added badge {badge.badge_id} to volunteer {volunteer_id}")

            db.session.commit()
            print("DEBUG: Badge commit successful")

        except Exception as e:
            print(f"BADGE ERROR: {e}")
            db.session.rollback()

    return jsonify({"message": "Attendance marked successfully"})


@attendance_bp.route('/event/<int:event_id>', methods=['GET'])
def get_event_attendance(event_id):
    records = Attendance.query.filter_by(event_id=event_id).all()
    result = []
    for r in records:
        result.append({
            "attendance_id": r.attendance_id,
            "application_id": r.application_id,
            "volunteer_id": r.volunteer_id,
            "status": r.status.value,
            "remarks": r.remarks,
            "marked_by": r.marked_by,
            "marked_at": r.marked_at
        })
    return jsonify(result)


@attendance_bp.route('/volunteer/<int:volunteer_id>', methods=['GET'])
def get_volunteer_attendance(volunteer_id):
    records = Attendance.query.filter_by(volunteer_id=volunteer_id).all()
    result = []
    for r in records:
        result.append({
            "event_id": r.event_id,
            "status": r.status.value,
            "remarks": r.remarks,
            "marked_at": r.marked_at
        })
    return jsonify(result)


@attendance_bp.route('/event/<int:event_id>/volunteers', methods=['GET'])
def get_event_volunteers(event_id):
    """Get all approved volunteers for an event with their attendance status"""
    applications = Application.query.filter_by(
        event_id=event_id,
        status='Approved'
    ).all()

    result = []
    for app in applications:
        attendance = Attendance.query.filter_by(
            application_id=app.application_id
        ).first()

        result.append({
            "application_id": app.application_id,
            "volunteer_id": app.volunteer_id,
            "volunteer_name": app.volunteer.name,
            "attendance_status": attendance.status.value if attendance else "pending",
            "attendance_id": attendance.attendance_id if attendance else None,
            "remarks": attendance.remarks if attendance else ""
        })

    return jsonify(result)
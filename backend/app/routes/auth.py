from flask import Blueprint, request, jsonify
from app.models import User, PersonnelProfile, Category
from app.extensions import db
from flask_jwt_extended import create_access_token
from datetime import timedelta
import re

bp = Blueprint('auth', __name__, url_prefix='/auth')

@bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()
    full_name = data.get('full_name', '').strip()
    phone = data.get('phone', '').strip()
    role = data.get('role', 'client').lower()

    # Simplified registration: only email and password are required.
    if not email or not password:
        return jsonify({"error": "Missing required fields: email, password"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    if role not in ['client', 'personnel']:
        return jsonify({"error": "Role must be 'client' or 'personnel'"}), 400

    if not full_name:
        full_name = email.split('@')[0].replace('.', ' ').title() or 'New User'

    # Check if email exists
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already exists"}), 409

    try:
        user = User(email=email, full_name=full_name, phone=phone, role=role)
        user.set_password(password)
        db.session.add(user)
        db.session.flush()
        
        # Create empty personnel profile if registering as personnel
        # User will complete profile details later
        if role == 'personnel':
            profile = PersonnelProfile(
                user_id=user.id,
                approved=False,
            )
            db.session.add(profile)
        
        db.session.commit()

        return jsonify({
            "message": "User registered successfully!",
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500


@bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()

    if not email or not password:
        return jsonify({"error": "Missing email or password"}), 400

    try:
        from app.models import PersonnelProfile
        user = User.query.filter_by(email=email).first()
        if not user or not user.check_password(password):
            return jsonify({"error": "Invalid credentials"}), 401
        
        if not user.is_active:
            return jsonify({"error": "Account is inactive"}), 403

        token = create_access_token(
            identity=str(user.id),
            expires_delta=timedelta(hours=24)
        )

        # Get personnel approval status if applicable
        personnel_info = {}
        if user.role == 'personnel':
            profile = PersonnelProfile.query.filter_by(user_id=user.id).first()
            if profile:
                personnel_info = {
                    'approved': profile.approved,
                    'subscription_active': profile.subscription_active,
                    'subscription_status': profile.subscription_status,
                    'category': profile.category.name if profile.category else None,
                    'category_id': profile.category_id,
                    'phone': profile.phone,
                    'national_id': profile.national_id,
                    'profile_photo': profile.profile_photo,
                    'location': profile.location,
                    'experience_years': profile.experience_years,
                    'certifications': profile.certifications,
                    'bio': profile.bio,
                }

        return jsonify({
            "message": "Login successful",
            "token": token,
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role,
                **personnel_info
            }
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@bp.route('/me', methods=['GET'])
def get_me():
    """Get current user info (protected)"""
    from flask_jwt_extended import jwt_required, get_jwt_identity
    
    @jwt_required()
    def _get_me():
        try:
            current_user_id = int(get_jwt_identity())
            user = User.query.get(current_user_id)
            
            if not user:
                return jsonify({"error": "User not found"}), 404

            personnel_info = {}
            if user.role == 'personnel':
                profile = PersonnelProfile.query.filter_by(user_id=user.id).first()
                if profile:
                    personnel_info = {
                        'approved': profile.approved,
                        'subscription_active': profile.subscription_active,
                        'subscription_status': profile.subscription_status,
                        'category': profile.category.name if profile.category else None,
                        'category_id': profile.category_id,
                        'phone': profile.phone,
                        'national_id': profile.national_id,
                        'profile_photo': profile.profile_photo,
                        'location': profile.location,
                        'experience_years': profile.experience_years,
                        'certifications': profile.certifications,
                        'bio': profile.bio,
                    }

            return jsonify({
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role,
                "is_active": user.is_active,
                "created_at": user.created_at.isoformat(),
                **personnel_info
            }), 200
        except Exception as e:
            return jsonify({"error": str(e)}), 500
    
    return _get_me()

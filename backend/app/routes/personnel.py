from flask import Blueprint, request, jsonify
from app.models import User, PersonnelProfile, Category, Order, Review
from app.extensions import db
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func

bp = Blueprint('personnel', __name__, url_prefix='/personnel')


@bp.route('/search', methods=['GET'])
def search_personnel():
    """Search for personnel with filters"""
    try:
        category_id = request.args.get('category_id', type=int)
        rating_min = request.args.get('rating_min', type=float, default=0)
        search_query = request.args.get('q', '').lower()
        
        query = PersonnelProfile.query.filter_by(approved=True)
        
        if category_id:
            query = query.filter_by(category_id=category_id)
        
        personnel_list = query.all()
        
        # Filter by search query and calculate ratings
        results = []
        for person in personnel_list:
            if search_query:
                if not (search_query in person.user.full_name.lower() or 
                        search_query in (person.bio or '').lower() or
                        search_query in (person.qualifications or '').lower()):
                    continue
            
            # Calculate average rating
            avg_rating = db.session.query(func.avg(Review.rating)).filter_by(
                order_id=Order.id
            ).filter(Order.personnel_id == person.id).scalar() or 0
            
            if avg_rating >= rating_min:
                results.append({
                    'id': person.id,
                    'user_id': person.user_id,
                    'name': person.user.full_name,
                    'email': person.user.email,
                    'category_id': person.category_id,
                    'category': person.category.name if person.category else None,
                    'phone': person.phone,
                    'bio': person.bio,
                    'qualifications': person.qualifications,
                    'rating': float(avg_rating),
                    'reviews_count': Review.query.filter(
                        Review.order_id == Order.id
                    ).filter(Order.personnel_id == person.id).count(),
                    'approved': person.approved,
                    'subscription_active': person.subscription_active,
                })
        
        return jsonify(results), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    """Get current user's personnel profile"""
    current_user_id = int(get_jwt_identity())
    
    try:
        profile = PersonnelProfile.query.filter_by(user_id=current_user_id).first()
        if not profile:
            return jsonify({'error': 'Personnel profile not found'}), 404
        
        # Calculate rating
        avg_rating = db.session.query(func.avg(Review.rating)).filter(
            Review.order_id == Order.id
        ).filter(Order.personnel_id == profile.id).scalar() or 0
        
        return jsonify({
            'id': profile.id,
            'user_id': profile.user_id,
            'name': profile.user.full_name,
            'email': profile.user.email,
            'category_id': profile.category_id,
            'category': profile.category.name if profile.category else None,
            'phone': profile.phone,
            'national_id': profile.national_id,
            'profile_photo': profile.profile_photo,
            'location': profile.location,
            'experience_years': profile.experience_years,
            'certifications': profile.certifications,
            'bio': profile.bio,
            'subscription_status': profile.subscription_status,
            'approved': profile.approved,
            'subscription_active': profile.subscription_active,
            'rating': float(avg_rating),
            'reviews_count': Review.query.filter(
                Review.order_id == Order.id
            ).filter(Order.personnel_id == profile.id).count(),
            'created_at': profile.created_at.isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """Update personnel profile"""
    current_user_id = int(get_jwt_identity())
    data = request.get_json()
    
    try:
        profile = PersonnelProfile.query.filter_by(user_id=current_user_id).first()
        if not profile:
            return jsonify({'error': 'Personnel profile not found'}), 404
        
        # Update allowed fields
        if 'phone' in data:
            profile.phone = data['phone']
        if 'national_id' in data:
            profile.national_id = data['national_id']
        if 'profile_photo' in data:
            profile.profile_photo = data['profile_photo']
        if 'location' in data:
            profile.location = data['location']
        if 'experience_years' in data:
            try:
                profile.experience_years = int(data['experience_years']) if data['experience_years'] not in [None, ''] else None
            except ValueError:
                return jsonify({'error': 'Experience years must be a number'}), 400
        if 'certifications' in data:
            profile.certifications = data['certifications']
        if 'qualifications' in data:
            profile.certifications = data['qualifications']  # Store qualifications in certifications field
        if 'bio' in data:
            profile.bio = data['bio']
        if 'subscription_status' in data:
            profile.subscription_status = data['subscription_status']
        if 'category_id' in data:
            category = Category.query.get(data['category_id'])
            if not category:
                return jsonify({'error': 'Category not found'}), 404
            profile.category_id = data['category_id']
        
        db.session.commit()
        
        return jsonify({'message': 'Profile updated successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/orders', methods=['GET'])
@jwt_required()
def get_personnel_orders():
    """Get orders assigned to current personnel"""
    current_user_id = int(get_jwt_identity())
    
    try:
        profile = PersonnelProfile.query.filter_by(user_id=current_user_id).first()
        if not profile:
            return jsonify({'error': 'Personnel profile not found'}), 404
        
        orders = Order.query.filter_by(personnel_id=profile.id).all()
        
        return jsonify([{
            'id': o.id,
            'client_id': o.client_id,
            'client_name': o.client.full_name,
            'client_email': o.client.email,
            'category': o.category.name if o.category else None,
            'description': o.description,
            'status': o.status,
            'scheduled_date': o.scheduled_date.isoformat() if o.scheduled_date else None,
            'created_at': o.created_at.isoformat(),
            'updated_at': o.updated_at.isoformat() if o.updated_at else None
        } for o in orders]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:personnel_id>', methods=['GET'])
def get_personnel_profile(personnel_id):
    """Get a specific personnel profile"""
    try:
        profile = PersonnelProfile.query.get(personnel_id)
        if not profile:
            return jsonify({'error': 'Personnel not found'}), 404
        
        # Calculate rating
        avg_rating = db.session.query(func.avg(Review.rating)).filter(
            Review.order_id == Order.id
        ).filter(Order.personnel_id == profile.id).scalar() or 0
        
        return jsonify({
            'id': profile.id,
            'user_id': profile.user_id,
            'name': profile.user.full_name,
            'email': profile.user.email,
            'category_id': profile.category_id,
            'category': profile.category.name if profile.category else None,
            'phone': profile.phone,
            'bio': profile.bio,
            'qualifications': profile.qualifications,
            'approved': profile.approved,
            'subscription_active': profile.subscription_active,
            'rating': float(avg_rating),
            'reviews_count': Review.query.filter(
                Review.order_id == Order.id
            ).filter(Order.personnel_id == profile.id).count(),
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:personnel_id>/reviews', methods=['GET'])
def get_personnel_reviews(personnel_id):
    """Get reviews for a personnel"""
    try:
        profile = PersonnelProfile.query.get(personnel_id)
        if not profile:
            return jsonify({'error': 'Personnel not found'}), 404
        
        reviews = db.session.query(Review).filter(
            Review.order_id == Order.id
        ).filter(Order.personnel_id == personnel_id).all()
        
        return jsonify([{
            'id': r.id,
            'order_id': r.order_id,
            'client_name': r.order.client.full_name,
            'rating': r.rating,
            'comment': r.comment,
            'created_at': r.created_at.isoformat()
        } for r in reviews]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

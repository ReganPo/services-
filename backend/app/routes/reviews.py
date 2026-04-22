from flask import Blueprint, request, jsonify
from app.models import Order, Review, User
from app.extensions import db
from flask_jwt_extended import jwt_required, get_jwt_identity

bp = Blueprint('reviews', __name__, url_prefix='/reviews')


@bp.route('', methods=['POST'])
@jwt_required()
def create_review():
    """Create a review for a completed order"""
    current_user_id = int(get_jwt_identity())
    data = request.get_json()
    
    # Validate required fields
    if not data.get('order_id') or 'rating' not in data:
        return jsonify({'error': 'Missing required fields: order_id, rating'}), 400
    
    if not (1 <= data['rating'] <= 5):
        return jsonify({'error': 'Rating must be between 1 and 5'}), 400
    
    try:
        order = Order.query.get(data['order_id'])
        if not order:
            return jsonify({'error': 'Order not found'}), 404
        
        # Only client of the order can review
        if order.client_id != current_user_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        # Order must be completed
        if order.status != 'completed':
            return jsonify({'error': 'Can only review completed orders'}), 400
        
        # Check if review already exists
        existing = Review.query.filter_by(order_id=order.id).first()
        if existing:
            return jsonify({'error': 'Review already exists for this order'}), 409
        
        review = Review(
            order_id=order.id,
            client_id=current_user_id,
            rating=data['rating'],
            comment=data.get('comment', '')
        )
        
        db.session.add(review)
        db.session.commit()
        
        return jsonify({
            'message': 'Review created successfully',
            'id': review.id
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:order_id>', methods=['GET'])
def get_order_reviews(order_id):
    """Get reviews for an order"""
    try:
        order = Order.query.get(order_id)
        if not order:
            return jsonify({'error': 'Order not found'}), 404
        
        reviews = Review.query.filter_by(order_id=order_id).all()
        
        return jsonify([{
            'id': r.id,
            'order_id': r.order_id,
            'client_name': r.client.full_name,
            'rating': r.rating,
            'comment': r.comment,
            'created_at': r.created_at.isoformat()
        } for r in reviews]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:review_id>', methods=['PUT'])
@jwt_required()
def update_review(review_id):
    """Update a review"""
    current_user_id = int(get_jwt_identity())
    data = request.get_json()
    
    try:
        review = Review.query.get(review_id)
        if not review:
            return jsonify({'error': 'Review not found'}), 404
        
        # Only the author can update
        if review.client_id != current_user_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        if 'rating' in data:
            if not (1 <= data['rating'] <= 5):
                return jsonify({'error': 'Rating must be between 1 and 5'}), 400
            review.rating = data['rating']
        
        if 'comment' in data:
            review.comment = data['comment']
        
        db.session.commit()
        
        return jsonify({'message': 'Review updated successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:review_id>', methods=['DELETE'])
@jwt_required()
def delete_review(review_id):
    """Delete a review"""
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    try:
        review = Review.query.get(review_id)
        if not review:
            return jsonify({'error': 'Review not found'}), 404
        
        # Only author or admin can delete
        if review.client_id != current_user_id and current_user.role != 'admin':
            return jsonify({'error': 'Unauthorized'}), 403
        
        db.session.delete(review)
        db.session.commit()
        
        return jsonify({'message': 'Review deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

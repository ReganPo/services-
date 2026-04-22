from flask import Blueprint, request, jsonify
from app.models import User, PersonnelProfile, Order, Review, Category
from app.extensions import db
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func

bp = Blueprint('admin', __name__, url_prefix='/admin')


@bp.route('/stats', methods=['GET'])
@jwt_required()
def get_stats():
    """Get admin dashboard stats"""
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    if current_user.role != 'admin':
        return jsonify({'error': 'Only admins can access this'}), 403
    
    try:
        total_users = User.query.count()
        total_orders = Order.query.count()
        pending_personnel = PersonnelProfile.query.filter_by(approved=False).count()
        completed_orders = Order.query.filter_by(status='completed').count()
        
        # Calculate total revenue (sum of order prices if available)
        total_revenue = 0  # Placeholder - add pricing logic later
        
        return jsonify({
            'totalUsers': total_users,
            'totalOrders': total_orders,
            'completedOrders': completed_orders,
            'pendingPersonnel': pending_personnel,
            'totalRevenue': total_revenue
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/pending-personnel', methods=['GET'])
@jwt_required()
def get_pending_personnel():
    """Get pending personnel approvals"""
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    if current_user.role != 'admin':
        return jsonify({'error': 'Only admins can access this'}), 403
    
    try:
        personnel = PersonnelProfile.query.filter_by(approved=False).all()
        
        return jsonify([{
            'id': p.id,
            'user_id': p.user_id,
            'name': p.user.full_name,
            'email': p.user.email,
            'category_id': p.category_id,
            'category': p.category.name if p.category else None,
            'phone': p.phone,
            'bio': p.bio,
            'qualifications': p.qualifications,
            'created_at': p.created_at.isoformat()
        } for p in personnel]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/personnel/<int:personnel_id>', methods=['PUT'])
@jwt_required()
def approve_personnel(personnel_id):
    """Approve or update personnel"""
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    if current_user.role != 'admin':
        return jsonify({'error': 'Only admins can access this'}), 403
    
    data = request.get_json()
    
    try:
        personnel = PersonnelProfile.query.get(personnel_id)
        if not personnel:
            return jsonify({'error': 'Personnel not found'}), 404
        
        if 'approved' in data:
            personnel.approved = data['approved']
        
        if 'subscription_active' in data:
            personnel.subscription_active = data['subscription_active']
        
        db.session.commit()
        
        return jsonify({'message': 'Personnel updated successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/personnel/<int:personnel_id>', methods=['DELETE'])
@jwt_required()
def delete_personnel(personnel_id):
    """Reject/delete a personnel application"""
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    if current_user.role != 'admin':
        return jsonify({'error': 'Only admins can access this'}), 403
    
    try:
        personnel = PersonnelProfile.query.get(personnel_id)
        if not personnel:
            return jsonify({'error': 'Personnel not found'}), 404
        
        db.session.delete(personnel)
        db.session.commit()
        
        return jsonify({'message': 'Personnel rejected successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/orders', methods=['GET'])
@jwt_required()
def get_all_orders():
    """Get all orders (admin only)"""
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    if current_user.role != 'admin':
        return jsonify({'error': 'Only admins can access this'}), 403
    
    status_filter = request.args.get('status')
    
    try:
        query = Order.query
        
        if status_filter:
            query = query.filter_by(status=status_filter)
        
        orders = query.all()
        
        return jsonify([{
            'id': o.id,
            'client_id': o.client_id,
            'client_name': o.client.full_name,
            'personnel_id': o.personnel_id,
            'personnel_name': o.personnel.user.full_name if o.personnel else None,
            'category': o.category.name if o.category else None,
            'status': o.status,
            'created_at': o.created_at.isoformat(),
        } for o in orders]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/users', methods=['GET'])
@jwt_required()
def get_all_users():
    """Get all users (admin only)"""
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    if current_user.role != 'admin':
        return jsonify({'error': 'Only admins can access this'}), 403
    
    role_filter = request.args.get('role')
    
    try:
        query = User.query
        
        if role_filter:
            query = query.filter_by(role=role_filter)
        
        users = query.all()
        
        return jsonify([{
            'id': u.id,
            'email': u.email,
            'full_name': u.full_name,
            'role': u.role,
            'is_active': u.is_active,
            'created_at': u.created_at.isoformat()
        } for u in users]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/users/<int:user_id>', methods=['PUT'])
@jwt_required()
def update_user(user_id):
    """Update user status or role (admin only)"""
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    if current_user.role != 'admin':
        return jsonify({'error': 'Only admins can access this'}), 403
    
    data = request.get_json()
    
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        if 'is_active' in data:
            user.is_active = data['is_active']
        
        if 'role' in data:
            valid_roles = ['admin', 'client', 'personnel']
            if data['role'] not in valid_roles:
                return jsonify({'error': 'Invalid role'}), 400
            user.role = data['role']
        
        db.session.commit()
        
        return jsonify({'message': 'User updated successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

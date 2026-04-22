from flask import Blueprint, request, jsonify
from app.models import Order, User, PersonnelProfile, Category
from app.extensions import db
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

bp = Blueprint('orders', __name__, url_prefix='/orders')


@bp.route('', methods=['GET'])
@jwt_required()
def get_orders():
    """Get orders for current user (filtered by role)"""
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    try:
        if current_user.role == 'client':
            orders = Order.query.filter_by(client_id=current_user_id).all()
        elif current_user.role == 'personnel':
            personnel = PersonnelProfile.query.filter_by(user_id=current_user_id).first()
            orders = Order.query.filter_by(personnel_id=personnel.id).all() if personnel else []
        else:
            orders = Order.query.all()
        
        return jsonify([{
            'id': o.id,
            'client_id': o.client_id,
            'client_name': o.client.full_name,
            'personnel_id': o.personnel_id,
            'personnel_name': o.personnel.user.full_name if o.personnel else None,
            'category': o.category.name if o.category else None,
            'category_id': o.category_id,
            'description': o.description,
            'status': o.status,
            'scheduled_date': o.scheduled_date.isoformat() if o.scheduled_date else None,
            'created_at': o.created_at.isoformat(),
            'updated_at': o.updated_at.isoformat() if o.updated_at else None
        } for o in orders]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:order_id>', methods=['GET'])
@jwt_required()
def get_order(order_id):
    """Get a specific order"""
    try:
        order = Order.query.get(order_id)
        if not order:
            return jsonify({'error': 'Order not found'}), 404
        
        return jsonify({
            'id': order.id,
            'client_id': order.client_id,
            'client_name': order.client.full_name,
            'client_email': order.client.email,
            'personnel_id': order.personnel_id,
            'personnel_name': order.personnel.user.full_name if order.personnel else None,
            'personnel_email': order.personnel.user.email if order.personnel else None,
            'category': order.category.name if order.category else None,
            'category_id': order.category_id,
            'description': order.description,
            'status': order.status,
            'scheduled_date': order.scheduled_date.isoformat() if order.scheduled_date else None,
            'created_at': order.created_at.isoformat(),
            'updated_at': order.updated_at.isoformat() if order.updated_at else None
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('', methods=['POST'])
@jwt_required()
def create_order():
    """Create a new order (client only)"""
    data = request.get_json()
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    if current_user.role != 'client':
        return jsonify({'error': 'Only clients can create orders'}), 403
    
    # Validate required fields
    if not data.get('category_id') or not data.get('description'):
        return jsonify({'error': 'Missing required fields: category_id, description'}), 400
    
    try:
        order = Order(
            client_id=current_user_id,
            category_id=data.get('category_id'),
            description=data.get('description'),
            scheduled_date=data.get('scheduled_date'),
            status='pending'
        )
        
        db.session.add(order)
        db.session.commit()
        
        return jsonify({
            'message': 'Order created successfully',
            'id': order.id
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:order_id>', methods=['PUT'])
@jwt_required()
def update_order(order_id):
    """Update order status or assign personnel"""
    data = request.get_json()
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    try:
        order = Order.query.get(order_id)
        if not order:
            return jsonify({'error': 'Order not found'}), 404
        
        # Check permissions
        if current_user.role == 'client' and order.client_id != current_user_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        if current_user.role == 'personnel':
            personnel = PersonnelProfile.query.filter_by(user_id=current_user_id).first()
            if order.personnel_id != personnel.id:
                return jsonify({'error': 'Unauthorized'}), 403
        
        action = data.get('action')
        
        # Handle different actions
        if action == 'assign':
            personnel_id = data.get('personnel_id')
            personnel = PersonnelProfile.query.get(personnel_id)
            if not personnel:
                return jsonify({'error': 'Personnel not found'}), 404
            order.personnel_id = personnel_id
            order.status = 'accepted'
        
        elif action == 'accept':
            if order.status != 'pending':
                return jsonify({'error': 'Can only accept pending orders'}), 400
            order.status = 'accepted'
        
        elif action == 'reject':
            order.status = 'cancelled'
        
        elif action == 'start':
            if order.status != 'accepted':
                return jsonify({'error': 'Order must be accepted first'}), 400
            order.status = 'in_progress'
        
        elif action == 'complete':
            if order.status != 'in_progress':
                return jsonify({'error': 'Order must be in progress'}), 400
            order.status = 'completed'
        
        elif action == 'cancel':
            if order.status in ['completed', 'cancelled']:
                return jsonify({'error': 'Cannot cancel completed or cancelled orders'}), 400
            order.status = 'cancelled'
        
        else:
            # Direct status update for admins
            if current_user.role == 'admin' and 'status' in data:
                valid_statuses = ['pending', 'accepted', 'in_progress', 'completed', 'cancelled']
                if data['status'] not in valid_statuses:
                    return jsonify({'error': 'Invalid status'}), 400
                order.status = data['status']
            else:
                return jsonify({'error': 'Invalid action'}), 400
        
        db.session.commit()
        
        return jsonify({'message': 'Order updated successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:order_id>', methods=['DELETE'])
@jwt_required()
def delete_order(order_id):
    """Delete an order (admin only)"""
    current_user_id = int(get_jwt_identity())
    current_user = User.query.get(current_user_id)
    
    if current_user.role != 'admin':
        return jsonify({'error': 'Only admins can delete orders'}), 403
    
    try:
        order = Order.query.get(order_id)
        if not order:
            return jsonify({'error': 'Order not found'}), 404
        
        db.session.delete(order)
        db.session.commit()
        
        return jsonify({'message': 'Order deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

#!/usr/bin/env python
"""
Database initialization and seeding script
"""

from app import create_app
from app.extensions import db
from app.models import Category, User, PersonnelProfile
from dotenv import load_dotenv
import os

load_dotenv()

app = create_app()

with app.app_context():
    # Create all tables
    print("Creating database tables...")
    db.create_all()
    print("✓ Database tables created")

    # Add default categories
    default_categories = [
        {"name": "Plumbing", "description": "Plumbing repair and installation services"},
        {"name": "Electrical", "description": "Electrical repair and installation services"},
        {"name": "Cleaning", "description": "Professional cleaning services"},
        {"name": "Carpentry", "description": "Carpentry and woodwork services"},
        {"name": "HVAC", "description": "Heating, ventilation, and air conditioning services"},
        {"name": "Painting", "description": "Interior and exterior painting services"},
        {"name": "Appliance Repair", "description": "Home appliance repair services"},
        {"name": "Landscaping", "description": "Landscaping and lawn care services"},
        {"name": "IT Support", "description": "Computer and IT support services"},
        {"name": "Consulting", "description": "Professional consulting services"},
    ]

    print("\nAdding default categories...")
    for cat_data in default_categories:
        existing = Category.query.filter_by(name=cat_data["name"]).first()
        if not existing:
            category = Category(name=cat_data["name"], description=cat_data["description"])
            db.session.add(category)
            print(f"  ✓ Added category: {cat_data['name']}")
        else:
            print(f"  - Category already exists: {cat_data['name']}")

    # Create default admin user if it doesn't exist
    print("\nAdding default admin user...")
    admin_email = "admin@proserve.com"
    existing_admin = User.query.filter_by(email=admin_email).first()
    
    if not existing_admin:
        admin = User(
            email=admin_email,
            full_name="Admin User",
            role="admin",
            is_active=True
        )
        admin.set_password("admin123")  # Change this password in production
        db.session.add(admin)
        print(f"  ✓ Created admin user: {admin_email} (password: admin123)")
    else:
        print(f"  - Admin user already exists: {admin_email}")

    try:
        db.session.commit()
        print("\n✓ Database initialization completed successfully!")
    except Exception as e:
        db.session.rollback()
        print(f"\n✗ Error during initialization: {str(e)}")

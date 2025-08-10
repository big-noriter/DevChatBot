#!/usr/bin/env python3
"""
Create admin user script
Run this to create the first admin user
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal
from app.models.user import User, UserRole
from app.core.security import get_password_hash
import uuid

def create_admin_user():
    db = SessionLocal()
    
    try:
        # Check if admin already exists
        existing_admin = db.query(User).filter(User.role == UserRole.ADMIN).first()
        if existing_admin:
            print(f"Admin user already exists: {existing_admin.email}")
            return
        
        # Get admin details
        email = input("Admin email: ").strip()
        if not email:
            print("Email is required")
            return
        
        # Check if user with this email already exists
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            print(f"User with email {email} already exists")
            return
        
        name = input("Admin name: ").strip()
        if not name:
            print("Name is required")
            return
        
        password = input("Admin password (min 8 chars): ").strip()
        if len(password) < 8:
            print("Password must be at least 8 characters")
            return
        
        # Create admin user
        admin_user = User(
            id=str(uuid.uuid4()),
            email=email,
            name=name,
            password_hash=get_password_hash(password),
            role=UserRole.ADMIN,
            is_active=True
        )
        
        db.add(admin_user)
        db.commit()
        
        print(f"✅ Admin user created successfully!")
        print(f"Email: {email}")
        print(f"Name: {name}")
        print(f"Role: ADMIN")
        
    except Exception as e:
        print(f"❌ Error creating admin user: {str(e)}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_admin_user()
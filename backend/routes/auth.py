from fastapi import APIRouter, HTTPException, status, Depends
from datetime import timedelta
from typing import Dict, Any

from models import User, UserLogin, UserResponse, Token
from auth import verify_password, get_password_hash, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES
from database import users_collection, prepare_for_mongo, parse_from_mongo

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=Token)
async def login_user(user_credentials: UserLogin) -> Dict[str, Any]:
    """Authenticate user and return JWT token"""
    # Find user in database
    user_data = await users_collection.find_one({"userId": user_credentials.userId})
    
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    
    user = parse_from_mongo(user_data)
    
    # Verify password (simple demo authentication)
    # For demo purposes, we're using plain text password comparison
    # In production, use proper hashing with verify_password
    if user_credentials.password != user["password"]:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["userId"]}, 
        expires_delta=access_token_expires
    )
    
    # Create response with user data
    response_data = {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "userId": user["userId"],
            "firstName": user["firstName"],
            "lastName": user["lastName"],
            "role": user["role"],
            "phone": user["phone"],
            "email": user["email"]
        }
    }
    
    print(f"Login response: {response_data}")  # Debug logging
    return response_data

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(user_id: str) -> UserResponse:
    """Get current user information"""
    user_data = await users_collection.find_one({"userId": user_id})
    
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user = parse_from_mongo(user_data)
    return UserResponse(**user)

@router.post("/logout")
async def logout_user():
    """Logout user (token blacklisting can be implemented here)"""
    return {"message": "Logged out successfully"}
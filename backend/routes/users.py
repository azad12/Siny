from fastapi import APIRouter, HTTPException, status
from typing import List
from datetime import datetime

from models import User, UserCreate, UserResponse
from auth import get_password_hash
from database import users_collection, prepare_for_mongo, parse_from_mongo, generate_log_id

router = APIRouter(prefix="/users", tags=["User Management"])

@router.get("", response_model=List[UserResponse])
async def get_all_users() -> List[UserResponse]:
    """Get all users"""
    users_data = await users_collection.find().to_list(length=None)
    users = [UserResponse(**parse_from_mongo(user)) for user in users_data]
    return users

@router.post("", response_model=UserResponse)
async def create_user(user_data: UserCreate) -> UserResponse:
    """Create a new user"""
    try:
        # Check if user already exists
        existing_user = await users_collection.find_one({"userId": user_data.userId})
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User ID already exists"
            )
        
        # Check if email already exists
        existing_email = await users_collection.find_one({"email": user_data.email})
        if existing_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already exists"
            )
        
        # Validate password length before hashing
        if len(user_data.password) > 72:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password too long (max 72 characters)"
            )
        
        # Hash password and create user
        hashed_password = get_password_hash(user_data.password)
        user_dict = user_data.dict()
        user_dict["password"] = hashed_password
        
        user = User(**user_dict)
        user_mongo_data = prepare_for_mongo(user.dict())
        
        # Insert into database
        result = await users_collection.insert_one(user_mongo_data)
        
        if not result.inserted_id:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create user in database"
            )
        
        return UserResponse(**user.dict())
    
    except HTTPException:
        # Re-raise HTTP exceptions as they are
        raise
    except Exception as e:
        print(f"Unexpected error in create_user: {str(e)}")
        print(f"User data: {user_data}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )

@router.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: str) -> UserResponse:
    """Get a specific user"""
    user_data = await users_collection.find_one({"id": user_id})
    
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user = parse_from_mongo(user_data)
    return UserResponse(**user)

@router.put("/{user_id}", response_model=UserResponse)
async def update_user(user_id: str, user_update: UserCreate) -> UserResponse:
    """Update a user"""
    # Check if user exists
    existing_user = await users_collection.find_one({"id": user_id})
    if not existing_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Hash password if provided
    update_data = user_update.dict()
    if update_data.get("password"):
        update_data["password"] = get_password_hash(update_data["password"])
    
    update_data["updatedOn"] = prepare_for_mongo({"updatedOn": datetime.utcnow()})["updatedOn"]
    prepared_data = prepare_for_mongo(update_data)
    
    # Update user
    result = await users_collection.update_one(
        {"id": user_id},
        {"$set": prepared_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update user"
        )
    
    # Return updated user
    updated_user_data = await users_collection.find_one({"id": user_id})
    updated_user = parse_from_mongo(updated_user_data)
    return UserResponse(**updated_user)

@router.delete("/{user_id}")
async def delete_user(user_id: str):
    """Delete a user"""
    result = await users_collection.delete_one({"id": user_id})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return {"message": "User deleted successfully"}
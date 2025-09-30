from fastapi import APIRouter, HTTPException, status, UploadFile, File
from typing import List, Optional
from datetime import datetime
import os
import uuid

from models import Expense, ExpenseCreate, ExpenseStatus
from database import (
    expenses_collection,
    prepare_for_mongo, parse_from_mongo, generate_log_id
)

router = APIRouter(prefix="/expenses", tags=["Expense Management"])

# Get all expenses (both open and closed)
@router.get("", response_model=List[Expense])
async def get_all_expenses(status: Optional[ExpenseStatus] = None) -> List[Expense]:
    """Get all expenses with optional status filter"""
    filter_criteria = {}
    if status:
        filter_criteria["status"] = status.value
    
    expenses_data = await expenses_collection.find(filter_criteria).to_list(length=None)
    expenses = [Expense(**parse_from_mongo(e)) for e in expenses_data]
    return expenses

# Get closed expenses
@router.get("/closed", response_model=List[Expense])
async def get_closed_expenses() -> List[Expense]:
    """Get all closed/finalized expenses"""
    expenses_data = await expenses_collection.find({
        "status": {"$in": [ExpenseStatus.CLOSED.value, ExpenseStatus.FINALIZED.value]}
    }).to_list(length=None)
    expenses = [Expense(**parse_from_mongo(e)) for e in expenses_data]
    return expenses

# Create closed expense
@router.post("/closed", response_model=Expense)
async def create_closed_expense(expense_data: ExpenseCreate) -> Expense:
    """Create a new closed expense"""
    log_id = generate_log_id("EX")
    
    expense_dict = expense_data.dict()
    expense_dict["logId"] = log_id
    expense_dict["status"] = ExpenseStatus.CLOSED
    expense = Expense(**expense_dict)
    
    mongo_data = prepare_for_mongo(expense.dict())
    
    result = await expenses_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create expense"
        )
    
    return expense

# Get open expenses
@router.get("/open", response_model=List[Expense])
async def get_open_expenses() -> List[Expense]:
    """Get all open expenses"""
    expenses_data = await expenses_collection.find({
        "status": ExpenseStatus.OPEN.value
    }).to_list(length=None)
    expenses = [Expense(**parse_from_mongo(e)) for e in expenses_data]
    return expenses

# Create open expense
@router.post("/open", response_model=Expense)
async def create_open_expense(expense_data: ExpenseCreate) -> Expense:
    """Create a new open expense"""
    log_id = generate_log_id("OE")
    
    expense_dict = expense_data.dict()
    expense_dict["logId"] = log_id
    expense_dict["status"] = ExpenseStatus.OPEN
    expense = Expense(**expense_dict)
    
    mongo_data = prepare_for_mongo(expense.dict())
    
    result = await expenses_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create expense"
        )
    
    return expense

# Update expense (both open and closed)
@router.put("/{expense_id}", response_model=Expense)
async def update_expense(expense_id: str, expense_update: ExpenseCreate) -> Expense:
    """Update an expense"""
    existing_expense = await expenses_collection.find_one({"id": expense_id})
    if not existing_expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found"
        )
    
    update_data = expense_update.dict()
    update_data["updatedOn"] = datetime.utcnow()
    prepared_data = prepare_for_mongo(update_data)
    
    result = await expenses_collection.update_one(
        {"id": expense_id},
        {"$set": prepared_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update expense"
        )
    
    updated_data = await expenses_collection.find_one({"id": expense_id})
    updated_expense = parse_from_mongo(updated_data)
    return Expense(**updated_expense)

# Update open expense
@router.put("/open/{expense_id}", response_model=Expense)
async def update_open_expense(expense_id: str, expense_update: ExpenseCreate) -> Expense:
    """Update an open expense"""
    existing_expense = await expenses_collection.find_one({
        "id": expense_id,
        "status": ExpenseStatus.OPEN.value
    })
    
    if not existing_expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Open expense not found"
        )
    
    update_data = expense_update.dict()
    update_data["updatedOn"] = datetime.utcnow()
    prepared_data = prepare_for_mongo(update_data)
    
    result = await expenses_collection.update_one(
        {"id": expense_id},
        {"$set": prepared_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update expense"
        )
    
    updated_data = await expenses_collection.find_one({"id": expense_id})
    updated_expense = parse_from_mongo(updated_data)
    return Expense(**updated_expense)

# Update closed expense
@router.put("/closed/{expense_id}", response_model=Expense)
async def update_closed_expense(expense_id: str, expense_update: ExpenseCreate) -> Expense:
    """Update a closed expense"""
    existing_expense = await expenses_collection.find_one({
        "id": expense_id,
        "status": {"$in": [ExpenseStatus.CLOSED.value, ExpenseStatus.FINALIZED.value]}
    })
    
    if not existing_expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Closed expense not found"
        )
    
    update_data = expense_update.dict()
    update_data["updatedOn"] = datetime.utcnow()
    prepared_data = prepare_for_mongo(update_data)
    
    result = await expenses_collection.update_one(
        {"id": expense_id},
        {"$set": prepared_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update expense"
        )
    
    updated_data = await expenses_collection.find_one({"id": expense_id})
    updated_expense = parse_from_mongo(updated_data)
    return Expense(**updated_expense)

# Finalize open expense
@router.post("/open/{expense_id}/finalize", response_model=Expense)
async def finalize_open_expense(expense_id: str) -> Expense:
    """Finalize an open expense (convert to closed)"""
    existing_expense = await expenses_collection.find_one({
        "id": expense_id,
        "status": ExpenseStatus.OPEN.value
    })
    
    if not existing_expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Open expense not found"
        )
    
    update_data = {
        "status": ExpenseStatus.FINALIZED.value,
        "finalizedOn": datetime.utcnow(),
        "updatedOn": datetime.utcnow()
    }
    prepared_data = prepare_for_mongo(update_data)
    
    result = await expenses_collection.update_one(
        {"id": expense_id},
        {"$set": prepared_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to finalize expense"
        )
    
    updated_data = await expenses_collection.find_one({"id": expense_id})
    updated_expense = parse_from_mongo(updated_data)
    return Expense(**updated_expense)

# Delete expense
@router.delete("/{expense_id}")
async def delete_expense(expense_id: str):
    """Delete an expense"""
    result = await expenses_collection.delete_one({"id": expense_id})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found"
        )
    
    return {"message": "Expense deleted successfully"}

# Delete open expense
@router.delete("/open/{expense_id}")
async def delete_open_expense(expense_id: str):
    """Delete an open expense"""
    result = await expenses_collection.delete_one({
        "id": expense_id,
        "status": ExpenseStatus.OPEN.value
    })
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Open expense not found"
        )
    
    return {"message": "Open expense deleted successfully"}

# Delete closed expense
@router.delete("/closed/{expense_id}")
async def delete_closed_expense(expense_id: str):
    """Delete a closed expense"""
    result = await expenses_collection.delete_one({
        "id": expense_id,
        "status": {"$in": [ExpenseStatus.CLOSED.value, ExpenseStatus.FINALIZED.value]}
    })
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Closed expense not found"
        )
    
    return {"message": "Closed expense deleted successfully"}

# File upload for receipts
@router.post("/upload")
async def upload_expense_receipt(file: UploadFile = File(...)):
    """Upload expense receipt file"""
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No file uploaded"
        )
    
    # Create uploads directory if it doesn't exist
    upload_dir = "/app/backend/uploads"
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{str(uuid.uuid4())}{file_extension}"
    file_path = os.path.join(upload_dir, unique_filename)
    
    # Save file
    try:
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}"
        )
    
    return {
        "filename": unique_filename,
        "filepath": file_path,
        "message": "File uploaded successfully"
    }
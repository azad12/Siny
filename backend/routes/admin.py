from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List
from database import (
    users_collection, seller_transactions_collection, seller_payments_collection,
    buyer_transactions_collection, buyer_payments_collection,
    lender_transactions_collection, lender_payments_collection,
    expenses_collection, parse_from_mongo
)

router = APIRouter(prefix="/admin", tags=["Database Admin"])

@router.get("/database-overview")
async def get_database_overview() -> Dict[str, Any]:
    """Get overview of all data in the database"""
    try:
        # Count documents in each collection
        users_count = await users_collection.count_documents({})
        seller_transactions_count = await seller_transactions_collection.count_documents({})
        seller_payments_count = await seller_payments_collection.count_documents({})
        buyer_transactions_count = await buyer_transactions_collection.count_documents({})
        buyer_payments_count = await buyer_payments_collection.count_documents({})
        lender_transactions_count = await lender_transactions_collection.count_documents({})
        lender_payments_count = await lender_payments_collection.count_documents({})
        expenses_count = await expenses_collection.count_documents({})
        
        return {
            "database_name": "test_database",
            "collections": {
                "users": {
                    "count": users_count,
                    "description": "Registered users (Sellers, Buyers, Lenders, etc.)"
                },
                "seller_transactions": {
                    "count": seller_transactions_count,
                    "description": "Seller purchase transactions"
                },
                "seller_payments": {
                    "count": seller_payments_count,
                    "description": "Payments made to sellers"
                },
                "buyer_transactions": {
                    "count": buyer_transactions_count,
                    "description": "Sales to buyers"
                },
                "buyer_payments": {
                    "count": buyer_payments_count,
                    "description": "Payments received from buyers"
                },
                "lender_transactions": {
                    "count": lender_transactions_count,
                    "description": "Money lent transactions"
                },
                "lender_payments": {
                    "count": lender_payments_count,
                    "description": "Repayments to lenders"
                },
                "expenses": {
                    "count": expenses_count,
                    "description": "Business expenses (open and closed)"
                }
            },
            "total_records": (
                users_count + seller_transactions_count + seller_payments_count +
                buyer_transactions_count + buyer_payments_count + 
                lender_transactions_count + lender_payments_count + expenses_count
            )
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.get("/all-users")
async def get_all_users_detailed() -> List[Dict[str, Any]]:
    """Get all users with full details"""
    try:
        users_data = await users_collection.find().to_list(length=None)
        return [parse_from_mongo(user) for user in users_data]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.get("/all-seller-transactions")
async def get_all_seller_transactions() -> List[Dict[str, Any]]:
    """Get all seller transactions"""
    try:
        transactions_data = await seller_transactions_collection.find().to_list(length=None)
        return [parse_from_mongo(transaction) for transaction in transactions_data]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.get("/all-expenses")
async def get_all_expenses() -> List[Dict[str, Any]]:
    """Get all expenses"""
    try:
        expenses_data = await expenses_collection.find().to_list(length=None)
        return [parse_from_mongo(expense) for expense in expenses_data]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.get("/export-all-data")
async def export_all_data() -> Dict[str, Any]:
    """Export all data from the database"""
    try:
        # Get all data from all collections
        users_data = [parse_from_mongo(user) for user in await users_collection.find().to_list(length=None)]
        seller_transactions_data = [parse_from_mongo(t) for t in await seller_transactions_collection.find().to_list(length=None)]
        seller_payments_data = [parse_from_mongo(p) for p in await seller_payments_collection.find().to_list(length=None)]
        buyer_transactions_data = [parse_from_mongo(t) for t in await buyer_transactions_collection.find().to_list(length=None)]
        buyer_payments_data = [parse_from_mongo(p) for p in await buyer_payments_collection.find().to_list(length=None)]
        lender_transactions_data = [parse_from_mongo(t) for t in await lender_transactions_collection.find().to_list(length=None)]
        lender_payments_data = [parse_from_mongo(p) for p in await lender_payments_collection.find().to_list(length=None)]
        expenses_data = [parse_from_mongo(e) for e in await expenses_collection.find().to_list(length=None)]
        
        return {
            "export_timestamp": "2025-01-01T00:00:00Z",
            "database_name": "test_database",
            "data": {
                "users": users_data,
                "seller_transactions": seller_transactions_data,
                "seller_payments": seller_payments_data,
                "buyer_transactions": buyer_transactions_data,
                "buyer_payments": buyer_payments_data,
                "lender_transactions": lender_transactions_data,
                "lender_payments": lender_payments_data,
                "expenses": expenses_data
            },
            "summary": {
                "total_users": len(users_data),
                "total_transactions": len(seller_transactions_data) + len(buyer_transactions_data) + len(lender_transactions_data),
                "total_payments": len(seller_payments_data) + len(buyer_payments_data) + len(lender_payments_data),
                "total_expenses": len(expenses_data),
                "total_records": (
                    len(users_data) + len(seller_transactions_data) + len(seller_payments_data) +
                    len(buyer_transactions_data) + len(buyer_payments_data) + 
                    len(lender_transactions_data) + len(lender_payments_data) + len(expenses_data)
                )
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.delete("/clear-all-data")
async def clear_all_data() -> Dict[str, str]:
    """Clear all data from the database (use with caution!)"""
    try:
        # Clear all collections
        await users_collection.delete_many({})
        await seller_transactions_collection.delete_many({})
        await seller_payments_collection.delete_many({})
        await buyer_transactions_collection.delete_many({})
        await buyer_payments_collection.delete_many({})
        await lender_transactions_collection.delete_many({})
        await lender_payments_collection.delete_many({})
        await expenses_collection.delete_many({})
        
        return {"message": "All data cleared successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
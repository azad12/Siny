from fastapi import APIRouter, HTTPException, status
from typing import List, Dict, Any
from datetime import datetime

from models import (
    SellerTransaction, SellerTransactionCreate,
    SellerPayment, SellerPaymentCreate,
    SellerSummary
)
from database import (
    seller_transactions_collection, seller_payments_collection,
    prepare_for_mongo, parse_from_mongo, generate_log_id
)

router = APIRouter(prefix="/sellers", tags=["Seller Management"])

# Seller Transactions
@router.get("/transactions", response_model=List[SellerTransaction])
async def get_seller_transactions() -> List[SellerTransaction]:
    """Get all seller transactions"""
    transactions_data = await seller_transactions_collection.find().to_list(length=None)
    transactions = [SellerTransaction(**parse_from_mongo(t)) for t in transactions_data]
    return transactions

@router.post("/transactions", response_model=SellerTransaction)
async def create_seller_transaction(transaction_data: SellerTransactionCreate) -> SellerTransaction:
    """Create a new seller transaction"""
    # Generate log ID
    log_id = generate_log_id("T")
    
    # Create transaction
    transaction_dict = transaction_data.dict()
    transaction_dict["logId"] = log_id
    transaction = SellerTransaction(**transaction_dict)
    
    # Prepare for MongoDB
    mongo_data = prepare_for_mongo(transaction.dict())
    
    # Insert into database
    result = await seller_transactions_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create transaction"
        )
    
    return transaction

@router.get("/transactions/{transaction_id}", response_model=SellerTransaction)
async def get_seller_transaction(transaction_id: str) -> SellerTransaction:
    """Get a specific seller transaction by logId"""
    transaction_data = await seller_transactions_collection.find_one({"logId": transaction_id})
    
    if not transaction_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found"
        )
    
    transaction = parse_from_mongo(transaction_data)
    return SellerTransaction(**transaction)

@router.put("/transactions/{transaction_id}", response_model=SellerTransaction)
async def update_seller_transaction(transaction_id: str, transaction_update: SellerTransactionCreate) -> SellerTransaction:
    """Update a seller transaction by logId"""
    # Check if transaction exists
    existing_transaction = await seller_transactions_collection.find_one({"logId": transaction_id})
    if not existing_transaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found"
        )
    
    # Prepare update data
    update_data = transaction_update.dict()
    update_data["updatedOn"] = datetime.utcnow()
    prepared_data = prepare_for_mongo(update_data)
    
    # Update transaction
    result = await seller_transactions_collection.update_one(
        {"logId": transaction_id},
        {"$set": prepared_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update transaction"
        )
    
    # Return updated transaction
    updated_data = await seller_transactions_collection.find_one({"logId": transaction_id})
    updated_transaction = parse_from_mongo(updated_data)
    return SellerTransaction(**updated_transaction)

@router.delete("/transactions/{transaction_id}")
async def delete_seller_transaction(transaction_id: str):
    """Delete a seller transaction by logId"""
    result = await seller_transactions_collection.delete_one({"logId": transaction_id})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    return {"message": "Transaction deleted successfully"}

# Seller Payments
@router.get("/payments", response_model=List[SellerPayment])
async def get_seller_payments() -> List[SellerPayment]:
    """Get all seller payments"""
    payments_data = await seller_payments_collection.find().to_list(length=None)
    payments = [SellerPayment(**parse_from_mongo(p)) for p in payments_data]
    return payments

@router.post("/payments", response_model=SellerPayment)
async def create_seller_payment(payment_data: SellerPaymentCreate) -> SellerPayment:
    """Create a new seller payment"""
    # Generate log ID
    log_id = generate_log_id("SP")
    
    # Create payment
    payment_dict = payment_data.dict()
    payment_dict["logId"] = log_id
    payment = SellerPayment(**payment_dict)
    
    # Prepare for MongoDB
    mongo_data = prepare_for_mongo(payment.dict())
    
    # Insert into database
    result = await seller_payments_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create payment"
        )
    
    return payment

@router.put("/payments/{payment_id}", response_model=SellerPayment)
async def update_seller_payment(payment_id: str, payment_update: SellerPaymentCreate) -> SellerPayment:
    """Update a seller payment by logId"""
    # Check if payment exists using logId
    existing_payment = await seller_payments_collection.find_one({"logId": payment_id})
    if not existing_payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    # Prepare update data
    update_data = payment_update.dict()
    update_data["updatedOn"] = datetime.utcnow()
    prepared_data = prepare_for_mongo(update_data)
    
    # Update payment using logId
    result = await seller_payments_collection.update_one(
        {"logId": payment_id},
        {"$set": prepared_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update payment"
        )
    
    # Return updated payment
    updated_data = await seller_payments_collection.find_one({"logId": payment_id})
    updated_payment = parse_from_mongo(updated_data)
    return SellerPayment(**updated_payment)

@router.delete("/payments/{payment_id}")
async def delete_seller_payment(payment_id: str):
    """Delete a seller payment by logId"""
    result = await seller_payments_collection.delete_one({"logId": payment_id})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    return {"message": "Payment deleted successfully"}

# Seller Dashboard
@router.get("/dashboard", response_model=SellerSummary)
async def get_seller_dashboard() -> SellerSummary:
    """Get seller summary data for dashboard"""
    # Get all transactions and payments
    transactions_data = await seller_transactions_collection.find().to_list(length=None)
    payments_data = await seller_payments_collection.find().to_list(length=None)
    
    # Parse data
    transactions = [parse_from_mongo(t) for t in transactions_data]
    payments = [parse_from_mongo(p) for p in payments_data]
    
    # Calculate totals
    total_transactions = sum(t.get("price", 0) for t in transactions)
    total_payments = sum(p.get("paymentMade", 0) for p in payments)
    remaining_payment = total_transactions - total_payments
    
    return SellerSummary(
        totalTransactions=total_transactions,
        totalPayments=total_payments,
        remainingPayment=remaining_payment
    )

# Seller Detailed Statement
@router.get("/statement/{seller_name}")
async def get_seller_detailed_statement(seller_name: str) -> Dict[str, Any]:
    """Get detailed statement for a specific seller"""
    # Get transactions for this seller
    transactions_data = await seller_transactions_collection.find(
        {"sellerName": seller_name}
    ).to_list(length=None)
    
    # Get payments for this seller
    payments_data = await seller_payments_collection.find(
        {"sellerName": seller_name}
    ).to_list(length=None)
    
    # Parse data
    transactions = [parse_from_mongo(t) for t in transactions_data]
    payments = [parse_from_mongo(p) for p in payments_data]
    
    # Create chronological statement entries
    statement_entries = []
    
    # Add transactions as debits
    for transaction in transactions:
        statement_entries.append({
            "date": transaction.get("purchaseDate"),
            "reference": transaction.get("logId"),
            "description": f"Purchase - {transaction.get('type')} Leather (Qty: {transaction.get('quantity')}) - {transaction.get('description')}",
            "type": "Transaction",
            "debit": transaction.get("price", 0),
            "credit": 0,
            "source": transaction.get("leatherSource"),
            "leatherType": transaction.get("type")
        })
    
    # Add payments as credits
    for payment in payments:
        statement_entries.append({
            "date": payment.get("date"),
            "reference": payment.get("logId"),
            "description": f"Payment Made - {payment.get('leatherType')} Leather ({payment.get('assocMonth')})",
            "type": "Payment",
            "debit": 0,
            "credit": payment.get("paymentMade", 0),
            "leatherType": payment.get("leatherType")
        })
    
    # Sort by date
    statement_entries.sort(key=lambda x: x["date"] if x["date"] else datetime.min.date())
    
    # Calculate running balance
    running_balance = 0
    for entry in statement_entries:
        running_balance += entry["debit"] - entry["credit"]
        entry["balance"] = running_balance
    
    # Calculate summary
    total_purchases = sum(t.get("price", 0) for t in transactions)
    total_payments = sum(p.get("paymentMade", 0) for p in payments)
    outstanding_balance = total_purchases - total_payments
    
    return {
        "sellerName": seller_name,
        "summary": {
            "totalPurchases": total_purchases,
            "totalPayments": total_payments,
            "outstandingBalance": outstanding_balance,
            "transactionCount": len(transactions),
            "paymentCount": len(payments),
            "statementPeriod": "All Time"
        },
        "statement": statement_entries
    }
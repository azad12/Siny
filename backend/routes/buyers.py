from fastapi import APIRouter, HTTPException, status
from typing import List, Dict, Any
from datetime import datetime

from models import (
    BuyerTransaction, BuyerTransactionCreate,
    BuyerPayment, BuyerPaymentCreate,
    BuyerSummary
)
from database import (
    buyer_transactions_collection, buyer_payments_collection,
    prepare_for_mongo, parse_from_mongo, generate_log_id
)

router = APIRouter(prefix="/buyers", tags=["Buyer Management"])

# Buyer Transactions
@router.get("/transactions", response_model=List[BuyerTransaction])
async def get_buyer_transactions() -> List[BuyerTransaction]:
    """Get all buyer transactions"""
    transactions_data = await buyer_transactions_collection.find().to_list(length=None)
    transactions = [BuyerTransaction(**parse_from_mongo(t)) for t in transactions_data]
    return transactions

@router.post("/transactions", response_model=BuyerTransaction)
async def create_buyer_transaction(transaction_data: BuyerTransactionCreate) -> BuyerTransaction:
    """Create a new buyer transaction"""
    # Generate log ID
    log_id = generate_log_id("BP")
    
    # Create transaction
    transaction_dict = transaction_data.dict()
    transaction_dict["logId"] = log_id
    transaction = BuyerTransaction(**transaction_dict)
    
    # Prepare for MongoDB
    mongo_data = prepare_for_mongo(transaction.dict())
    
    # Insert into database
    result = await buyer_transactions_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create transaction"
        )
    
    return transaction

@router.put("/transactions/{transaction_id}", response_model=BuyerTransaction)
async def update_buyer_transaction(transaction_id: str, transaction_update: BuyerTransactionCreate) -> BuyerTransaction:
    """Update a buyer transaction by logId"""
    existing_transaction = await buyer_transactions_collection.find_one({"logId": transaction_id})
    if not existing_transaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found"
        )
    
    update_data = transaction_update.dict()
    update_data["updatedOn"] = datetime.utcnow()
    prepared_data = prepare_for_mongo(update_data)
    
    result = await buyer_transactions_collection.update_one(
        {"logId": transaction_id},
        {"$set": prepared_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update transaction"
        )
    
    updated_data = await buyer_transactions_collection.find_one({"logId": transaction_id})
    updated_transaction = parse_from_mongo(updated_data)
    return BuyerTransaction(**updated_transaction)

@router.delete("/transactions/{transaction_id}")
async def delete_buyer_transaction(transaction_id: str):
    """Delete a buyer transaction by logId"""
    result = await buyer_transactions_collection.delete_one({"logId": transaction_id})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found"
        )
    
    return {"message": "Transaction deleted successfully"}

# Buyer Payments
@router.get("/payments", response_model=List[BuyerPayment])
async def get_buyer_payments() -> List[BuyerPayment]:
    """Get all buyer payments"""
    payments_data = await buyer_payments_collection.find().to_list(length=None)
    payments = [BuyerPayment(**parse_from_mongo(p)) for p in payments_data]
    return payments

@router.post("/payments", response_model=BuyerPayment)
async def create_buyer_payment(payment_data: BuyerPaymentCreate) -> BuyerPayment:
    """Create a new buyer payment"""
    log_id = generate_log_id("BPP")
    
    payment_dict = payment_data.dict()
    payment_dict["logId"] = log_id
    payment = BuyerPayment(**payment_dict)
    
    mongo_data = prepare_for_mongo(payment.dict())
    
    result = await buyer_payments_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create payment"
        )
    
    return payment

@router.put("/payments/{payment_id}", response_model=BuyerPayment)
async def update_buyer_payment(payment_id: str, payment_update: BuyerPaymentCreate) -> BuyerPayment:
    """Update a buyer payment by logId"""
    existing_payment = await buyer_payments_collection.find_one({"logId": payment_id})
    if not existing_payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    update_data = payment_update.dict()
    update_data["updatedOn"] = datetime.utcnow()
    prepared_data = prepare_for_mongo(update_data)
    
    result = await buyer_payments_collection.update_one(
        {"logId": payment_id},
        {"$set": prepared_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update payment"
        )
    
    updated_data = await buyer_payments_collection.find_one({"logId": payment_id})
    updated_payment = parse_from_mongo(updated_data)
    return BuyerPayment(**updated_payment)

@router.delete("/payments/{payment_id}")
async def delete_buyer_payment(payment_id: str):
    """Delete a buyer payment"""
    result = await buyer_payments_collection.delete_one({"id": payment_id})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    return {"message": "Payment deleted successfully"}

# Buyer Dashboard
@router.get("/dashboard", response_model=BuyerSummary)
async def get_buyer_dashboard() -> BuyerSummary:
    """Get buyer summary data for dashboard"""
    transactions_data = await buyer_transactions_collection.find().to_list(length=None)
    payments_data = await buyer_payments_collection.find().to_list(length=None)
    
    transactions = [parse_from_mongo(t) for t in transactions_data]
    payments = [parse_from_mongo(p) for p in payments_data]
    
    total_transactions = sum(t.get("price", 0) for t in transactions)
    total_payments = sum(p.get("paymentMade", 0) for p in payments)
    remaining_payment = total_transactions - total_payments
    
    return BuyerSummary(
        totalTransactions=total_transactions,
        totalPayments=total_payments,
        remainingPayment=remaining_payment
    )

# Buyer Detailed Statement
@router.get("/statement/{buyer_name}")
async def get_buyer_detailed_statement(buyer_name: str) -> Dict[str, Any]:
    """Get detailed statement for a specific buyer"""
    transactions_data = await buyer_transactions_collection.find(
        {"buyerName": buyer_name}
    ).to_list(length=None)
    
    payments_data = await buyer_payments_collection.find(
        {"buyerName": buyer_name}
    ).to_list(length=None)
    
    transactions = [parse_from_mongo(t) for t in transactions_data]
    payments = [parse_from_mongo(p) for p in payments_data]
    
    statement_entries = []
    
    # Add transactions as credits (money they owe us)
    for transaction in transactions:
        statement_entries.append({
            "date": transaction.get("saleDate"),
            "reference": transaction.get("logId"),
            "description": f"Sale - {transaction.get('type')} Leather (Qty: {transaction.get('quantity')}) - {transaction.get('description')}",
            "type": "Sale",
            "debit": 0,
            "credit": transaction.get("price", 0),
            "leatherType": transaction.get("type"),
            "dueDate": transaction.get("paymentDueDate")
        })
    
    # Add payments as debits (reduces what they owe)
    for payment in payments:
        statement_entries.append({
            "date": payment.get("date"),
            "reference": payment.get("logId"),
            "description": f"Payment Received",
            "type": "Payment",
            "debit": payment.get("paymentMade", 0),
            "credit": 0
        })
    
    # Sort by date
    statement_entries.sort(key=lambda x: x["date"] if x["date"] else datetime.min.date())
    
    # Calculate running balance (positive = they owe us)
    running_balance = 0
    for entry in statement_entries:
        running_balance += entry["credit"] - entry["debit"]
        entry["balance"] = running_balance
    
    # Calculate summary
    total_sales = sum(t.get("price", 0) for t in transactions)
    total_payments = sum(p.get("paymentMade", 0) for p in payments)
    outstanding_balance = total_sales - total_payments
    
    return {
        "buyerName": buyer_name,
        "summary": {
            "totalSales": total_sales,
            "totalPayments": total_payments,
            "outstandingBalance": outstanding_balance,
            "transactionCount": len(transactions),
            "paymentCount": len(payments),
            "statementPeriod": "All Time"
        },
        "statement": statement_entries
    }
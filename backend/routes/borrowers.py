from fastapi import APIRouter, HTTPException, status
from typing import List
from datetime import datetime

from models import (
    BorrowerTransaction, BorrowerTransactionCreate,
    BorrowerPayment, BorrowerPaymentCreate,
    BorrowerSummary
)
from database import (
    borrower_transactions_collection, borrower_payments_collection,
    prepare_for_mongo, parse_from_mongo, generate_log_id
)

router = APIRouter(prefix="/borrowers", tags=["Borrower Management"])

# Borrower Transactions
@router.get("/transactions", response_model=List[BorrowerTransaction])
async def get_borrower_transactions() -> List[BorrowerTransaction]:
    """Get all borrower transactions"""
    transactions_data = await borrower_transactions_collection.find().to_list(length=None)
    transactions = [BorrowerTransaction(**parse_from_mongo(t)) for t in transactions_data]
    return transactions

@router.post("/transactions", response_model=BorrowerTransaction)
async def create_borrower_transaction(transaction_data: BorrowerTransactionCreate) -> BorrowerTransaction:
    """Create a new borrower transaction"""
    log_id = generate_log_id("BT")
    
    transaction_dict = transaction_data.dict()
    transaction_dict["logId"] = log_id
    transaction = BorrowerTransaction(**transaction_dict)
    
    mongo_data = prepare_for_mongo(transaction.dict())
    
    result = await borrower_transactions_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create transaction"
        )
    
    return transaction

# Borrower Payments
@router.get("/payments", response_model=List[BorrowerPayment])
async def get_borrower_payments() -> List[BorrowerPayment]:
    """Get all borrower payments"""
    payments_data = await borrower_payments_collection.find().to_list(length=None)
    payments = [BorrowerPayment(**parse_from_mongo(p)) for p in payments_data]
    return payments

@router.post("/payments", response_model=BorrowerPayment)
async def create_borrower_payment(payment_data: BorrowerPaymentCreate) -> BorrowerPayment:
    """Create a new borrower payment"""
    log_id = generate_log_id("BRP")
    
    payment_dict = payment_data.dict()
    payment_dict["logId"] = log_id
    payment = BorrowerPayment(**payment_dict)
    
    mongo_data = prepare_for_mongo(payment.dict())
    
    result = await borrower_payments_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create payment"
        )
    
    return payment

# Borrower Summary
@router.get("/summary", response_model=BorrowerSummary)
async def get_borrower_summary() -> BorrowerSummary:
    """Get borrower summary data"""
    transactions_data = await borrower_transactions_collection.find().to_list(length=None)
    payments_data = await borrower_payments_collection.find().to_list(length=None)
    
    transactions = [parse_from_mongo(t) for t in transactions_data]
    payments = [parse_from_mongo(p) for p in payments_data]
    
    total_borrowed = sum(t.get("amountBorrowed", 0) for t in transactions)
    total_payments = sum(p.get("paymentMade", 0) for p in payments)
    remaining = total_borrowed - total_payments
    
    return BorrowerSummary(
        totalBorrowed=total_borrowed,
        totalPayments=total_payments,
        remaining=remaining
    )
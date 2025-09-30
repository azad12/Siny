from fastapi import APIRouter, HTTPException, status
from typing import List
from datetime import datetime

from models import (
    TannerTransaction, TannerTransactionCreate,
    TannerPayment, TannerPaymentCreate,
    TannerSummary
)
from database import (
    tanner_transactions_collection, tanner_payments_collection,
    prepare_for_mongo, parse_from_mongo, generate_log_id
)

router = APIRouter(prefix="/tanners", tags=["Tanner Management"])

# Tanner Transactions
@router.get("/transactions", response_model=List[TannerTransaction])
async def get_tanner_transactions() -> List[TannerTransaction]:
    """Get all tanner transactions"""
    transactions_data = await tanner_transactions_collection.find().to_list(length=None)
    transactions = [TannerTransaction(**parse_from_mongo(t)) for t in transactions_data]
    return transactions

@router.post("/transactions", response_model=TannerTransaction)
async def create_tanner_transaction(transaction_data: TannerTransactionCreate) -> TannerTransaction:
    """Create a new tanner transaction"""
    log_id = generate_log_id("TT")
    
    transaction_dict = transaction_data.dict()
    transaction_dict["logId"] = log_id
    transaction = TannerTransaction(**transaction_dict)
    
    mongo_data = prepare_for_mongo(transaction.dict())
    
    result = await tanner_transactions_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create transaction"
        )
    
    return transaction

# Tanner Payments
@router.get("/payments", response_model=List[TannerPayment])
async def get_tanner_payments() -> List[TannerPayment]:
    """Get all tanner payments"""
    payments_data = await tanner_payments_collection.find().to_list(length=None)
    payments = [TannerPayment(**parse_from_mongo(p)) for p in payments_data]
    return payments

@router.post("/payments", response_model=TannerPayment)
async def create_tanner_payment(payment_data: TannerPaymentCreate) -> TannerPayment:
    """Create a new tanner payment"""
    log_id = generate_log_id("TP")
    
    payment_dict = payment_data.dict()
    payment_dict["logId"] = log_id
    payment = TannerPayment(**payment_dict)
    
    mongo_data = prepare_for_mongo(payment.dict())
    
    result = await tanner_payments_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create payment"
        )
    
    return payment

# Tanner Summary
@router.get("/summary", response_model=TannerSummary)
async def get_tanner_summary() -> TannerSummary:
    """Get tanner summary data"""
    transactions_data = await tanner_transactions_collection.find().to_list(length=None)
    payments_data = await tanner_payments_collection.find().to_list(length=None)
    
    transactions = [parse_from_mongo(t) for t in transactions_data]
    payments = [parse_from_mongo(p) for p in payments_data]
    
    total_charges = sum(t.get("tanningCharges", 0) for t in transactions)
    total_payments = sum(p.get("paymentMade", 0) for p in payments)
    remaining = total_charges - total_payments
    
    return TannerSummary(
        totalCharges=total_charges,
        totalPayments=total_payments,
        remaining=remaining
    )
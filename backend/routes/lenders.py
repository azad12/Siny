from fastapi import APIRouter, HTTPException, status
from typing import List, Dict, Any
from datetime import datetime

from models import (
    LenderTransaction, LenderTransactionCreate,
    LenderPayment, LenderPaymentCreate,
    InvestmentTransaction, InvestmentTransactionCreate,
    LenderSummary
)
from database import (
    lender_transactions_collection, lender_payments_collection, investment_transactions_collection,
    prepare_for_mongo, parse_from_mongo, generate_log_id
)

router = APIRouter(prefix="/lenders", tags=["Lender Management"])

# Lender Transactions
@router.get("/transactions", response_model=List[LenderTransaction])
async def get_lender_transactions() -> List[LenderTransaction]:
    """Get all lender transactions"""
    transactions_data = await lender_transactions_collection.find().to_list(length=None)
    transactions = [LenderTransaction(**parse_from_mongo(t)) for t in transactions_data]
    return transactions

@router.post("/transactions", response_model=LenderTransaction)
async def create_lender_transaction(transaction_data: LenderTransactionCreate) -> LenderTransaction:
    """Create a new lender transaction"""
    log_id = generate_log_id("LT")
    
    transaction_dict = transaction_data.dict()
    transaction_dict["logId"] = log_id
    transaction = LenderTransaction(**transaction_dict)
    
    mongo_data = prepare_for_mongo(transaction.dict())
    
    result = await lender_transactions_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create transaction"
        )
    
    return transaction

# Lender Payments
@router.get("/payments", response_model=List[LenderPayment])
async def get_lender_payments() -> List[LenderPayment]:
    """Get all lender payments"""
    payments_data = await lender_payments_collection.find().to_list(length=None)
    payments = [LenderPayment(**parse_from_mongo(p)) for p in payments_data]
    return payments

@router.post("/payments", response_model=LenderPayment)
async def create_lender_payment(payment_data: LenderPaymentCreate) -> LenderPayment:
    """Create a new lender payment"""
    log_id = generate_log_id("LP")
    
    payment_dict = payment_data.dict()
    payment_dict["logId"] = log_id
    payment = LenderPayment(**payment_dict)
    
    mongo_data = prepare_for_mongo(payment.dict())
    
    result = await lender_payments_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create payment"
        )
    
    return payment

# Investment Transactions
@router.get("/investments", response_model=List[InvestmentTransaction])
async def get_investment_transactions() -> List[InvestmentTransaction]:
    """Get all investment transactions"""
    investments_data = await investment_transactions_collection.find().to_list(length=None)
    investments = [InvestmentTransaction(**parse_from_mongo(i)) for i in investments_data]
    return investments

@router.post("/investments", response_model=InvestmentTransaction)
async def create_investment_transaction(investment_data: InvestmentTransactionCreate) -> InvestmentTransaction:
    """Create a new investment transaction"""
    log_id = generate_log_id("IT")
    
    investment_dict = investment_data.dict()
    investment_dict["logId"] = log_id
    investment = InvestmentTransaction(**investment_dict)
    
    mongo_data = prepare_for_mongo(investment.dict())
    
    result = await investment_transactions_collection.insert_one(mongo_data)
    
    if not result.inserted_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create investment"
        )
    
    return investment

# Lender Summary
@router.get("/summary", response_model=LenderSummary)
async def get_lender_summary() -> LenderSummary:
    """Get lender summary data"""
    transactions_data = await lender_transactions_collection.find().to_list(length=None)
    payments_data = await lender_payments_collection.find().to_list(length=None)
    investments_data = await investment_transactions_collection.find().to_list(length=None)
    
    transactions = [parse_from_mongo(t) for t in transactions_data]
    payments = [parse_from_mongo(p) for p in payments_data]
    investments = [parse_from_mongo(i) for i in investments_data]
    
    total_lent = sum(t.get("amountLent", 0) for t in transactions)
    total_payments = sum(p.get("paymentMade", 0) for p in payments)
    total_investments = sum(i.get("investmentAmount", 0) for i in investments)
    remaining = total_lent - total_payments
    
    return LenderSummary(
        totalLent=total_lent,
        totalPayments=total_payments,
        remaining=remaining,
        totalInvestments=total_investments
    )
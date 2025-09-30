from fastapi import APIRouter
from typing import Dict, Any, List
from datetime import datetime, date
from collections import defaultdict

from models import FinancialOverview
from database import (
    seller_transactions_collection, seller_payments_collection,
    buyer_transactions_collection, buyer_payments_collection,
    lender_transactions_collection, lender_payments_collection,
    borrower_transactions_collection, borrower_payments_collection,
    tanner_transactions_collection, tanner_payments_collection,
    expenses_collection,
    parse_from_mongo
)

router = APIRouter(prefix="/analytics", tags=["Analytics & Reports"])

@router.get("/financial", response_model=FinancialOverview)
async def get_financial_overview() -> FinancialOverview:
    """Get comprehensive financial overview"""
    
    # Get all data from collections
    seller_transactions = [parse_from_mongo(t) for t in await seller_transactions_collection.find().to_list(length=None)]
    seller_payments = [parse_from_mongo(p) for p in await seller_payments_collection.find().to_list(length=None)]
    
    buyer_transactions = [parse_from_mongo(t) for t in await buyer_transactions_collection.find().to_list(length=None)]
    buyer_payments = [parse_from_mongo(p) for p in await buyer_payments_collection.find().to_list(length=None)]
    
    lender_transactions = [parse_from_mongo(t) for t in await lender_transactions_collection.find().to_list(length=None)]
    lender_payments = [parse_from_mongo(p) for p in await lender_payments_collection.find().to_list(length=None)]
    
    expenses_data = [parse_from_mongo(e) for e in await expenses_collection.find().to_list(length=None)]
    
    # Calculate seller summary
    seller_total_transactions = sum(t.get("price", 0) for t in seller_transactions)
    seller_total_payments = sum(p.get("paymentMade", 0) for p in seller_payments)
    seller_remaining = seller_total_transactions - seller_total_payments
    
    # Calculate buyer summary
    buyer_total_transactions = sum(t.get("price", 0) for t in buyer_transactions)
    buyer_total_payments = sum(p.get("paymentMade", 0) for p in buyer_payments)
    buyer_remaining = buyer_total_transactions - buyer_total_payments
    
    # Calculate lender summary
    lender_total_lent = sum(t.get("amountLent", 0) for t in lender_transactions)
    lender_total_payments = sum(p.get("paymentMade", 0) for p in lender_payments)
    lender_remaining = lender_total_lent - lender_total_payments
    
    # Calculate expenses
    closed_expenses = sum(e.get("amount", 0) for e in expenses_data 
                         if e.get("status") in ["Closed", "Finalized"])
    open_expenses = sum(e.get("amount", 0) for e in expenses_data 
                       if e.get("status") == "Open")
    
    # Calculate financial overview
    # Cash in Hand = Revenue from buyers - Payments to sellers - Expenses - Outstanding to lenders
    remaining_cash = buyer_total_payments - seller_total_payments - closed_expenses - lender_remaining
    
    # Net Outstanding = What buyers owe us - What we owe sellers - Open expenses
    net_outstanding = buyer_remaining - seller_remaining - open_expenses
    
    return FinancialOverview(
        # Cash in Hand components
        buyerRevenue=buyer_total_payments,
        sellerPayments=seller_total_payments,
        expenses=closed_expenses,
        lenderRemaining=lender_remaining,
        
        # Outstanding on Paper
        buyerRemaining=buyer_remaining,
        sellerRemaining=seller_remaining,
        openExpenses=open_expenses,
        
        # Calculated values
        remainingCash=remaining_cash,
        netOutstanding=net_outstanding
    )

@router.get("/expenses")
async def get_expense_analytics() -> Dict[str, Any]:
    """Get expense analytics by category and month"""
    
    expenses_data = [parse_from_mongo(e) for e in await expenses_collection.find().to_list(length=None)]
    
    # Group by category
    by_category = defaultdict(lambda: {"count": 0, "total": 0, "closed": 0, "open": 0})
    
    # Group by month
    by_month = defaultdict(lambda: {"count": 0, "total": 0, "closed": 0, "open": 0})
    
    total_expenses = 0
    total_closed = 0
    total_open = 0
    
    for expense in expenses_data:
        category = expense.get("category", "Unknown")
        amount = expense.get("amount", 0)
        status = expense.get("status", "Unknown")
        expense_date = expense.get("date")
        
        # Category analytics
        by_category[category]["count"] += 1
        by_category[category]["total"] += amount
        
        if status in ["Closed", "Finalized"]:
            by_category[category]["closed"] += amount
            total_closed += amount
        elif status == "Open":
            by_category[category]["open"] += amount
            total_open += amount
        
        # Monthly analytics
        if expense_date:
            if isinstance(expense_date, str):
                month_key = expense_date[:7]  # YYYY-MM
            else:
                month_key = expense_date.strftime("%Y-%m")
            
            by_month[month_key]["count"] += 1
            by_month[month_key]["total"] += amount
            
            if status in ["Closed", "Finalized"]:
                by_month[month_key]["closed"] += amount
            elif status == "Open":
                by_month[month_key]["open"] += amount
        
        total_expenses += amount
    
    return {
        "summary": {
            "totalExpenses": total_expenses,
            "totalClosed": total_closed,
            "totalOpen": total_open,
            "categoryCount": len(by_category),
            "averageExpense": total_expenses / len(expenses_data) if expenses_data else 0
        },
        "byCategory": dict(by_category),
        "byMonth": dict(by_month)
    }

@router.get("/purchases")
async def get_purchase_analytics() -> Dict[str, Any]:
    """Get seller purchase analytics"""
    
    seller_transactions = [parse_from_mongo(t) for t in await seller_transactions_collection.find().to_list(length=None)]
    seller_payments = [parse_from_mongo(p) for p in await seller_payments_collection.find().to_list(length=None)]
    
    # Group by leather type
    by_leather_type = defaultdict(lambda: {"quantity": 0, "amount": 0, "count": 0})
    
    # Group by seller
    by_seller = defaultdict(lambda: {"transactions": 0, "payments": 0, "quantity": 0, "count": 0})
    
    # Group by month
    by_month = defaultdict(lambda: {"transactions": 0, "quantity": 0, "count": 0})
    
    total_amount = 0
    total_quantity = 0
    
    # Analyze transactions
    for transaction in seller_transactions:
        leather_type = transaction.get("type", "Unknown")
        amount = transaction.get("price", 0)
        quantity = transaction.get("quantity", 0)
        seller_name = transaction.get("sellerName", "Unknown")
        purchase_date = transaction.get("purchaseDate")
        
        # By leather type
        by_leather_type[leather_type]["amount"] += amount
        by_leather_type[leather_type]["quantity"] += quantity
        by_leather_type[leather_type]["count"] += 1
        
        # By seller
        by_seller[seller_name]["transactions"] += amount
        by_seller[seller_name]["quantity"] += quantity
        by_seller[seller_name]["count"] += 1
        
        # By month
        if purchase_date:
            if isinstance(purchase_date, str):
                month_key = purchase_date[:7]  # YYYY-MM
            else:
                month_key = purchase_date.strftime("%Y-%m")
            
            by_month[month_key]["transactions"] += amount
            by_month[month_key]["quantity"] += quantity
            by_month[month_key]["count"] += 1
        
        total_amount += amount
        total_quantity += quantity
    
    # Add payment data to seller analysis
    for payment in seller_payments:
        seller_name = payment.get("sellerName", "Unknown")
        amount = payment.get("paymentMade", 0)
        
        by_seller[seller_name]["payments"] += amount
    
    # Calculate remaining payments for each seller
    for seller_data in by_seller.values():
        seller_data["remaining"] = seller_data["transactions"] - seller_data["payments"]
    
    return {
        "summary": {
            "totalTransactions": total_amount,
            "totalQuantity": total_quantity,
            "transactionCount": len(seller_transactions),
            "averagePrice": total_amount / total_quantity if total_quantity > 0 else 0,
            "uniqueSellers": len(by_seller)
        },
        "byLeatherType": dict(by_leather_type),
        "bySeller": dict(by_seller),
        "byMonth": dict(by_month)
    }

@router.get("/monthly/{year}/{month}")
async def get_monthly_analytics(year: int, month: int) -> Dict[str, Any]:
    """Get comprehensive analytics for a specific month"""
    
    # Create date range for the month
    month_start = f"{year}-{month:02d}-01"
    if month == 12:
        next_month_start = f"{year + 1}-01-01"
    else:
        next_month_start = f"{year}-{month + 1:02d}-01"
    
    # Get all transactions and payments for the month
    seller_transactions = [
        parse_from_mongo(t) for t in await seller_transactions_collection.find({
            "purchaseDate": {"$gte": month_start, "$lt": next_month_start}
        }).to_list(length=None)
    ]
    
    buyer_transactions = [
        parse_from_mongo(t) for t in await buyer_transactions_collection.find({
            "saleDate": {"$gte": month_start, "$lt": next_month_start}
        }).to_list(length=None)
    ]
    
    seller_payments = [
        parse_from_mongo(p) for p in await seller_payments_collection.find({
            "date": {"$gte": month_start, "$lt": next_month_start}
        }).to_list(length=None)
    ]
    
    buyer_payments = [
        parse_from_mongo(p) for p in await buyer_payments_collection.find({
            "date": {"$gte": month_start, "$lt": next_month_start}
        }).to_list(length=None)
    ]
    
    expenses_data = [
        parse_from_mongo(e) for e in await expenses_collection.find({
            "date": {"$gte": month_start, "$lt": next_month_start}
        }).to_list(length=None)
    ]
    
    # Calculate monthly summary
    monthly_purchases = sum(t.get("price", 0) for t in seller_transactions)
    monthly_sales = sum(t.get("price", 0) for t in buyer_transactions)
    monthly_seller_payments = sum(p.get("paymentMade", 0) for p in seller_payments)
    monthly_buyer_payments = sum(p.get("paymentMade", 0) for p in buyer_payments)
    monthly_expenses = sum(e.get("amount", 0) for e in expenses_data)
    
    # Calculate profit/loss
    gross_profit = monthly_sales - monthly_purchases
    net_cash_flow = monthly_buyer_payments - monthly_seller_payments - monthly_expenses
    
    return {
        "period": f"{year}-{month:02d}",
        "summary": {
            "totalPurchases": monthly_purchases,
            "totalSales": monthly_sales,
            "grossProfit": gross_profit,
            "sellerPayments": monthly_seller_payments,
            "buyerPayments": monthly_buyer_payments,
            "expenses": monthly_expenses,
            "netCashFlow": net_cash_flow
        },
        "transactions": {
            "sellerTransactions": len(seller_transactions),
            "buyerTransactions": len(buyer_transactions),
            "sellerPayments": len(seller_payments),
            "buyerPayments": len(buyer_payments),
            "expenses": len(expenses_data)
        },
        "details": {
            "purchases": seller_transactions,
            "sales": buyer_transactions,
            "sellerPayments": seller_payments,
            "buyerPayments": buyer_payments,
            "expenses": expenses_data
        }
    }
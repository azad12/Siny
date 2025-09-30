import asyncio
from datetime import datetime, date
import hashlib
from database import (
    users_collection, seller_transactions_collection, seller_payments_collection,
    buyer_transactions_collection, buyer_payments_collection,
    lender_transactions_collection, lender_payments_collection,
    expenses_collection, prepare_for_mongo
)
from models import UserRole, LeatherType, ExpenseStatus
import uuid

def simple_hash(password: str) -> str:
    """Simple password hashing for seeding purposes"""
    return hashlib.sha256(password.encode()).hexdigest()

async def seed_users():
    """Seed initial users"""
    users_data = [
        {
            "id": str(uuid.uuid4()),
            "userId": "admin_user",
            "password": "admin123",  # Will use simple validation during login for demo
            "firstName": "John",
            "lastName": "Admin",
            "role": UserRole.ADMIN.value,
            "phone": "9876543210",
            "email": "admin@company.com",
            "address": "Main Street, City, State",
            "createdOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "userId": "seller_1",
            "password": "seller123",  # Will use simple validation during login for demo
            "firstName": "Rajesh",
            "lastName": "Kumar",
            "role": UserRole.SELLER.value,
            "phone": "9876543211",
            "email": "rajesh@gmail.com",
            "address": "Leather Market, Siwan, Bihar",
            "createdOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "userId": "buyer_1",
            "password": "buyer123",  # Will use simple validation during login for demo
            "firstName": "Amit",
            "lastName": "Shah",
            "role": UserRole.BUYER.value,
            "phone": "9876543212",
            "email": "amit@gmail.com",
            "address": "Industrial Area, Kolkata, West Bengal",
            "createdOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "userId": "lender_1",
            "password": "lender123",  # Will use simple validation during login for demo
            "firstName": "Suresh",
            "lastName": "Jain",
            "role": UserRole.LENDER.value,
            "phone": "9876543213",
            "email": "suresh@gmail.com",
            "address": "Business District, Mumbai, Maharashtra",
            "createdOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        }
    ]
    
    # Clear existing users
    await users_collection.delete_many({})
    
    # Insert new users
    for user_data in users_data:
        prepared_data = prepare_for_mongo(user_data)
        await users_collection.insert_one(prepared_data)
    
    print("✅ Users seeded successfully")

async def seed_seller_data():
    """Seed seller transactions and payments"""
    # Clear existing data
    await seller_transactions_collection.delete_many({})
    await seller_payments_collection.delete_many({})
    
    # Seller Transactions
    seller_transactions = [
        {
            "id": str(uuid.uuid4()),
            "logId": "T202501151200001",
            "sellerId": "seller_1",
            "sellerName": "Rajesh Kumar",
            "sellerPhone": "9876543211",
            "type": LeatherType.RAW.value,
            "quantity": 100,
            "description": "{A: 60, K: 40}",
            "price": 150000,
            "leatherSource": "Siwan Merchant",
            "purchaseDate": date(2025, 1, 10),
            "loggedBy": "John Admin",
            "loggedOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "logId": "T202501151200002",
            "sellerId": "seller_1",
            "sellerName": "Rajesh Kumar",
            "sellerPhone": "9876543211",
            "type": LeatherType.BLUE.value,
            "quantity": 50,
            "description": "Foot: 25.5",
            "price": 75000,
            "leatherSource": "Kolkata Merchant",
            "purchaseDate": date(2025, 1, 12),
            "loggedBy": "John Admin",
            "loggedOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        }
    ]
    
    # Seller Payments
    seller_payments = [
        {
            "id": str(uuid.uuid4()),
            "logId": "SP202501151200001",
            "sellerId": "seller_1",
            "sellerName": "Rajesh Kumar",
            "paymentMade": 50000,
            "date": date(2025, 1, 14),
            "leatherType": LeatherType.RAW.value,
            "assocMonth": date(2025, 1, 1),
            "loggedBy": "John Admin",
            "loggedOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        }
    ]
    
    # Insert seller data
    for transaction in seller_transactions:
        prepared_data = prepare_for_mongo(transaction)
        await seller_transactions_collection.insert_one(prepared_data)
    
    for payment in seller_payments:
        prepared_data = prepare_for_mongo(payment)
        await seller_payments_collection.insert_one(prepared_data)
    
    print("✅ Seller data seeded successfully")

async def seed_buyer_data():
    """Seed buyer transactions and payments"""
    # Clear existing data
    await buyer_transactions_collection.delete_many({})
    await buyer_payments_collection.delete_many({})
    
    # Buyer Transactions
    buyer_transactions = [
        {
            "id": str(uuid.uuid4()),
            "logId": "BP202501151200001",
            "buyerId": "buyer_1",
            "buyerName": "Amit Shah",
            "buyerPhone": "9876543212",
            "type": LeatherType.BLUE.value,
            "quantity": 30,
            "description": "Foot: 15.5",
            "price": 90000,
            "saleDate": date(2025, 1, 13),
            "paymentDueDate": date(2025, 2, 13),
            "loggedBy": "John Admin",
            "loggedOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        }
    ]
    
    # Buyer Payments
    buyer_payments = [
        {
            "id": str(uuid.uuid4()),
            "logId": "BPP202501151200001",
            "buyerId": "buyer_1",
            "buyerName": "Amit Shah",
            "paymentMade": 40000,
            "date": date(2025, 1, 14),
            "loggedBy": "John Admin",
            "loggedOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        }
    ]
    
    # Insert buyer data
    for transaction in buyer_transactions:
        prepared_data = prepare_for_mongo(transaction)
        await buyer_transactions_collection.insert_one(prepared_data)
    
    for payment in buyer_payments:
        prepared_data = prepare_for_mongo(payment)
        await buyer_payments_collection.insert_one(prepared_data)
    
    print("✅ Buyer data seeded successfully")

async def seed_lender_data():
    """Seed lender transactions and payments"""
    # Clear existing data
    await lender_transactions_collection.delete_many({})
    await lender_payments_collection.delete_many({})
    
    # Lender Transactions
    lender_transactions = [
        {
            "id": str(uuid.uuid4()),
            "logId": "LT202501151200001",
            "lenderId": "lender_1",
            "lenderName": "Suresh Jain",
            "amountLent": 200000,
            "date": date(2025, 1, 10),
            "comment": "Business loan for raw material",
            "loggedBy": "John Admin",
            "loggedOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        }
    ]
    
    # Lender Payments
    lender_payments = [
        {
            "id": str(uuid.uuid4()),
            "logId": "LP202501151200001",
            "lenderId": "lender_1",
            "lenderName": "Suresh Jain",
            "paymentMade": 50000,
            "date": date(2025, 1, 14),
            "assocMonth": date(2025, 1, 1),
            "comment": "Partial repayment",
            "loggedBy": "John Admin",
            "loggedOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        }
    ]
    
    # Insert lender data
    for transaction in lender_transactions:
        prepared_data = prepare_for_mongo(transaction)
        await lender_transactions_collection.insert_one(prepared_data)
    
    for payment in lender_payments:
        prepared_data = prepare_for_mongo(payment)
        await lender_payments_collection.insert_one(prepared_data)
    
    print("✅ Lender data seeded successfully")

async def seed_expenses():
    """Seed expense data"""
    # Clear existing data
    await expenses_collection.delete_many({})
    
    expenses_data = [
        {
            "id": str(uuid.uuid4()),
            "logId": "EX202501151200001",
            "category": "Leather Tanning",
            "amount": 25000,
            "date": date(2025, 1, 12),
            "assocMonth": date(2025, 1, 1),
            "commentary": "Tanning charges for raw leather batch",
            "receiptPath": None,
            "status": ExpenseStatus.CLOSED.value,
            "finalizedOn": None,
            "loggedBy": "John Admin",
            "loggedOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "logId": "EX202501151200002",
            "category": "Transportation",
            "amount": 5000,
            "date": date(2025, 1, 13),
            "assocMonth": date(2025, 1, 1),
            "commentary": "Delivery from Siwan to Kolkata",
            "receiptPath": None,
            "status": ExpenseStatus.CLOSED.value,
            "finalizedOn": None,
            "loggedBy": "John Admin",
            "loggedOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        },
        {
            "id": str(uuid.uuid4()),
            "logId": "OE202501151200001",
            "category": "Electricity Bill",
            "amount": 15000,
            "date": date(2025, 1, 15),
            "assocMonth": None,
            "commentary": "Monthly electricity bill",
            "receiptPath": None,
            "status": ExpenseStatus.OPEN.value,
            "finalizedOn": None,
            "loggedBy": "John Admin",
            "loggedOn": datetime.utcnow(),
            "updatedOn": datetime.utcnow()
        }
    ]
    
    # Insert expenses
    for expense in expenses_data:
        prepared_data = prepare_for_mongo(expense)
        await expenses_collection.insert_one(prepared_data)
    
    print("✅ Expenses seeded successfully")

async def main():
    """Main seeding function"""
    print("🌱 Starting data seeding...")
    
    await seed_users()
    await seed_seller_data()
    await seed_buyer_data()
    await seed_lender_data()
    await seed_expenses()
    
    print("🎉 All data seeded successfully!")

if __name__ == "__main__":
    asyncio.run(main())
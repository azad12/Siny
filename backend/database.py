from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, date, time, timezone
import os
from typing import Dict, Any, List
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.environ.get('DB_NAME', 'test_database')
client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

def generate_log_id(prefix: str) -> str:
    """Generate unique log ID with prefix"""
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    import random
    random_suffix = f"{random.randint(100, 999):03d}"
    return f"{prefix}{timestamp}{random_suffix}"

def prepare_for_mongo(data: Dict[str, Any]) -> Dict[str, Any]:
    """Prepare data for MongoDB storage by converting date/time objects to strings"""
    prepared = data.copy()
    
    for key, value in prepared.items():
        if isinstance(value, date) and not isinstance(value, datetime):
            prepared[key] = value.isoformat()
        elif isinstance(value, time):
            prepared[key] = value.strftime('%H:%M:%S')
        elif isinstance(value, datetime):
            # Convert to UTC timezone-aware datetime
            if value.tzinfo is None:
                value = value.replace(tzinfo=timezone.utc)
            prepared[key] = value.isoformat()
    
    return prepared

def parse_from_mongo(item: Dict[str, Any]) -> Dict[str, Any]:
    """Parse data from MongoDB by converting ISO strings back to date/time objects"""
    if not item:
        return item
        
    parsed = item.copy()
    
    # Remove MongoDB's _id field
    if '_id' in parsed:
        del parsed['_id']
    
    for key, value in parsed.items():
        if isinstance(value, str):
            # Try to parse ISO date strings
            if key in ['purchaseDate', 'saleDate', 'paymentDueDate', 'date', 'assocMonth', 
                      'dateOfBirth', 'maturityDate'] and len(value) == 10:
                try:
                    parsed[key] = datetime.fromisoformat(value).date()
                except (ValueError, TypeError):
                    pass
            # Try to parse datetime strings
            elif key in ['createdOn', 'loggedOn', 'updatedOn', 'finalizedOn'] and 'T' in value:
                try:
                    parsed[key] = datetime.fromisoformat(value.replace('Z', '+00:00'))
                except (ValueError, TypeError):
                    pass
    
    return parsed

# Database Collections
users_collection = db.users
seller_transactions_collection = db.seller_transactions
seller_payments_collection = db.seller_payments
buyer_transactions_collection = db.buyer_transactions
buyer_payments_collection = db.buyer_payments
lender_transactions_collection = db.lender_transactions
lender_payments_collection = db.lender_payments
investment_transactions_collection = db.investment_transactions
borrower_transactions_collection = db.borrower_transactions
borrower_payments_collection = db.borrower_payments
tanner_transactions_collection = db.tanner_transactions
tanner_payments_collection = db.tanner_payments
expenses_collection = db.expenses

async def close_db_connection():
    """Close database connection"""
    client.close()

# Indian number formatting function
def format_indian(num: float) -> str:
    """Format numbers in Indian currency format"""
    if num is None or num == 0:
        return '₹0.00'
    
    number = float(num)
    x = f"{number:.2f}".split('.')
    last_three = x[0][-3:]
    other_numbers = x[0][:-3]
    
    if other_numbers:
        result = ','.join([other_numbers[max(0, i-2):i] for i in range(len(other_numbers), 0, -2)][::-1])
        if result:
            result = result + ',' + last_three
        else:
            result = last_three
    else:
        result = last_three
    
    return f'₹{result}.{x[1]}'
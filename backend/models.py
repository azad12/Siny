from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, date
from enum import Enum
import uuid

# Generate unique IDs
def generate_uuid():
    return str(uuid.uuid4())

class UserRole(str, Enum):
    ADMIN = "Admin"
    SELLER = "Seller"
    BUYER = "Buyer"
    LENDER = "Lender"
    BORROWER = "Borrower"
    TANNER = "Tanner"

class LeatherType(str, Enum):
    RAW = "Raw"
    BLUE = "Blue"
    FINISH = "Finish"

# User Models
class User(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    userId: str
    password: str  # Will be hashed
    firstName: str
    lastName: str
    role: UserRole
    phone: str
    email: str
    address: str
    dateOfBirth: Optional[date] = None
    accountNumber: Optional[str] = None
    ifscCode: Optional[str] = None
    createdOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    userId: str
    password: str
    firstName: str
    lastName: str
    role: UserRole
    phone: str
    email: str
    address: str
    dateOfBirth: Optional[date] = None
    accountNumber: Optional[str] = None
    ifscCode: Optional[str] = None

class UserLogin(BaseModel):
    userId: str
    password: str

class UserResponse(BaseModel):
    id: str
    userId: str
    firstName: str
    lastName: str
    role: UserRole
    phone: str
    email: str
    address: str
    createdOn: datetime

# Seller Models
class SellerTransaction(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    sellerId: str
    sellerName: str
    sellerPhone: str
    type: LeatherType
    quantity: int
    description: str  # {A: 60, K: 40} or Foot: 25.5
    price: float
    leatherSource: str
    purchaseDate: date
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)

class SellerTransactionCreate(BaseModel):
    sellerId: str
    sellerName: str
    sellerPhone: str
    type: LeatherType
    quantity: int
    description: str
    price: float
    leatherSource: str
    purchaseDate: date
    loggedBy: str

class SellerPayment(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    sellerId: str
    sellerName: str
    paymentMade: float
    date: date
    leatherType: LeatherType
    assocMonth: date
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)
    editReason: Optional[str] = None

class SellerPaymentCreate(BaseModel):
    sellerId: str
    sellerName: str
    paymentMade: float
    date: date
    leatherType: LeatherType
    assocMonth: date
    loggedBy: str

# Buyer Models
class BuyerTransaction(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    buyerId: str
    buyerName: str
    buyerPhone: str
    type: LeatherType
    quantity: int
    description: str
    price: float
    saleDate: date
    paymentDueDate: date
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)
    editReason: Optional[str] = None

class BuyerTransactionCreate(BaseModel):
    buyerId: str
    buyerName: str
    buyerPhone: str
    type: LeatherType
    quantity: int
    description: str
    price: float
    saleDate: date
    paymentDueDate: date
    loggedBy: str

class BuyerPayment(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    buyerId: str
    buyerName: str
    paymentMade: float
    date: date
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)
    editReason: Optional[str] = None

class BuyerPaymentCreate(BaseModel):
    buyerId: str
    buyerName: str
    paymentMade: float
    date: date
    loggedBy: str

# Lender Models
class LenderTransaction(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    lenderId: str
    lenderName: str
    amountLent: float
    date: date
    comment: str
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)

class LenderTransactionCreate(BaseModel):
    lenderId: str
    lenderName: str
    amountLent: float
    date: date
    comment: str
    loggedBy: str

class LenderPayment(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    lenderId: str
    lenderName: str
    paymentMade: float
    date: date
    assocMonth: date
    comment: str
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)

class LenderPaymentCreate(BaseModel):
    lenderId: str
    lenderName: str
    paymentMade: float
    date: date
    assocMonth: date
    comment: str
    loggedBy: str

class InvestmentTransaction(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    lenderId: str
    lenderName: str
    investmentAmount: float
    date: date
    investmentType: str
    expectedReturn: float
    maturityDate: Optional[date] = None
    comment: str
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)

class InvestmentTransactionCreate(BaseModel):
    lenderId: str
    lenderName: str
    investmentAmount: float
    date: date
    investmentType: str
    expectedReturn: float
    maturityDate: Optional[date] = None
    comment: str
    loggedBy: str

# Borrower Models  
class BorrowerTransaction(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    borrowerId: str
    borrowerName: str
    amountBorrowed: float
    date: date
    interestRate: float
    comment: str
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)

class BorrowerTransactionCreate(BaseModel):
    borrowerId: str
    borrowerName: str
    amountBorrowed: float
    date: date
    interestRate: float
    comment: str
    loggedBy: str

class BorrowerPayment(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    borrowerId: str
    borrowerName: str
    paymentMade: float
    date: date
    assocMonth: date
    comment: str
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)

class BorrowerPaymentCreate(BaseModel):
    borrowerId: str
    borrowerName: str
    paymentMade: float
    date: date
    assocMonth: date
    comment: str
    loggedBy: str

# Tanner Models
class TannerTransaction(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    tannerId: str
    tannerName: str
    tannerPhone: str
    rawLeatherQuantity: int
    processedLeatherQuantity: int
    tanningCharges: float
    date: date
    comment: str
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)

class TannerTransactionCreate(BaseModel):
    tannerId: str
    tannerName: str
    tannerPhone: str
    rawLeatherQuantity: int
    processedLeatherQuantity: int
    tanningCharges: float
    date: date
    comment: str
    loggedBy: str

class TannerPayment(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    tannerId: str
    tannerName: str
    paymentMade: float
    date: date
    assocMonth: date
    comment: str
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)

class TannerPaymentCreate(BaseModel):
    tannerId: str
    tannerName: str
    paymentMade: float
    date: date
    assocMonth: date
    comment: str
    loggedBy: str

# Expense Models
class ExpenseStatus(str, Enum):
    OPEN = "Open"
    CLOSED = "Closed"
    FINALIZED = "Finalized"

class Expense(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    logId: str
    category: str
    amount: float
    date: date
    assocMonth: Optional[date] = None
    commentary: str
    receiptPath: Optional[str] = None
    status: ExpenseStatus
    finalizedOn: Optional[datetime] = None
    loggedBy: str
    loggedOn: datetime = Field(default_factory=datetime.utcnow)
    updatedOn: datetime = Field(default_factory=datetime.utcnow)

class ExpenseCreate(BaseModel):
    category: str
    amount: float
    date: date
    assocMonth: Optional[date] = None
    commentary: str
    receiptPath: Optional[str] = None
    status: ExpenseStatus = ExpenseStatus.OPEN
    loggedBy: str

# Summary Models for Dashboards
class SellerSummary(BaseModel):
    totalTransactions: float
    totalPayments: float
    remainingPayment: float

class BuyerSummary(BaseModel):
    totalTransactions: float
    totalPayments: float
    remainingPayment: float

class LenderSummary(BaseModel):
    totalLent: float
    totalPayments: float
    remaining: float
    totalInvestments: float

class BorrowerSummary(BaseModel):
    totalBorrowed: float
    totalPayments: float
    remaining: float

class TannerSummary(BaseModel):
    totalCharges: float
    totalPayments: float
    remaining: float

class FinancialOverview(BaseModel):
    # Cash in Hand
    buyerRevenue: float
    sellerPayments: float
    expenses: float
    lenderRemaining: float
    
    # Outstanding on Paper
    buyerRemaining: float
    sellerRemaining: float
    openExpenses: float
    
    # Calculated values
    remainingCash: float
    netOutstanding: float

# JWT Token Model
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    userId: Optional[str] = None
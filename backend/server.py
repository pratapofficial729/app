from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class VoterRegistration(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    voting_id: str = Field(default_factory=lambda: f"NP-{uuid.uuid4().hex[:8].upper()}")
    full_name: str
    date_of_birth: str
    passport_number: str
    citizenship_number: str
    country_of_residence: str
    email: str
    phone_number: str
    voting_option: str  # "Online" or "Offline"
    registered_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    has_voted: bool = False

class VoterRegistrationCreate(BaseModel):
    full_name: str
    date_of_birth: str
    passport_number: str
    citizenship_number: str
    country_of_residence: str
    email: str
    phone_number: str
    voting_option: str

class Vote(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    vote_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    voting_id: str
    party_voted: str
    voted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VoteCreate(BaseModel):
    voting_id: str
    party_voted: str

class VotingIDCheck(BaseModel):
    voting_id: str

# Sample data - 10 citizens for demo
sample_voters = [
    {
        "full_name": "Ram Bahadur Thapa",
        "date_of_birth": "1985-03-15",
        "passport_number": "NP1234567",
        "citizenship_number": "12-01-75-12345",
        "country_of_residence": "United States",
        "email": "ram.thapa@email.com",
        "phone_number": "+1-555-0101",
        "voting_option": "Online"
    },
    {
        "full_name": "Sita Kumari Shrestha",
        "date_of_birth": "1990-07-22",
        "passport_number": "NP2345678",
        "citizenship_number": "12-01-75-23456",
        "country_of_residence": "United Kingdom",
        "email": "sita.shrestha@email.com",
        "phone_number": "+44-7700-900123",
        "voting_option": "Online"
    },
    {
        "full_name": "Hari Prasad Gautam",
        "date_of_birth": "1982-11-30",
        "passport_number": "NP3456789",
        "citizenship_number": "12-01-75-34567",
        "country_of_residence": "Australia",
        "email": "hari.gautam@email.com",
        "phone_number": "+61-4-1234-5678",
        "voting_option": "Online"
    },
    {
        "full_name": "Maya Devi Poudel",
        "date_of_birth": "1988-05-18",
        "passport_number": "NP4567890",
        "citizenship_number": "12-01-75-45678",
        "country_of_residence": "Canada",
        "email": "maya.poudel@email.com",
        "phone_number": "+1-416-555-0102",
        "voting_option": "Online"
    },
    {
        "full_name": "Krishna Kumar Karki",
        "date_of_birth": "1975-09-08",
        "passport_number": "NP5678901",
        "citizenship_number": "12-01-75-56789",
        "country_of_residence": "Japan",
        "email": "krishna.karki@email.com",
        "phone_number": "+81-90-1234-5678",
        "voting_option": "Online"
    },
    {
        "full_name": "Gita Kumari Adhikari",
        "date_of_birth": "1992-12-25",
        "passport_number": "NP6789012",
        "citizenship_number": "12-01-75-67890",
        "country_of_residence": "Germany",
        "email": "gita.adhikari@email.com",
        "phone_number": "+49-176-12345678",
        "voting_option": "Online"
    },
    {
        "full_name": "Bikram Singh Rana",
        "date_of_birth": "1980-04-10",
        "passport_number": "NP7890123",
        "citizenship_number": "12-01-75-78901",
        "country_of_residence": "United Arab Emirates",
        "email": "bikram.rana@email.com",
        "phone_number": "+971-50-123-4567",
        "voting_option": "Online"
    },
    {
        "full_name": "Sunita Devi Tamang",
        "date_of_birth": "1995-08-14",
        "passport_number": "NP8901234",
        "citizenship_number": "12-01-75-89012",
        "country_of_residence": "South Korea",
        "email": "sunita.tamang@email.com",
        "phone_number": "+82-10-1234-5678",
        "voting_option": "Online"
    },
    {
        "full_name": "Rajesh Bahadur Gurung",
        "date_of_birth": "1987-02-28",
        "passport_number": "NP9012345",
        "citizenship_number": "12-01-75-90123",
        "country_of_residence": "Qatar",
        "email": "rajesh.gurung@email.com",
        "phone_number": "+974-3312-3456",
        "voting_option": "Online"
    },
    {
        "full_name": "Laxmi Kumari Nepal",
        "date_of_birth": "1983-06-05",
        "passport_number": "NP0123456",
        "citizenship_number": "12-01-75-01234",
        "country_of_residence": "Malaysia",
        "email": "laxmi.nepal@email.com",
        "phone_number": "+60-12-345-6789",
        "voting_option": "Online"
    }
]

@api_router.post("/init-demo-data")
async def initialize_demo_data():
    """Initialize database with sample voters for demonstration"""
    count = await db.voters.count_documents({})
    if count == 0:
        for voter_data in sample_voters:
            voter = VoterRegistration(**voter_data)
            doc = voter.model_dump()
            doc['registered_at'] = doc['registered_at'].isoformat()
            await db.voters.insert_one(doc)
        return {"message": "Demo data initialized", "voters_added": len(sample_voters)}
    return {"message": "Demo data already exists", "voters_count": count}

@api_router.post("/register", response_model=VoterRegistration)
async def register_voter(input: VoterRegistrationCreate):
    """Register a new voter and generate Voting ID"""
    # Check if voter already registered with same passport or citizenship number
    existing = await db.voters.find_one({
        "$or": [
            {"passport_number": input.passport_number},
            {"citizenship_number": input.citizenship_number}
        ]
    })
    
    if existing:
        raise HTTPException(status_code=400, detail="Voter already registered with this passport or citizenship number")
    
    voter_dict = input.model_dump()
    voter = VoterRegistration(**voter_dict)
    
    doc = voter.model_dump()
    doc['registered_at'] = doc['registered_at'].isoformat()
    
    await db.voters.insert_one(doc)
    return voter

@api_router.post("/check-voter")
async def check_voter(input: VotingIDCheck):
    """Check if voting ID is valid and eligible to vote"""
    voter = await db.voters.find_one({"voting_id": input.voting_id}, {"_id": 0})
    
    if not voter:
        raise HTTPException(status_code=404, detail="Invalid Voting ID")
    
    if voter.get('voting_option') == 'Offline':
        raise HTTPException(status_code=400, detail="This voter chose offline voting and cannot vote online")
    
    if voter.get('has_voted'):
        raise HTTPException(status_code=400, detail="This voter has already cast their vote")
    
    # Convert ISO string back to datetime if needed
    if isinstance(voter.get('registered_at'), str):
        voter['registered_at'] = datetime.fromisoformat(voter['registered_at'])
    
    return {
        "valid": True,
        "voter": voter
    }

@api_router.post("/vote")
async def cast_vote(input: VoteCreate):
    """Cast a vote for a party"""
    # Verify voting ID is valid and eligible
    voter = await db.voters.find_one({"voting_id": input.voting_id})
    
    if not voter:
        raise HTTPException(status_code=404, detail="Invalid Voting ID")
    
    if voter.get('voting_option') == 'Offline':
        raise HTTPException(status_code=400, detail="Cannot vote online with offline registration")
    
    if voter.get('has_voted'):
        raise HTTPException(status_code=400, detail="Already voted")
    
    # Record the vote (anonymously - only party voted, not linked to voter identity in results)
    vote = Vote(voting_id=input.voting_id, party_voted=input.party_voted)
    vote_doc = vote.model_dump()
    vote_doc['voted_at'] = vote_doc['voted_at'].isoformat()
    
    await db.votes.insert_one(vote_doc)
    
    # Mark voter as has_voted
    await db.voters.update_one(
        {"voting_id": input.voting_id},
        {"$set": {"has_voted": True}}
    )
    
    return {
        "message": "Vote cast successfully",
        "vote_id": vote.vote_id
    }

@api_router.get("/voter/{voting_id}")
async def get_voter_by_id(voting_id: str):
    """Get voter details by voting ID"""
    voter = await db.voters.find_one({"voting_id": voting_id}, {"_id": 0})
    
    if not voter:
        raise HTTPException(status_code=404, detail="Voter not found")
    
    if isinstance(voter.get('registered_at'), str):
        voter['registered_at'] = datetime.fromisoformat(voter['registered_at'])
    
    return voter

@api_router.get("/stats")
async def get_voting_stats():
    """Get voting statistics (for admin/transparency)"""
    total_registered = await db.voters.count_documents({})
    total_voted = await db.votes.count_documents({})
    
    # Get vote counts by party (anonymized)
    pipeline = [
        {"$group": {"_id": "$party_voted", "count": {"$sum": 1}}}
    ]
    party_votes = await db.votes.aggregate(pipeline).to_list(100)
    
    return {
        "total_registered": total_registered,
        "total_voted": total_voted,
        "party_results": party_votes
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
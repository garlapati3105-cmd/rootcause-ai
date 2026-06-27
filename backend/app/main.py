from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.core.exceptions import RootCauseException, rootcause_exception_handler, global_exception_handler
from app.middleware.request_id import RequestIdMiddleware
from app.middleware.timing import TimingMiddleware
from app.middleware.logging import LoggingMiddleware
from app.middleware.rate_limit import RateLimitMiddleware
from app.api.routes import health
from app.api.router import api_router
from app.database.database import engine, Base
from app.database import models
from app.database.session import SessionLocal
from app.database.seed import seed_database
from app.core.logger import logger

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup Database Setup & Seeding
    logger.info("System Startup: Checking database configuration...")
    try:
        # Create all tables if they don't exist
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables verified/created successfully.")
        
        # Run seeder if DB is empty
        db = SessionLocal()
        try:
            seed_database(db)
        finally:
            db.close()
    except Exception as e:
        logger.exception(f"Startup Failure: Database initialization failed: {str(e)}")
        
    yield
    
    logger.info("System Shutdown: Cleaning up connections.")

app = FastAPI(
    title="RootCause AI API",
    description="Enterprise AI Root Cause Investigation Platform API Layer",
    version=settings.API_VERSION,
    lifespan=lifespan
)

# Exception handlers
app.add_exception_handler(RootCauseException, rootcause_exception_handler)
app.add_exception_handler(Exception, global_exception_handler)

# Middlewares
# Starlette executes middlewares in the reverse order of registration (LIFO).
# 1. RequestIdMiddleware (innermost on response, outermost on request) -> Sets request ID
# 2. TimingMiddleware -> Measures timing
# 3. LoggingMiddleware -> Logs START/END logs
# 4. CORSMiddleware (outermost on request/response)
app.add_middleware(LoggingMiddleware)
app.add_middleware(TimingMiddleware)
app.add_middleware(RequestIdMiddleware)
app.add_middleware(RateLimitMiddleware, max_requests=10, window_seconds=60)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routes
app.include_router(health.router)
app.include_router(api_router, prefix="/api")

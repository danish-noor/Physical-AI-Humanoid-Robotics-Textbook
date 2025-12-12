from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings


# Create the database engine
engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,  # Verify connections before use
    pool_recycle=300,    # Recycle connections after 5 minutes
    echo=settings.debug  # Log SQL statements in debug mode
)

# Create a configured "Session" class
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Create a Base class for declarative models
Base = declarative_base()


def get_db():
    """
    Dependency function that provides a database session for FastAPI endpoints.
    This function is meant to be used as a FastAPI dependency.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables():
    """
    Create all database tables based on the defined models.
    This should be called when initializing the application.
    """
    Base.metadata.create_all(bind=engine)


# Optional: Function to initialize the database with some basic data
def init_db():
    """
    Initialize the database with any required initial data.
    """
    # Create all tables
    create_tables()

    # Add any initial data here if needed
    # For example, create default users, settings, etc.
    pass
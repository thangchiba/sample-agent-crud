from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .api.product import router as product_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Product Management API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(product_router, prefix="/api")


@app.get("/")
def root():
    return {"message": "Product Management API"}

import os

class Settings:
    PROJECT_NAME: str = "InsightAI Business Intelligence API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    CONVEX_URL: str = os.getenv("NEXT_PUBLIC_CONVEX_URL", "")

settings = Settings()

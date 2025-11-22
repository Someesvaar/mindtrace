from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.user_router import router as user_router
from routers.analysis_router import router as analysis_router
from database.db import init_db
from routers.audio_router import router as audio_router

app = FastAPI(title="MindTrace Secure Backend (Groq HSRS)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or ["http://localhost:5173"] for Vite
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    init_db()

app.include_router(user_router, prefix="/users", tags=["Users"])
app.include_router(analysis_router, prefix="/analysis", tags=["Analysis"])
app.include_router(audio_router, prefix="/audio")

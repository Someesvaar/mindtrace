from fastapi import FastAPI
from routers.user_router import router as user_router
from routers.analysis_router import router as analysis_router
from database.db import init_db

app = FastAPI(title="MindTrace Secure Backend")

@app.on_event("startup")
def startup():
    init_db()

app.include_router(user_router, prefix="/users", tags=["Users"])
app.include_router(analysis_router, prefix="/analysis", tags=["Analysis"])

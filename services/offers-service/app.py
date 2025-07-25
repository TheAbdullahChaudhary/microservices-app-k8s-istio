from fastapi import FastAPI
from routes import router

app = FastAPI()

@app.get("/healthz")
def healthz():
    return {"status": "ok"}

app.include_router(router) 
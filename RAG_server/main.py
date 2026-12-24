from fastapi import FastAPI
from router import quiz_route as qr


app=FastAPI()


app.include_router(qr.router)


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
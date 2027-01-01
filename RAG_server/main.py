from fastapi import FastAPI # type: ignore
from router import quiz_route as qr
from router import pdf_route as pr
from router import chatbot_route as cr

app=FastAPI()


app.include_router(qr.router)
app.include_router(pr.router)
app.include_router(cr.router)

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
from fastapi import FastAPI



app=FastAPI()



@app.get("/test_server")
async def root():
    return {"Message":"Welcome to QNeX RAG Server"}

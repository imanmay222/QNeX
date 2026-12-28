from fastapi import (
    APIRouter,
    UploadFile,
    File,
    Form
)

from services import pdf_service as pdf_service

router=APIRouter(prefix="/rag_server",tags=["PDF"])

@router.post("/parse-pdf")
async def upload(file:UploadFile=File(...),
                prompt:str=Form(...),
                test_id: str = Form(...),
                no_of_Q: int = Form(...),
                difficulty: str = Form(...),
                duration: str = Form(...)
                ):
    return await pdf_service.parse_pdf(file, prompt, test_id, no_of_Q, difficulty, duration)
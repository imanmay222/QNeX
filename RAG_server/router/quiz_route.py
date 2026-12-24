from fastapi import APIRouter



from services import LLM_service as llm_service
router = APIRouter(prefix="/rag_server", tags=["Quiz Generation"])



@router.post("/generate-quiz-from-prompt")
async def generate_quiz_from_prompt(request: llm_service.qs.RequestSchema):
    result = await llm_service.generate_quiz(request.input, request.format)
    return {"message": result}
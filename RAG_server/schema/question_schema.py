from pydantic import BaseModel, Field # type: ignore


# --- Quiz / Test Output Schema (matches `format`) ---
class Options(BaseModel):
    option_A: str
    option_B: str
    option_C: str
    option_D: str = ""  # Optional field, default is an empty string

class QuestionItem(BaseModel):
    question: str
    questionNo: int = Field(..., ge=1)
    options: Options
    ans: str  # Tighten to Literal["A", "B", "C"] or Literal["option_A", "option_B", "option_C"] to match your Attend/Review check

# Format sent from Node.js server to FastAPI server
class QuizFormat(BaseModel):
    testTitle: str
    description: str
    duration: str
    test_id: str
    document_id:str="" # Optional field.
    createdOn: str
    questions_: list[QuestionItem] = Field(..., min_length=1)


# Input schema for the quiz prompt request.
class QuizInput(BaseModel):
    subject_: str
    topic_: str
    description_: str = ""
    medium_: str = "medium"  # Tighten to Literal[...] matching your exact dropdown values if needed
    no_of_Q: int = Field(default=5, ge=1, le=20)
    duration_: str = "20 mins"
    test_id_: str = ""


#Request schema for the quiz prompt request.
class RequestSchema(BaseModel):
    input: QuizInput
    format: QuizFormat
from fastapi import HTTPException, UploadFile # type: ignore
import pymupdf # type: ignore

from pipeline import ingestion_pipeline
from pipeline import generation_pipeline

from services.LLM_service import generate_quiz
from schema import question_schema as qs

#parse the pdf and run the ingestion pipeline.    
async def parse_pdf(file: UploadFile, prompt: str, test_id: str, no_of_Q: int, difficulty: str, duration: str):
    try:
        #check if the file is empty
        if(file.filename==""):
            raise HTTPException(status_code=400, detail="No file uploaded.")
        
        #check the file type
        if(file.content_type!="application/pdf"):
            raise HTTPException(status_code=400, detail="Invalid file type. Only PDF files are allowed.")

        #check if the prompt is empty
        if(prompt.strip()==""):
            raise HTTPException(status_code=400, detail="Prompt cannot be empty.")

        #check if the test_id is empty
        if(test_id.strip()==""):
            raise HTTPException(status_code=400, detail="Test ID cannot be empty.")

        #check if the no_of_Q is valid
        if(no_of_Q <= 0):
            raise HTTPException(status_code=400, detail="Invalid number of questions.")

        #check if the difficulty is valid
        if(difficulty not in ["easy", "medium", "hard"]):
            raise HTTPException(status_code=400, detail="Invalid difficulty level.")

        #check if the duration is valid.
        if(duration.strip() == ""):
            raise HTTPException(status_code=400, detail="Invalid duration.")

        #read the file bytes.
        pdf_bytes=await file.read()
        print("Test--Parse")

        #Start the ingestion pipeline.
        doc_id=ingestion_pipeline.run_ingestion_pipeline(pdf_bytes,test_id)
        quiz = None
        if doc_id:
            #if success, start the generation pipeline. --> it will generate the questions from
            # retrieved context and return the questions from LLM.
            context=generation_pipeline.generate_question_from_embeddings(doc_id,prompt,8)
            if context:
                retrieved_data=context[0]["chunk"]
                for i in context[1:]:
                    retrieved_data=retrieved_data+i["chunk"][200:]
            # print(retrieved_data)


            quiz_input = qs.QuizInput(
                subject_=file.filename or "PDF Document",
                topic_=prompt.strip()[:80],
                description_=prompt.strip(),
                medium_=difficulty,
                no_of_Q=no_of_Q,
                duration_=duration,
                test_id_=test_id,
            )
            print("Initiailize Quiz")
            quiz = await generate_quiz(quiz_input, context=context)

            print("Quiz Generation completed")
        return{
            "msg":"Question Generated succesfully",
            "file_name":file.filename,
            "file_size":len(pdf_bytes),
            "prompt":prompt,
            "test_id":test_id,
            "no_of_Q":no_of_Q,
            "difficulty":difficulty,
            "duration":duration,
            "document_id":doc_id,
            "quiz": quiz.model_dump() if quiz else None
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An error occurred while processing the PDF file: {str(e)}")

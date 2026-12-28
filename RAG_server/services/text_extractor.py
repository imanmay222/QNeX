import pymupdf # type: ignore
from fastapi import HTTPException # type: ignore

#function for extraction of the text from the pdf file.
def extract_text_from_pdf(pdf_bytes:bytes)->list:
    pages=list()
    i=1
    try:
        with pymupdf.open(stream=pdf_bytes,filetype="pdf") as doc:
            for page in doc:
                pages.append({"page_number":i,"content":page.get_text("text")})
                i=i+1
        return pages
    except Exception as e:
        raise HTTPException(status_code=500,detail=f"Exception occured in extract_text_from_pdf function : {str(e)}")
    
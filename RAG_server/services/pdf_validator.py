from fastapi import HTTPException # type: ignore
import pymupdf # type: ignore

#function for validation of the pdf file.
def validate_pdf(pdf_bytes:bytes)->None:
    if not pdf_bytes:
        raise HTTPException(status_code=400,detail="PDF is empty")

    if len(pdf_bytes)>300*1024*1024:
        raise HTTPException(status_code=400,detail="PDF size is exceeding 300MB")

    try:
        with pymupdf.open(stream=pdf_bytes,filetype="pdf") as doc:
            if doc.needs_pass:
                raise HTTPException(status_code=400,detail="PDF requires Password")
            if doc.page_count==0:
                raise HTTPException(status_code=400,detail="PDF page count is 0")

    except Exception as e:
        raise HTTPException(status_code=500,detail=f"PDF exception occur: {str(e)}")
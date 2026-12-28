import re
from fastapi import HTTPException

def clean_text(pages):
    try:
        for page in pages:
            # Remove null characters.
            page["content"]=page["content"].replace("\x00", "")
            # Normalize excessive whitespace.
            page["content"] = re.sub(r"\s+", " ", page["content"])
            # Remove leading and trailing whitespace.
            page["content"] = page["content"].strip()
        return pages
    
    except Exception as e:
        print(f"Exception occured : {str(e)}")
        raise HTTPException(status_code=500,detail=f"Exception occured : {str(e)}")
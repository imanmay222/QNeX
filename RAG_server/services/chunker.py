from langchain_text_splitters import RecursiveCharacterTextSplitter # type: ignore
from fastapi import HTTPException # type: ignore


def chunk_text(pages:list)->list:
    try:
        text_splitter=RecursiveCharacterTextSplitter(
                        chunk_size=1000,
                        chunk_overlap=200,
                        length_function=len
                    )
        all_chunks=list() #stores the chunks.
        for page in pages:
            chunks = text_splitter.split_text(page["content"])

            # now store into the chunks list including the index,page numbers, and the chunk
            for i,chunk in enumerate(chunks):
                all_chunks.append({
                        "page_number":page["page_number"],
                        "index":i,
                        "chunk":chunk,
                        "length":len(chunk)
                })
        return all_chunks

    except Exception as e:
        print(f"Exception occured in chunking service : f{str(e)}")
        raise HTTPException(status_code=500,detail=f"Exception occured in chunking service : f{str(e)}")
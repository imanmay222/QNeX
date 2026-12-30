from services.vector_store_service import store_embeddings
from services import text_cleaner, text_extractor,hash_service
from services import pdf_validator, chunker, embeddings


#function will store the embeddings in vectorDB as well as upon successful ingestion
# it will create questions and store in mongoDB as per test_id.
def run_ingestion_pipeline(pdf_bytes:bytes, test_id:str)->bool:

    #first validate the pdf. 
    pdf_validator.validate_pdf(pdf_bytes)
    print("PDF Validation done")

    file_hash=hash_service.generate_file_hash(pdf_bytes)
    

    #extract the text from pdf bytes.
    pages=text_extractor.extract_text_from_pdf(pdf_bytes)
    # print(pages) # pages=[{page_number:"  " , content: "  "}]
    print("Text Extraction done")

    #clean the pdf data.
    pages=text_cleaner.clean_text(pages)
    print("Data Cleaning done")

    #future improvement---> if similar pdf already exists in vectorDB. if yes don't proceed just return true.

    #chunk the data.
    chunks=chunker.chunk_text(pages)
    # print(chunks) # chunks=[{page_number:"  ", index:"  ", chunk:"  ", length:"  "}]
    print("Chunking done")

    #create vector embeddings.
    chunks=embeddings.create_embeddings(chunks)
    # print(chunks) # chunks=[{page_number:"  ", index:"  ", chunk:"  ", length:"  ", embedding:"  "}]
    print("Embeddings created")

    #Store in VectorDB.
    store_embeddings(chunks, test_id)
    print("Stored in VectorDB")
    return True
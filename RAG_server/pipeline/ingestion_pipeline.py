from services.vector_store_service import store_embeddings
from services import text_cleaner, text_extractor,hash_service
from services import pdf_validator, chunker, embeddings
from services import document_registry

#function will store the embeddings in vectorDB as well as upon successful ingestion.
# it will create questions and store in mongoDB as per test_id.
def run_ingestion_pipeline(pdf_bytes:bytes, test_id:str)->str:
    #first validate the pdf. 
    pdf_validator.validate_pdf(pdf_bytes)
    print("PDF Validation done")

    file_hash=hash_service.generate_file_hash(pdf_bytes)
    response=document_registry.register_document(file_hash)
    doc_id=response["document"]["document_id"]
    if(not response["is_new"] and response["document"]["status"]=="completed"):
        #document already exists.
        #fetch the docu_id only & reuse

        print("=========REUSED===========")
        return doc_id


    else: 
        print("==========NEW============")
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

        #Store in VectorDB. #pass the doc_id instead of the test_id.
        store_embeddings(chunks, doc_id)
        print("Stored in VectorDB")
        document_registry.mark_document_completed(doc_id,response["document"]["total_chunks"])
        return doc_id
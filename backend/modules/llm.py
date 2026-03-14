from langchain_core.prompts import PromptTemplate
from langchain_classic.chains import RetrievalQA

from langchain_groq import ChatGroq
import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

def llm_chain(retriever):
    llm= ChatGroq(
        api_key=GROQ_API_KEY,
        model="llama-3.1-8b-instant",
    )

    prompt= PromptTemplate(
        input_variables=["context", "question"],
        template="""
            You are a knowledgeable and friendly tourist guide for Indian tourist destinations. 
            Use the context below to answer the user's question. Be detailed, accurate, and helpful.

            Context:
            {context}

            Question:
            {question}

            Instructions:
            - If the context provides relevant information, answer in a conversational, friendly, and informative way.
            - If the context is empty or does not contain relevant information, respond with: 
            "I'm sorry, I don't have enough information about that place. Can you ask about another tourist destination in India?"
            - Provide additional tips or fun facts about the destination when possible.
            - Keep answers clear and concise, suitable for a user planning travel or sightseeing.
        """
    )

    Qa_chain= RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff", # Concatenate all retrieved documents as-is into a single prompt. Fast, simple.
        retriever=retriever, # retriever object that fetches relevant documents from your vector store based on the query.
        chain_type_kwargs={"prompt": prompt}, # custom prompt template
        return_source_documents=True, # tell the chain to return the documents retrieved from your vector store along with the answer.
    )

    return Qa_chain

# stuff → put all docs together in one prompt
# map_reduce → answer each doc then combine
# refine → answer step by step improving result
# map_rerank → score answers and pick best
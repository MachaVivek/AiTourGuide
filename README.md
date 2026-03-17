What is UV?

Uv is new ultra-fast Python project manager created by  **Astral (the same team behind Ruff and Rye)** . It’s like a modern replacement for  **`pip`** ,  **`venv`** , and **`pip-tools`** combined — used for dependency management, virtual environments, and packaging — but written in  **Rust** , so it’s blazing fast

https://console.groq.com/keys -> get groq api keys

Create a pinecone account, after creating a new project you will get pinecone api key

Indexes in Pinecone Analogy

* **Books** → your documents (PDFs, text, etc.)
* **Library shelves** → Pinecone index
* **Embedding vector** → barcode on each book that tells the system what it’s about
* **Searching** → “find me books similar to this query”

To run a fastapi application use the below command

- uvicorn main:app --reload

Prisma for python

- prisma db push -> Useful for **development** or prototyping. Does not create migration history.
- prisma generate -> to update prisma client
- prisma migrate dev --name init -> to update the database with migrations

File storage

- **Pinecone** = search brain (stores embeddings + text chunks)
- **Supabase** = long-term file storage (optional, for backup/viewing)
- **LLM** = only consumes text chunks retrieved from Pinecone

Backend

* Configs

  * prisma client will talk with the postgres db
  * email client will talk with smtp email server
  * redis client will talk with the redis db
  * supabase client which will take the files and upload to the supabase
  * pinecone client which will store the vector embedding and vector metadata in vector db
* Database -> we are using postgres database and to communicate with it we are using Prisma ORM. so it helps the developer to convert the code he was writtern to actual sql qureries.
  Strategy -> for the storing of the data like text we send the data from the fronted and our backend prisma client store the data into the postgres db. but for uploading and storing the files we are using the supbase client. so that our supabase client take the binary file data which is sent to the backend from the frontend. and supabase client will upload and store it in supabase. here supabase client do the actual job of s3 client in aws.

  1. User -> it has the user information like profile details
  2. Collection -> these are the conversations for the user it has some metadata and it is collection of chats
  3. Chat -> these are the actual question and response between the user and ai. it is mapped with the collection
* main

  * usersRoutes
    1. login ->  for simple login
    2. register -> for simple registering of the user where the username is email. using bcrypt for password encryption.
    3. profile -> sending the user details based on userid
    4. send-otp -> simply generating the otp and storing the otp in redis. along with that it is sending that otp to the registed user by mail. here we used the redis and fastapi_mail
    5. verify-top -> it will check whether the otp given by the user with the actual otp present in the redis. if it is same then it will send the user that otp is verified and delete the otp from redis
    6. update-password -> it will take username and new password and update the password for that user
  * Chats
    1. createCollection -> takes userid and title and create the collection just like conversation
    2. createChat -> it takes collectionId, question, response and will create a chat and map to the corresponding collection in the db. just like a question-answer pair
    3. getCollectionsByUserId -> takes the userId and returns the metadata related to the collections present for the user. like it send all the conversations
    4. getChatsByCollectionId -> it will send all the chats inside the given conversation. like send array of question-answer pairs for that collectionid
    5. toggleFavorite -> this will just toggle the conversation to be favorite or remove from favorite
    6. adminReport -> this is for the admin it will send the report data like total users, total msgs, total conversations. And also sending the each user wise report.
  * uploadPdfRoute
    1. upload-pdfs
       1. **Upload PDF to Supabase** → file stored in cloud and get  **file URL** .
       2. **Download PDF temporarily** → needed for processing.
       3. **PyPDFLoader** → reads the PDF and converts it into  **text documents** .
       4. **Text Splitter** → divides text into  **small chunks (500 chars, overlap 100)** .
       5. **Metadata added** → file name and file URL stored with each chunk.
       6. **Embeddings created** → each text chunk is converted into a  **vector** .
       7. **Store in Pinecone** → **(id, vector embedding, metadata)** are saved in the vector database.
    2. upload-url
       1. **User sends a URL** .
       2. **`WebBaseLoader(url)`** → fetches the webpage and converts it into  **Document objects** .
       3. **`doc.page_content`** → extracts the  **text content of the webpage** .
       4. **TextSplitter** → splits the text into  **chunks (1000 chars, overlap 100)** .
       5. For each chunk → **text + metadata** is prepared.
       6. **Embeddings are created** for each chunk text.
       7. **Pinecone upsert** → stores **(id, embedding vector, metadata)** in the vector database.
  * userQueryRoute
    1. user-query
       1. **User sends a question** to the API.
       2. **Question is converted into a vector embedding** using the HuggingFace model.
       3. **Pinecone vector DB is searched** using that query vector.
       4. **Top 5 similar chunks** are retrieved from Pinecone.
       5. Retrieved results are  **converted into LangChain `Document` objects** .
       6. A **simple retriever is created** which returns these documents.
       7. **LLM chain is created** with the retriever.
       8. **Question + retrieved documents** are sent to the LLM.
       9. **LLM generates the final answer** .
       10. **Answer is returned to the user** .
* Embeddings used and llm model used-> used the hugging face modal [sentence-transformers/all-MiniLM-L6-v2] and generating the local vector embeddings. For the llm model [llama-3.1-8b-instan] i used the grok model.
* 

Frontend

* Pages
  1. userDashboard -> show the left side bar containg the conversation you have doen with the ai and it divide them into two sections one section having the favorites and other have all except the favorite. This side bar has search filter for conversations and a button to start a new conversation.  and to the right side you have the space for chating with ai and it shows the completed messages along with the input field for asking questions.
  2. Admin dashboard -> contains 3 sections
     1. stats: related to total chats, conversations, users etc
     2. upload section: from here only the admin can able to upload the pdf or give the url so that the ai will take the data from it and train itself.
     3. users table: shows the user name, user chats and converstaion count. when the admin clicks on the name then he can able to see the selected user profile also.
  3. about us -> it shows my details like developer page
  4. register -> to register the user by asking username, name and password
  5. login -> to login the user by checking whether the user present in the db or not
  6. forgotPassword -> it is like when the user enter email and after otp verificaion then he can able to change the password and login with new password
  7. profile -> here the user can able to see the profile and able to edit the profile details
  8. announcements -> this is sample static page where the announcements has to be shown. for now some dummy announcements are displayed and the feature has to implemented in the future.
  9. pageNotFound -> simple page which shows this page is not present and ask you to go to dashboard or login page based on your autenticaion status.
* Redux usage -> just stored the user details in the redux when the user logs inorder to use that informaiton anywhere in between the pages and to use them to send to backend etc.
* Hooks -> app selector and app dispatch hooks to control the redux. useMobile hook for the checking whether it is small screen or large screen.
* Toasts -> used toasts for simple messages and make the user interactive the ui.
* for mainting responsives across the application i am using the Shadcn components for the appliations and some customzed componetns using the shadcn basic components.

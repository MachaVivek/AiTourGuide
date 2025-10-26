import os
from supabase import create_client, Client
from io import BytesIO
from datetime import datetime

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


# upload pdf into supabase storage
async def upload_pdf_to_supabase(file):
    file_content = await file.read()
    file_path = f"pdfs/{file.filename}"
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    file_path = f"pdfs/{timestamp}_{file.filename}"
    try:
        supabase.storage.from_("documents").upload(file_path, file_content)
        # If upload succeeds, response.path exists
        public_url = supabase.storage.from_("documents").get_public_url(file_path)
        return {"path": file_path, "url": public_url}
    except Exception as e:
        raise Exception(f"Supabase upload failed: {e}")
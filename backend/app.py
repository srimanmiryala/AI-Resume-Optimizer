from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import os
import shutil
import logging
import sys

# Add path to find 'models'
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# --- IMPORTS (Strict Mode - No Try/Except) ---
# If this fails, the error log will show EXACTLY which file is broken.
from models.pdf_converter import pdf_to_markdown, save_markdown_to_file, markdown_to_pdf
from models.llm import generate_optimized_resume
from models.ats_engine import calculate_match_score, extract_missing_keywords, calculate_impact_score

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Directories
UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.get("/")
def read_root():
    return {"status": "Backend is running!"}

@app.post("/analyze/")
async def analyze_resume(file: UploadFile = File(...), job_description: str = Form(...)):
    file_location = os.path.join(UPLOAD_DIR, file.filename)
    try:
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        md_content = pdf_to_markdown(file_location)
        
        match_score = calculate_match_score(md_content, job_description)
        impact_score = calculate_impact_score(md_content)
        missing_keywords = extract_missing_keywords(md_content, job_description)

        return JSONResponse(content={
            "match_percentage": match_score,
            "impact_score": impact_score,
            "missing_keywords": missing_keywords,
            "extracted_text": md_content
        })
    except Exception as e:
        logger.error(f"Analysis Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate/")
async def generate_resume_pdf(resume_text: str = Form(...), job_description: str = Form(...)):
    try:
        optimized_text = generate_optimized_resume(resume_text, job_description)
        
        md_filename = "Optimized_Resume.md"
        save_markdown_to_file(optimized_text, md_filename)
        
        pdf_filename = "Optimized_Resume.pdf"
        pdf_path = os.path.join(OUTPUT_DIR, pdf_filename)
        md_path = os.path.join(OUTPUT_DIR, md_filename)
        
        markdown_to_pdf(md_path, pdf_path)
        return FileResponse(path=pdf_path, filename=pdf_filename, media_type="application/pdf")
    except Exception as e:
        logger.error(f"Generation Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
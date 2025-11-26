import os
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables (API keys)
load_dotenv()

class Llm:
    def __init__(self, model: str | None = None):
        # OpenAI() automatically looks for OPENAI_API_KEY in env
        self.client = OpenAI()
        self.model = model or "gpt-4o-mini"

    def improve_resume(self, resume_text: str, job_description: str) -> str:
        messages = [
            {"role": "system", "content": "You analyze resumes and job descriptions."},
            {"role": "user", "content": f"Resume:\n{resume_text}\n\nJob Description:\n{job_description}\n\nSuggest improvements to increase ATS score."}
        ]
        resp = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.7
        )
        return resp.choices[0].message.content.strip()

# --- Adapter for app.py ---
# This function wraps your class so the existing app.py can call it easily.
def generate_optimized_resume(resume_text: str, job_description: str) -> str:
    llm = Llm()
    return llm.improve_resume(resume_text, job_description)
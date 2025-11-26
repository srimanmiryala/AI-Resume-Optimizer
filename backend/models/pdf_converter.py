import os
import fitz  # PyMuPDF
import markdown
from xhtml2pdf import pisa  # Changed library to fix Windows error

def pdf_to_markdown(pdf_path):
    """
    Extract text from a PDF and return it as a string.
    """
    md_content = []
    try:
        # Open the PDF
        doc = fitz.open(pdf_path)
        
        # Loop through pages
        for page_num, page in enumerate(doc, start=1):
            text = page.get_text("text").strip()
            if text:
                md_content.append(f"## Page {page_num}\n\n")
                md_content.append(text + "\n\n")
        
        return "".join(md_content)
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return ""

def save_markdown_to_file(markdown_content, filepath):
    """
    Save string content to a markdown file.
    """
    try:
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(markdown_content)
        return filepath
    except Exception as e:
        print(f"Error saving markdown: {e}")
        return None

def markdown_to_pdf(input_md_path, output_pdf_path):
    """
    Convert a Markdown file to a PDF file using xhtml2pdf.
    """
    try:
        # 1. Read Markdown
        if os.path.isfile(input_md_path):
            with open(input_md_path, 'r', encoding='utf-8') as f:
                md_content = f.read()
        else:
            md_content = input_md_path

        # 2. Convert to HTML
        # We use standard markdown conversion
        html_body = markdown.markdown(md_content, extensions=['extra', 'codehilite', 'toc'])

        # 3. Create HTML Container with CSS
        # xhtml2pdf supports specific CSS
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                @page {{ size: A4; margin: 2cm; }}
                body {{ font-family: Helvetica, sans-serif; font-size: 12pt; line-height: 1.5; color: #333; }}
                h1 {{ color: #2c3e50; border-bottom: 2px solid #2c3e50; padding-bottom: 10px; font-size: 24pt; }}
                h2 {{ color: #34495e; margin-top: 20px; border-bottom: 1px solid #eee; font-size: 18pt; }}
                ul {{ margin-bottom: 10px; }}
                li {{ margin-bottom: 5px; }}
                p {{ margin-bottom: 10px; }}
                pre {{ background-color: #f8f8f8; border: 1px solid #ddd; padding: 10px; }}
            </style>
        </head>
        <body>
            {html_body}
        </body>
        </html>
        """

        # 4. Write PDF using xhtml2pdf
        with open(output_pdf_path, "wb") as result_file:
            pisa_status = pisa.CreatePDF(
                src=html_content,
                dest=result_file
            )

        if pisa_status.err:
            print(f"Error creating PDF: {pisa_status.err}")
            return False
            
        return True

    except Exception as e:
        print(f"Error converting to PDF: {e}")
        return False
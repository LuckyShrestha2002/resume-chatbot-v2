import PyPDF2
import io
import re
from typing import Optional


def normalize_text(text: str) -> str:
    """Normalize text by replacing common PDF ligatures and cleaning whitespace."""
    if not text:
        return ""
    
    # Common PDF ligatures using unicode points
    ligatures = {
        "\ufb00": "ff",
        "\ufb01": "fi",
        "\ufb02": "fl",
        "\ufb03": "ffi",
        "\ufb04": "ffl",
        "ﬀ": "ff",
        "ﬁ": "fi",
        "ﬂ": "fl",
        "ﬃ": "ffi",
        "ﬄ": "ffl",
        "\u00de": "Th", # Þ (sometimes used for Th)
        "\u2013": "-",  # en dash
        "\u2014": "-",  # em dash
        "\u2018": "'",  # left single quote
        "\u2019": "'",  # right single quote
        "\u201c": '"',  # left double quote
        "\u201d": '"',  # right double quote
    }
    
    for ligature, replacement in ligatures.items():
        text = text.replace(ligature, replacement)
        
    return text.strip()


from pdfminer.high_level import extract_text as pdfminer_extract_text

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract all text content from a PDF file using pdfminer."""
    # Use pdfminer for better ligature handling and structure
    text = pdfminer_extract_text(io.BytesIO(file_bytes))
    return normalize_text(text)


def parse_resume_sections(raw_text: str) -> dict:
    """Parse raw resume text into structured sections."""
    section_patterns = [
        r"(?i)(summary|objective|about\s*me|profile)",
        r"(?i)(experience|work\s*experience|employment|professional\s*experience)",
        r"(?i)(education|academic|qualification)",
        r"(?i)(skills|technical\s*skills|core\s*competencies|technologies)",
        r"(?i)(projects|personal\s*projects|key\s*projects)",
        r"(?i)(certifications?|certificates?|licenses?)",
        r"(?i)(awards?|achievements?|honors?)",
        r"(?i)(languages?)",
        r"(?i)(interests?|hobbies?)",
        r"(?i)(references?|contact)",
        r"(?i)(publications?|research)",
        r"(?i)(volunteer|community)",
    ]

    sections = {}
    lines = raw_text.split("\n")
    current_section = "header"
    current_content = []

    for line in lines:
        line_stripped = line.strip()
        if not line_stripped:
            current_content.append("")
            continue

        matched = False
        for pattern in section_patterns:
            if re.match(pattern, line_stripped):
                # Save previous section
                if current_content:
                    sections[current_section] = "\n".join(current_content).strip()
                current_section = re.sub(
                    r"[^a-z_]", "", line_stripped.lower().replace(" ", "_")
                )
                current_content = []
                matched = True
                break

        if not matched:
            current_content.append(line_stripped)

    # Save the last section
    if current_content:
        sections[current_section] = "\n".join(current_content).strip()

    return sections


def get_resume_context(raw_text: str, sections: Optional[dict] = None) -> str:
    """Build a structured context string for the LLM. Keep casing and structure."""
    if sections:
        parts = []
        for section_name, content in sections.items():
            if content:
                # Use a clear header for each section
                parts.append(f"--- {section_name.replace('_', ' ').upper()} ---")
                parts.append(content)
        return "\n\n".join(parts)
    return raw_text

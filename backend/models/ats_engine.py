import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

def calculate_match_score(resume_text: str, job_description: str) -> float:
    """
    Calculates the similarity percentage between resume and JD using TF-IDF.
    Returns a score between 0 and 100.
    """
    # Simple check to avoid empty inputs crashing the vectorizer
    if not resume_text or not job_description:
        return 0.0

    documents = [resume_text, job_description]
    vectorizer = TfidfVectorizer(stop_words='english')
    
    try:
        tfidf_matrix = vectorizer.fit_transform(documents)
        # Calculate Cosine Similarity
        match_score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        return round(match_score * 100, 2)
    except:
        return 0.0

def extract_missing_keywords(resume_text: str, job_description: str) -> list:
    """
    Identifies important keywords in the JD that are missing from the resume.
    """
    if not job_description:
        return []

    vectorizer = TfidfVectorizer(stop_words='english')
    vectorizer.fit([job_description])
    jd_features = vectorizer.get_feature_names_out()
    
    resume_words = set(re.findall(r'\b\w+\b', resume_text.lower()))
    missing = [word for word in jd_features if word not in resume_words]
    
    # Return top 10 missing keywords by importance (simplified)
    return missing[:10]

def calculate_impact_score(resume_text: str) -> int:
    """
    Heuristic scoring: checks for 'action verbs' and 'metrics' (numbers).
    """
    if not resume_text:
        return 0

    score = 0
    # 1. Check for metrics (numbers like %, $, 20+)
    metrics_count = len(re.findall(r'\d+%|\$\d+|\d+\+', resume_text))
    if metrics_count > 5: score += 40
    elif metrics_count > 2: score += 20
    
    # 2. Check for strong action verbs (simple list for demo)
    action_verbs = ['managed', 'developed', 'created', 'led', 'improved', 'increased', 'orchestrated', 'implemented']
    verb_count = sum(1 for word in resume_text.lower().split() if word in action_verbs)
    if verb_count > 10: score += 40
    elif verb_count > 5: score += 20
    
    # 3. Baseline points
    score += 20
    return min(score, 100)
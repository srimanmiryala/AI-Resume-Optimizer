import React, { useState } from 'react';
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import axios from 'axios';

// --- 1. Firebase Configuration ---
const firebaseConfig = {
  apiKey: "AIzaSyDKzltBXjAxtnexTvqDMuWblyR7KXvhfuQ",
  authDomain: "ai-resume-optimizer-a72fb.firebaseapp.com",
  projectId: "ai-resume-optimizer-a72fb",
  storageBucket: "ai-resume-optimizer-a72fb.firebasestorage.app",
  messagingSenderId: "753714956902",
  appId: "1:753714956902:web:2554254532fd69f1b57ba7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const signInWithGoogle = () => signInWithPopup(auth, provider);

// --- 2. CSS Styles ---
const styles = `
  body { font-family: 'Inter', sans-serif; background-color: #f4f6f8; color: #333; margin: 0; }
  .container { max-width: 1000px; margin: 0 auto; padding: 20px; }

  /* Login */
  .login-screen { text-align: center; margin-top: 100px; }
  .login-screen h1 { color: #2c3e50; }

  /* Header */
  .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; border-bottom: 1px solid #e1e4e8; padding-bottom: 15px; }

  /* Layout */
  .main-content { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  @media (max-width: 768px) {
    .main-content { grid-template-columns: 1fr; }
  }

  .card { background: white; padding: 25px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }

  /* Forms */
  .form-group { margin-bottom: 15px; }
  label { display: block; margin-bottom: 8px; font-weight: 600; font-size: 0.9rem; color: #555; }
  textarea { width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-family: inherit; resize: vertical; box-sizing: border-box; }
  input[type="file"] { margin-top: 5px; font-size: 0.9rem; }

  /* Scores */
  .score-container { display: flex; gap: 20px; margin-bottom: 25px; }
  .score-box { background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center; flex: 1; border: 1px solid #e9ecef; }
  .score-val { display: block; font-size: 28px; font-weight: 800; color: #27ae60; margin-bottom: 5px; }
  .score-label { font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; color: #7f8c8d; }

  /* Keywords */
  h4 { margin-top: 0; margin-bottom: 15px; color: #2c3e50; }
  .keywords-list { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 25px; }
  .keyword-tag { background: #fff3cd; padding: 6px 12px; border-radius: 20px; font-size: 13px; color: #856404; font-weight: 500; border: 1px solid #ffeeba; }

  /* Action Area */
  .action-area { border-top: 1px solid #eee; padding-top: 20px; text-align: center; }
  .action-area p { margin-bottom: 15px; font-size: 0.9rem; color: #666; }

  /* Buttons */
  button { padding: 12px 24px; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; transition: all 0.2s; font-size: 1rem; }
  .btn-primary { background-color: #3498db; color: white; width: 100%; box-shadow: 0 2px 4px rgba(52, 152, 219, 0.3); }
  .btn-primary:hover { background-color: #2980b9; transform: translateY(-1px); }

  .btn-secondary { background-color: #ecf0f1; color: #2c3e50; padding: 8px 16px; font-size: 0.9rem; }
  .btn-secondary:hover { background-color: #bdc3c7; }

  .btn-success { background-color: #2ecc71; color: white; width: 100%; box-shadow: 0 2px 4px rgba(46, 204, 113, 0.3); }
  .btn-success:hover { background-color: #27ae60; transform: translateY(-1px); }

  button:disabled { opacity: 0.6; cursor: wait; transform: none; }
  .status-message { margin-top: 15px; font-size: 0.9rem; color: #7f8c8d; text-align: center; font-style: italic; }
`;

function App() {
  const [user, setUser] = useState(null);
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Handle Login
  const handleLogin = async () => {
    try {
      const result = await signInWithGoogle();
      setUser(result.user);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  // Analyze Resume
  const handleAnalyze = async () => {
    if (!file || !jobDescription) {
      alert("Please upload a file and enter a job description.");
      return;
    }
    setLoading(true);
    setMessage("Analyzing your resume against the job description...");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("job_description", jobDescription);

    try {
      // FIX: Changed 127.0.0.1 to localhost to resolve connection issues
      const response = await axios.post("http://localhost:8000/analyze/", formData);
      setAnalysis(response.data);
      setMessage("Analysis complete! Review your scores below.");
    } catch (error) {
      console.error("Analysis failed:", error);
      setMessage("Error analyzing resume. Make sure backend is running.");
    }
    setLoading(false);
  };

  // Generate Optimized PDF
  const handleGenerate = async () => {
    if (!analysis) return;
    setLoading(true);
    setMessage("Generating optimized PDF... This relies on GPT-4 and may take 30s.");

    const formData = new FormData();
    formData.append("resume_text", analysis.extracted_text);
    formData.append("job_description", jobDescription);

    try {
      // FIX: Changed 127.0.0.1 to localhost
      const response = await axios.post("http://localhost:8000/generate/", formData, {
        responseType: 'blob', // Important for handling PDF files
      });

      // Create a download link programmatically
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Optimized_Resume.pdf');
      document.body.appendChild(link);
      link.click();
      
      setMessage("Download started! Good luck with your application.");
    } catch (error) {
      console.error("Generation failed:", error);
      setMessage("Error generating PDF.");
    }
    setLoading(false);
  };

  // --- Login Screen ---
  if (!user) {
    return (
      <>
        <style>{styles}</style>
        <div className="container login-screen">
          <h1>Resume Optimizer AI</h1>
          <p>Login to analyze and optimize your resume for specific job roles.</p>
          <button className="btn-primary" onClick={handleLogin}>Sign in with Google</button>
        </div>
      </>
    );
  }

  // --- Dashboard ---
  return (
    <>
      <style>{styles}</style>
      <div className="container">
        <header className="header">
          <h2>Welcome, {user.displayName}</h2>
          <button className="btn-secondary" onClick={() => signOut(auth).then(() => setUser(null))}>Logout</button>
        </header>

        <div className="main-content">
          {/* Left Side: Inputs */}
          <div className="card input-section">
            <h3>1. Job Details</h3>
            <div className="form-group">
              <label>Upload Resume (PDF)</label>
              <input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} />
            </div>
            <div className="form-group">
              <label>Job Description</label>
              <textarea 
                rows="8" 
                placeholder="Paste the job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>
            <button className="btn-primary" onClick={handleAnalyze} disabled={loading}>
              {loading ? "Processing..." : "Analyze Resume"}
            </button>
            {message && <p className="status-message">{message}</p>}
          </div>

          {/* Right Side: Results */}
          {analysis && (
            <div className="card results-section">
              <h3>2. Analysis Results</h3>
              
              <div className="score-container">
                <div className="score-box">
                  <span className="score-val">{analysis.match_percentage}%</span>
                  <span className="score-label">Match Score</span>
                </div>
                <div className="score-box">
                  <span className="score-val">{analysis.impact_score}</span>
                  <span className="score-label">Impact Score</span>
                </div>
              </div>

              <h4>Missing Keywords</h4>
              <div className="keywords-list">
                {analysis.missing_keywords.map((kw, idx) => (
                  <span key={idx} className="keyword-tag">{kw}</span>
                ))}
              </div>

              <div className="action-area">
                <p>Ready to optimize? AI will rewrite your resume to include these keywords.</p>
                <button className="btn-success" onClick={handleGenerate} disabled={loading}>
                  {loading ? "Generating..." : "Download Optimized PDF"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default App;
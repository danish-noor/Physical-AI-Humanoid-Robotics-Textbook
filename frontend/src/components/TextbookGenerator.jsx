import React, { useState } from 'react';
import axios from 'axios';

const TextbookGenerator = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('university');
  const [difficultyLevel, setDifficultyLevel] = useState(3);
  const [subjectFocus, setSubjectFocus] = useState('');
  const [estimatedLength, setEstimatedLength] = useState(50);
  const [sourceFiles, setSourceFiles] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(null);
  const [generatedTextbook, setGeneratedTextbook] = useState(null);

  // Mock API base URL - in real implementation, this would come from config
  const API_BASE_URL = 'http://localhost:8000/api/textbook-generation';

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSourceFiles(files);
  };

  const uploadFiles = async () => {
    const uploadedIds = [];

    for (const file of sourceFiles) {
      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await axios.post(`${API_BASE_URL}/source-content/upload`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        uploadedIds.push(response.data.id);
      } catch (error) {
        console.error('Error uploading file:', error);
        throw error;
      }
    }

    return uploadedIds;
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setProgress(null);
    setGeneratedTextbook(null);

    try {
      // First, upload source files
      const sourceContentIds = await uploadFiles();

      // Then create textbook generation request
      const textbookData = {
        title,
        description,
        source_content_ids: sourceContentIds,
        parameters: {
          target_audience: targetAudience,
          difficulty_level: parseInt(difficultyLevel),
          subject_focus: subjectFocus,
          estimated_length: parseInt(estimatedLength),
        }
      };

      const response = await axios.post(`${API_BASE_URL}/textbooks`, textbookData);
      const textbookId = response.data.id;

      // Poll for generation progress
      await pollForCompletion(textbookId);
    } catch (error) {
      console.error('Error generating textbook:', error);
      alert('Error generating textbook: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const pollForCompletion = async (textbookId) => {
    const maxAttempts = 30; // 5 minutes with 10s intervals
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const response = await axios.get(`${API_BASE_URL}/textbooks/${textbookId}/progress`);
        const { status, progress_percentage, current_step } = response.data;

        setProgress({
          status,
          progress_percentage,
          current_step
        });

        if (status === 'completed') {
          // Get the completed textbook
          const textbookResponse = await axios.get(`${API_BASE_URL}/textbooks/${textbookId}`);
          setGeneratedTextbook(textbookResponse.data);
          break;
        } else if (status === 'failed') {
          throw new Error('Textbook generation failed');
        }

        await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
        attempts++;
      } catch (error) {
        console.error('Error polling for completion:', error);
        throw error;
      }
    }

    if (attempts >= maxAttempts) {
      throw new Error('Textbook generation timed out');
    }
  };

  return (
    <div className="textbook-generator">
      <h2>Textbook Generator</h2>

      <form onSubmit={handleGenerate}>
        <div className="form-group">
          <label htmlFor="title">Textbook Title:</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            disabled={isGenerating}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description:</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isGenerating}
          />
        </div>

        <div className="form-group">
          <label htmlFor="targetAudience">Target Audience:</label>
          <select
            id="targetAudience"
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            disabled={isGenerating}
          >
            <option value="elementary">Elementary</option>
            <option value="high_school">High School</option>
            <option value="university">University</option>
            <option value="professional">Professional</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="difficultyLevel">Difficulty Level (1-5):</label>
          <input
            type="range"
            id="difficultyLevel"
            min="1"
            max="5"
            value={difficultyLevel}
            onChange={(e) => setDifficultyLevel(e.target.value)}
            disabled={isGenerating}
          />
          <span>{difficultyLevel}</span>
        </div>

        <div className="form-group">
          <label htmlFor="subjectFocus">Subject Focus:</label>
          <input
            type="text"
            id="subjectFocus"
            value={subjectFocus}
            onChange={(e) => setSubjectFocus(e.target.value)}
            disabled={isGenerating}
          />
        </div>

        <div className="form-group">
          <label htmlFor="estimatedLength">Estimated Length (pages):</label>
          <input
            type="number"
            id="estimatedLength"
            value={estimatedLength}
            onChange={(e) => setEstimatedLength(e.target.value)}
            min="1"
            max="500"
            disabled={isGenerating}
          />
        </div>

        <div className="form-group">
          <label htmlFor="sourceFiles">Source Content Files:</label>
          <input
            type="file"
            id="sourceFiles"
            multiple
            onChange={handleFileChange}
            accept=".txt,.pdf,.doc,.docx"
            disabled={isGenerating}
          />
          <small>Supported formats: TXT, PDF, DOC, DOCX</small>
        </div>

        <button type="submit" disabled={isGenerating}>
          {isGenerating ? 'Generating...' : 'Generate Textbook'}
        </button>
      </form>

      {progress && (
        <div className="progress-section">
          <h3>Generation Progress</h3>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress.progress_percentage}%` }}
            ></div>
          </div>
          <p>Status: {progress.current_step}</p>
        </div>
      )}

      {generatedTextbook && (
        <div className="result-section">
          <h3>Generated Textbook</h3>
          <p><strong>Title:</strong> {generatedTextbook.title}</p>
          <p><strong>Status:</strong> {generatedTextbook.status}</p>
          <p><strong>Created:</strong> {new Date(generatedTextbook.created_at).toLocaleString()}</p>

          {generatedTextbook.export_formats && generatedTextbook.export_formats.length > 0 && (
            <div className="export-options">
              <h4>Export Options</h4>
              <p>Available formats: {JSON.parse(generatedTextbook.export_formats || "[]").join(", ")}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TextbookGenerator;
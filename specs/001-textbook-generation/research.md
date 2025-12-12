# Research: Textbook Generation Feature

## Decision: Language and Framework Selection
**Rationale**: Selected Python 3.11 for backend due to rich AI/ML ecosystem (transformers, langchain, openai libraries) and FastAPI's async capabilities for handling AI API calls efficiently. JavaScript/TypeScript for frontend to integrate with Docusaurus framework as specified in project constitution.

**Alternatives considered**:
- Python + Flask: Less performant than FastAPI for async operations
- Node.js + Express: Less mature AI libraries than Python
- Go: Less AI/ML ecosystem than Python
- Java/Spring: More verbose, slower development for AI prototyping

## Decision: AI Service Selection
**Rationale**: Selected OpenAI API or similar LLM (like Anthropic Claude) for textbook generation capabilities due to proven quality for educational content generation. Alternative open-source models like Llama could be used to reduce costs and meet free tier constraints.

**Alternatives considered**:
- OpenAI GPT-4: High quality but may exceed free tier costs
- Anthropic Claude: Good for educational content, potentially better cost structure
- Open-source models (Llama, Mistral): Self-hosted option to stay within free tier
- Hugging Face transformers: Self-hosted with more control but higher complexity

## Decision: Content Processing Libraries
**Rationale**: Selected Pandoc for format conversion (PDF, HTML, EPUB) due to its comprehensive support for document formats and proven reliability. BeautifulSoup for HTML processing and content manipulation. These libraries provide the necessary functionality to meet the multi-format export requirement.

**Alternatives considered**:
- WeasyPrint: PDF generation only, limited format support
- Pypandoc (Python wrapper for Pandoc): Selected as the Python integration approach
- Custom HTML/CSS to PDF conversion: More complex, less reliable than established tools
- ebooklib: EPUB-specific, limited format support

## Decision: Database and Storage Strategy
**Rationale**: Using Neon PostgreSQL as specified in constitution for storing textbook metadata, generation parameters, and user information. File storage for generated textbooks (likely using cloud storage with local fallback for development). This approach aligns with the clean architecture principle and free tier constraints.

**Alternatives considered**:
- MongoDB: Document-based storage but PostgreSQL better for relational data
- SQLite: Simpler but doesn't meet Neon requirement in constitution
- File-based storage only: Insufficient for metadata and user management needs

## Decision: Performance Optimization Strategy
**Rationale**: Implementing async processing with background tasks for textbook generation to handle the 5-minute generation time requirement. Using caching for common operations and implementing progress tracking for long-running operations. This meets the performance-driven principle while supporting low-end devices through efficient API design.

**Alternatives considered**:
- Synchronous processing: Would block user interface during generation
- Client-side generation: Would not work well on low-end devices
- Pre-generation with templates: Doesn't meet customization requirements
- Microservice architecture: Overkill for current scope, violates minimalist design

## Decision: Content Safety and Copyright Compliance
**Rationale**: Implementing content analysis using AI services to flag potential copyright issues and inappropriate content. This addresses the copyright compliance requirement while maintaining content quality. Will include user confirmation workflows for flagged content.

**Alternatives considered**:
- Manual review process: Too slow for automated generation
- No content checking: Would violate copyright compliance requirements
- Third-party content verification services: May add cost and complexity
- Keyword-based filtering: Less effective than AI-based analysis
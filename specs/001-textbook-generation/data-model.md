# Data Model: Textbook Generation Feature

## Entities

### Textbook
**Description**: Represents a generated textbook with metadata and content structure
- **id**: UUID (Primary Key)
- **title**: String (required, max 255 chars)
- **description**: Text (optional, for user reference)
- **created_at**: DateTime (auto-generated)
- **updated_at**: DateTime (auto-generated)
- **status**: Enum ['draft', 'generating', 'completed', 'failed'] (required)
- **generated_content_url**: String (URL to the generated textbook file)
- **export_formats**: JSON (available export formats: ['PDF', 'HTML', 'EPUB'])
- **user_id**: UUID (Foreign Key to User)

**Validation rules**:
- Title must not be empty
- Status must be one of the allowed values
- Created_at and updated_at are automatically set

**Relationships**:
- Belongs to User (many-to-one)
- Has many ContentBlocks (one-to-many)

### ContentBlock
**Description**: Represents a section of content within a textbook (chapters, sections, subsections)
- **id**: UUID (Primary Key)
- **textbook_id**: UUID (Foreign Key to Textbook, required)
- **content_type**: Enum ['chapter', 'section', 'subsection', 'paragraph'] (required)
- **title**: String (required for chapters/sections, optional for others)
- **content**: Text (the actual content)
- **position**: Integer (ordering within the textbook)
- **metadata**: JSON (additional formatting, styling information)

**Validation rules**:
- Content_type must be one of the allowed values
- Position must be non-negative
- Title required for chapters and sections

**Relationships**:
- Belongs to Textbook (many-to-one)

### SourceContent
**Description**: Raw source content uploaded by users for textbook generation
- **id**: UUID (Primary Key)
- **user_id**: UUID (Foreign Key to User, required)
- **textbook_id**: UUID (Foreign Key to Textbook, nullable - linked after generation)
- **filename**: String (original filename)
- **content_type**: String (MIME type of uploaded content)
- **content_url**: String (URL to stored content)
- **content_text**: Text (extracted text from uploaded content)
- **created_at**: DateTime (auto-generated)

**Validation rules**:
- Filename must not be empty
- Content_url must be a valid URL
- Created_at is automatically set

**Relationships**:
- Belongs to User (many-to-one)
- Optionally belongs to Textbook (many-to-one, after generation)

### GenerationParameters
**Description**: Parameters that control the textbook generation process
- **id**: UUID (Primary Key)
- **textbook_id**: UUID (Foreign Key to Textbook, required)
- **target_audience**: Enum ['elementary', 'high_school', 'university', 'professional'] (required)
- **difficulty_level**: Integer (1-5 scale, required)
- **subject_focus**: String (optional, specific subject area)
- **estimated_length**: Integer (estimated number of pages)
- **formatting_preferences**: JSON (user preferences for styling, layout)
- **ai_model_preferences**: JSON (specific AI model settings)

**Validation rules**:
- Target_audience must be one of the allowed values
- Difficulty_level must be between 1 and 5
- Estimated_length must be positive

**Relationships**:
- Belongs to Textbook (many-to-one)

### User
**Description**: System user with textbook generation capabilities
- **id**: UUID (Primary Key)
- **email**: String (required, unique)
- **name**: String (required)
- **created_at**: DateTime (auto-generated)
- **updated_at**: DateTime (auto-generated)
- **preferences**: JSON (user preferences for textbook generation)

**Validation rules**:
- Email must be valid and unique
- Name must not be empty
- Created_at and updated_at are automatically set

**Relationships**:
- Has many Textbooks (one-to-many)
- Has many SourceContent (one-to-many)

## State Transitions

### Textbook Status Transitions
- **draft** → **generating**: When user initiates the generation process
- **generating** → **completed**: When generation completes successfully
- **generating** → **failed**: When generation encounters an error
- **completed** → **generating**: When user requests regeneration

## Indexes
- Textbook.created_at: For chronological ordering
- Textbook.user_id: For user-specific queries
- SourceContent.user_id: For user-specific queries
- Textbook.status: For filtering by status
# PMR: AI Home — Opportunity Creation Flow
**Product**: Inpart Platform  
**Feature**: AI-assisted opportunity creation from document upload  
**Author**: Linh  
**Status**: Ready for demo development

---

## Overview

The AI Home page is the entry point for Inpart's AI assistant. It supports three features: Intelligent Search, Opportunity Creation, and Obligation Extraction. This PMR focuses exclusively on the **Opportunity Creation** flow.

The goal: a user uploads a non-confidential document (e.g. a pharma company's pitch deck). The AI extracts relevant information, matches it against the Inpart CRM database, and pre-fills an opportunity creation form for the user to review and confirm.

---

## User Story

> As a business development professional, I want to upload a company deck and have the AI automatically extract the relevant information and match it to my database, so I can create an opportunity quickly without manually filling in every field.

---

## Entry Point: AI Home Page

### Layout
- Centered AI logo + greeting: `"Hello [Name], what are you looking for today?"`
- Text input: `"Ask questions or make a request"` with `Attach files` button and `Submit` button
- Below input: three feature cards
  - **Intelligent search** — Ask questions in plain language and instantly find the most relevant information across the platform
  - **Opportunity creation** — Upload non-confidential documents and instantly create opportunities from extracted information
  - **Obligation extraction** — Upload contract documents and instantly extract all contractual obligations and action items *(Coming soon badge)*

### Behavior on card click
Clicking **Opportunity Creation** navigates to the dedicated Opportunity Creation page (full page, not modal).

---

## Page: Opportunity Creation

### URL
`/ai/opportunity-creation`

### Layout Structure
```
┌─────────────────────────────────────────┐
│ ← Back       Opportunity creation   × │  ← Header
├─────────────────────────────────────────┤
│  🔵 Inpart Assistant                    │
│  Upload a document and I'll extract     │
│  the information to create an           │
│  opportunity.                           │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │                                 │    │
│  │   Drop your file(s) here        │    │
│  │   PDF, PPTX, DOCX · Min 1kb,    │    │
│  │   Max 25MB  ⓘ                   │    │
│  │                                 │    │
│  │        [Browse files]           │    │
│  │                                 │    │
│  └─────────────────────────────────┘    │
│                                         │
│  [file chip appears here after upload]  │
│                                         │
├─────────────────────────────────────────┤
│  [Additional instructions...   ] [→]   │  ← Pinned bottom input
└─────────────────────────────────────────┘
```

### Header
- `← Back` link — returns to AI Home page
- Page title: `"Opportunity creation"`
- Share icon (right)
- `×` close icon (right) — also returns to AI Home

### Inpart Assistant message block
- Avatar/icon: Inpart AI logo
- Label: `"Inpart Assistant"`
- Message: `"Upload a document and I'll extract the information to create an opportunity."`

### Upload Zone
- Dashed border, light background
- Primary text: `"Drop your file(s) here"`
- Secondary text: `"Min 1kb, Max 25Mb ⓘ"` (tooltip on ⓘ: accepted formats)
- Button: `"Browse files"` — opens file picker
- Accepted formats: PDF, PPTX, DOCX
- Supports drag and drop

#### After file is attached
- File chip appears **above** the bottom input (shows filename + file type icon + ✕ to remove)
- Upload zone remains visible (user can add more files)
- Bottom input becomes the active focus area

### Bottom Input (Additional instructions)
- Placeholder: `"Additional instructions... (optional)"`
- Always visible, pinned to bottom
- Submit button state:
  - **Disabled** — no file attached
  - **Enabled** — file attached (even if input is empty)
- Submitting with file only (no text) is valid and is the primary use case

### Exit / Cancel behaviors
- `← Back` or `×` → return to AI Home, discard current session
- `Escape` key → same as Back
- Removing file chip (✕) → returns to empty upload zone state, Submit disabled again
- If user starts typing before uploading → allow freely, no blocking

---

## Flow: After Submit

### Step 1 — Transition to Conversation View

The page transitions from the upload layout to a **conversation thread layout**. The header stays the same (`← Back`, title, share, close).

Layout becomes:
```
┌─────────────────────────────────────────┐
│ ← Back   🔵 OncoNexa Therapeutics   × │
├─────────────────────────────────────────┤
│                                         │
│  [User bubble — right aligned]          │
│  "I just had a meeting with OncoNexa   │
│   Therapeutics and would like to create │
│   an opportunity based on their         │
│   non-confidential deck."               │
│   📄 OncoNexa Therapeutics deck.pdf ✏️  │
│                                         │
│  🔵 Inpart Assistant                    │
│  [Loading progress block]               │
│                                         │
├─────────────────────────────────────────┤
│  [Ask me anything...        ] 🎤  [→]  │
│  Auto ∨  📎                             │
│  AI content may be inaccurate. Read terms│
└─────────────────────────────────────────┘
```

- Page/tab title updates to the detected company name (e.g. `"OncoNexa Therapeutics"`) once extraction begins
- User message bubble shows the submitted text (or a default message if no text was typed: `"Create an opportunity from this document."`) + file attachment chip
- Bottom input remains accessible throughout — user can send follow-up messages while AI is processing

---

## Loading Progress Indicator

### Component structure
Displayed inside the Inpart Assistant message block during processing.

#### Elements (in order):
1. **Step list** — vertical list of processing steps, each with an icon state
2. **Skeleton form preview** (optional, appears ~halfway through loading) — fades in below the steps to signal what's coming

#### Step list states per item:
| State | Visual |
|-------|--------|
| Pending | Grey dot |
| In progress | Animated spinner (current step only) |
| Completed | Green checkmark |
| Failed | Red ✕ |

#### Steps (in order):
1. Reading document structure...
2. Extracting entities and metadata...
3. Identifying companies and assets...
4. Mapping extracted data to database...
5. Validating non-confidential classification...

#### Additional elements:
- Steps appear **one by one** as they complete (not all at once)
- Only the **current active step** has a spinner
- Show estimated time once at start: `"This usually takes 10–20 seconds"` — disappears on completion
- Optional: subtle text shimmer/pulse animation on the active step label

### Stop Button During Processing

The user can stop processing at any time:

- **Location**: The Stop button replaces the Submit button in the bottom input bar during processing
- **Visual**: Square stop icon + "Stop" label
- **Behavior on click**:
  - Processing halts immediately
  - The loading progress block freezes in its current state (showing completed steps)
  - An inline message appears: `"Stopped. The document is still attached — you can resubmit or change your instructions."`
  - A "Try again" button appears below the stopped message
  - The file chip remains in the input bar — user doesn't lose their upload

**Important**: No confirmation dialog — stopping should be immediate. The conversation thread is preserved so the user can see what steps completed before they stopped.

---

## Step 2 — AI Response + Opportunity Form

Once processing completes, the loading block is replaced by the AI response message.

### AI response text

**When all fields matched:**
> "I've analyzed the [Company Name] document and found matching information in your database. Review the details below and adjust as needed."

**When some fields have no match:**
> "I've analyzed the [Company Name] document. Some fields couldn't be matched to your database — I've left them empty for you to fill in. Review everything before creating."

**When company not found in database:**
> "I found a document from [Company Name], but this company doesn't exist in your database yet. A new company record will be created when you confirm. Please review all fields before proceeding."

---

## Opportunity Preview Form

Displayed inline inside the AI response, inside a card with title `"Opportunity preview"`.

### Fields

| Field | Required | Source |
|-------|----------|--------|
| Opportunity name | Yes | AI generated (format: `[Company] — [Asset]`) |
| Status | Yes | Default: Active |
| Company | Yes | Matched from Company database |
| Initiative | Yes | Matched from Initiative database |
| Asset | Yes | Matched from Asset database (internal or external) |
| Opportunity type | No | Matched from document |
| Additional information | No | Expandable section |

### Field States

#### Matched (high confidence — 80%+)
- Shows extracted value
- Green badge: `"100% match"` / `"80% match"`
- **Badge is hoverable/clickable** — reveals rationale tooltip on hover
- Dropdown arrow to change value

#### Matched (medium confidence — 50–79%)
- Shows extracted value
- Amber badge: `"77% match"`
- **Inline rationale displayed** below the field (not requiring hover)
- Example: `"Based on therapeutic area mentioned on page 2"`
- Dropdown arrow to change value

### Field Rationale (Progressive Disclosure)

Rationale explains how the AI matched each field. Display is progressive based on confidence:

| Confidence | Rationale Display |
|------------|-------------------|
| 80%+ | **On-demand only** — hover/click the badge to see tooltip |
| 50–79% | **Inline visible** — shown below field without interaction |
| <50% | **Inline with emphasis** — shown below field with warning styling |

#### Rationale tooltip content
Shows the source of the match:
> "Matched from page 3 of the document: 'OncoNexa Therapeutics is seeking in-licensing partnerships...'"

This gives power users transparency without cluttering the form for everyone else.

#### No match found (field is empty)
- Field is **empty** — no value pre-filled
- Amber border on the field
- Placeholder: `"No match found — search or create new"`
- Clicking/focusing the field opens a searchable dropdown:
  - Search input at top
  - Results from database below
  - `"+ Create new [Company/Asset/Initiative]"` option pinned at the bottom of the list
- Required fields with no match must be filled before Create is enabled

#### AI-generated (not from database)
- Shows generated value
- Small `AI` badge inline in the field (e.g. opportunity name)

### Asset Field — Special behavior
The Asset field supports results from **multiple databases**:
- `My data` tab — internal company assets
- `Pharmaprojects` tab (or `Cortellis`, depending on configured integrations) — external database, shows result count badge (e.g. `4`)

Each asset result shows:
- Asset name
- Company name (if from external DB)
- Asset type (e.g. `"Small molecule"`, `"Humanized monoclonal antibody"`)

### Form Actions
- `Cancel` button — discards form, returns to empty conversation state
- `Create` button — primary action, **disabled** if any required field is empty
  - If required fields are empty and user clicks Create: show inline validation message per field

### Source links
Below the form: `Source: Opportunities ↗  OncoNexa Therapeutics ↗  Oncology ↗`
These are deep links to the relevant records in the platform.

---

## Success State

When the user clicks "Create opportunity", the system shows a brief creating state, then the success card.

### Success Card Layout
```
┌─────────────────────────────────────────┐
│ ✓ Opportunity created                   │
│   Added to your opportunities list      │
├─────────────────────────────────────────┤
│ OncoNexa Therapeutics — ONX-4521        │
│ OncoNexa Therapeutics · Oncology ·      │
│ In-licensing                    [Active]│
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ Asset        │ Created             │ │
│ │ ONX-4521     │ Just now            │ │
│ │──────────────│─────────────────────│ │
│ │ ID           │ Owner               │ │
│ │ OPP-2024-0847│ You                 │ │
│ └─────────────────────────────────────┘ │
├─────────────────────────────────────────┤
│ [Undo ⏱10] [Create another] [View →]   │
└─────────────────────────────────────────┘
```

### Undo Button Behavior

The Undo button provides a time-limited window to reverse the creation:

- **Duration**: 10 seconds countdown, shown as a circular countdown indicator or badge
- **Behavior on click**:
  - Opportunity record is deleted from database
  - User returns to the form in its previously filled state (exactly as before clicking Create)
  - Form reappears with all the same values
  - Inline notice: `"Opportunity undone. You can edit and recreate."`

#### When Undo disappears:
The Undo button disappears (and action becomes final) when:
1. **Timer expires** — 10 seconds pass
2. **User takes forward action**:
   - Clicks "View opportunity"
   - Clicks "Create another"
   - Types in the chat input
   - Navigates away

After Undo disappears, it's replaced by "Copy link" button.

### "Create Another" Behavior

When user clicks "Create another":
- **Clear the conversation thread** — start fresh
- **Keep the document attached** in the input bar (user doesn't need to re-upload)
- Show note in assistant message: `"Same document attached — upload a new one or submit again to create another opportunity from it."`
- This saves time when working through a deck that contains multiple assets

### "View Opportunity" Button
- Primary action, navigates to the created opportunity detail page
- Clears the undo window immediately

---

## Continuous Conversation

After the form appears, the user can:
- Edit any field directly in the form
- Type in the bottom input to ask follow-up questions or give corrections (e.g. `"Actually use the Oncology initiative"`)
- The AI responds inline in the thread and updates the form accordingly
- User can submit the form at any time once required fields are filled

---

## Error States

| Scenario | Behavior |
|----------|----------|
| File too large (>25MB) | Inline error on upload zone: `"File exceeds 25MB limit"` |
| Unsupported file type | Inline error: `"Only PDF, PPTX, and DOCX files are supported"` |
| AI processing fails | Error message in assistant block: `"Something went wrong while analyzing your document. Please try again."` + Retry button |
| Company not in DB | Empty company field + amber border + `"+ Create new company"` option in dropdown |
| Asset not in DB | Empty asset field + amber border + `"+ Create new asset"` option in dropdown |
| Required field empty on Create | Inline field validation: `"This field is required"` |

---

---

## Chat History

### Access Point
Chat history is accessible via the **AI avatar icon** at the top of the side navigation. Clicking it opens a side drawer panel.

### History Panel Layout
```
┌─────────────────────────────────┐
│ AI Conversations                │
├─────────────────────────────────┤
│ Today                           │
│ ┌─────────────────────────────┐ │
│ │ OncoNexa Therapeutics       │ │
│ │ Opportunity creation · 2h ago│ │
│ └─────────────────────────────┘ │
│ ┌─────────────────────────────┐ │
│ │ Pfizer partnership search    │ │
│ │ Intelligent search · 4h ago │ │
│ └─────────────────────────────┘ │
│                                 │
│ This week                       │
│ ┌─────────────────────────────┐ │
│ │ Moderna collaboration        │ │
│ │ Opportunity creation · 3d ago│ │
│ └─────────────────────────────┘ │
│                                 │
│ Earlier                         │
│ ...                             │
└─────────────────────────────────┘
```

### Conversation List Item
Each item shows:
- **Title** — auto-generated from detected company name or first user message
- **Feature type** — "Opportunity creation", "Intelligent search", etc.
- **Timestamp** — relative time (2h ago, 3d ago, etc.)

### On Click
- Opens the full conversation thread in **read-only mode**
- Shows option to "Continue this conversation" or "Start a related new conversation"

### Auto-Generated Titles
Each AI conversation auto-generates a title based on:
1. **Detected company name** (preferred) — e.g., "OncoNexa Therapeutics"
2. **First user message** (fallback) — truncated to first 30 characters
3. **Feature + timestamp** (last resort) — e.g., "Opportunity creation · Nov 14"

This ensures the history list is scannable without opening each item.

---

## Out of Scope (for this demo)

- Obligation extraction flow
- Intelligent search flow
- Multiple file upload handling
- Editing the opportunity after creation
- Mobile responsive layout
- Full chat history implementation (UI only for demo)

---

## Resolved Questions

1. **Should the page title update dynamically to the detected company name?**
   → **Yes.** Title updates to detected company name once extraction begins.

2. **If user removes the attached file after conversation started, should the thread reset or persist?**
   → **Persist.** The conversation history remains; user can re-attach a file or continue with text input.

3. **"Create another" — persist previous chat or start fresh?**
   → **Start fresh, but keep document attached.** The previous conversation context doesn't apply to a new opportunity, but the document likely does.

4. **Where should chat history live?**
   → **AI avatar in side nav.** Clicking opens a history drawer panel.

---

## Open Questions

1. What happens if the AI detects the document is confidential during the validation step?
2. Should `"+ Create new company"` trigger an inline mini-form within the dropdown, or navigate to a separate company creation page?
3. Should there be a limit on chat history retention (e.g., last 30 days)?
4. Should users be able to rename or delete conversations from history?
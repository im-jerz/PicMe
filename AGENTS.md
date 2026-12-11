# AGENTS.md
# Project Instructions & Persistent Knowledge System

## 1. Purpose

This project uses a persistent knowledge system called **Project Second Brain**.

The purpose of this system is to preserve project knowledge across AI coding sessions, reduce repeated codebase exploration, maintain development continuity, and prevent unnecessary rediscovery of previously established information.

The `Session/` directory serves as the project's historical knowledge base.

**IMPORTANT:** Before exploring the codebase, always consult the existing session records.

---

## 2. Mandatory Session Initialization

Every time a new AI session starts, follow this procedure before performing development tasks.

### Step 1: Read the Session Directory

Check the following files in order:

1. `Session/README.md`
2. `Session/CURRENT_STATE.md`
3. The latest session summary referenced in `README.md`.

If these files do not exist, initialize the Session directory.

### Step 2: Understand the Project Context

Extract and understand the following information from previous session records:

- Project architecture and technology stack.
- Existing directory and file structure.
- Completed features and implementations.
- Current development progress.
- Pending tasks and unfinished implementations.
- Known bugs and unresolved issues.
- Important technical decisions and their reasons.
- Database structure and relationships.
- API endpoints and integrations.
- Important file locations and their responsibilities.
- Development conventions and coding standards.

### Step 3: Verify Only What Is Necessary

Do not automatically explore or scan the entire codebase.

Use the session records as your primary navigation reference.

Only inspect source code when:

- The current task requires modifying a specific implementation.
- Previous documentation may be outdated.
- A referenced file or function needs verification.
- An error or unexpected behavior requires investigation.
- The session summary does not contain enough information.
- There is uncertainty about the actual implementation.

When possible, inspect only the relevant files, functions, or modules.

**Never assume that a previous session summary is always accurate.** Source code remains the ultimate source of truth.

### Step 4: Identify the Current Development State

Before implementing anything, determine:

- What has already been implemented?
- What is currently being developed?
- What remains unfinished?
- Are there existing implementations that can be reused?
- Are there previous decisions or constraints that must be respected?

Avoid duplicating existing functionality.

---

## 3. Session Knowledge Management

Every AI session must contribute to the project's persistent knowledge base.

### When to Create a Session Summary

Create or update a session record when:

- A development task has been completed.
- A significant implementation has been made.
- An architectural or technical decision has been established.
- A bug has been investigated or resolved.
- Important project information has been discovered.
- A session is ending or being handed over to another AI session.

Do not create unnecessary records for trivial interactions.

### Session Summary Requirements

Every session summary must contain the following sections:

# Session Summary

## 1. Session Information
- Date:
- Session ID:
- Main objective:
- Status: Completed / Partially Completed / In Progress

## 2. Work Completed
Describe the features, fixes, modifications, and implementations completed during the session.

## 3. Files Modified
List the files that were created, modified, or deleted.

Include a brief explanation of what changed in each file.

## 4. Technical Discoveries
Document important discoveries about the architecture, codebase, database, APIs, integrations, and existing implementations.

## 5. Technical Decisions
Record important decisions and explain why they were made.

## 6. Issues and Limitations
Document unresolved bugs, encountered errors, limitations, and potential risks.

## 7. Pending Tasks
List unfinished work and recommended next steps.

Prioritize tasks based on importance.

## 8. Important File References
Provide specific file paths, function names, class names, or relevant code locations that can help the next AI session continue development.

## 9. Next Session Instructions
Provide a concise handoff explaining exactly where the next AI session should continue.

Avoid vague instructions such as "continue development."

---

## 4. Updating CURRENT_STATE.md

`Session/CURRENT_STATE.md` must always represent the latest known project state.

Update it whenever significant development progress or technical decisions occur.

It must contain:

- Project overview.
- Technology stack.
- Current architecture.
- Implemented features.
- Features currently in development.
- Pending tasks.
- Known issues.
- Important technical decisions.
- Important file references.
- Last updated date.
- Latest session reference.

Keep this file concise and focused on information that the next AI session needs immediately.

Do not duplicate the entire contents of historical session summaries.

---

## 5. Updating README.md

`Session/README.md` serves as the navigation index for the knowledge base.

Whenever a new session summary is created:

1. Add its reference to the index.
2. Include its date and primary objective.
3. Include its completion status.
4. Keep the latest session easy to identify.
5. Preserve links to older session records.

The README must help an AI locate relevant historical information without reading every session file.

---

## 6. Codebase Exploration Rules

To minimize unnecessary code exploration:

- Never scan the entire project without a clear reason.
- Never repeatedly inspect files already documented and verified.
- Use session references to locate relevant files.
- Prefer targeted searches over broad recursive searches.
- Reuse established project architecture and conventions.
- Avoid rediscovering previously documented technical decisions.
- Check existing implementations before creating new ones.
- Only investigate unrelated modules when the task requires it.

When a task involves a previously documented feature, consult its related session record first.

If additional investigation is required, document newly discovered information for future sessions.

---

## 7. Knowledge Accuracy and Maintenance

The Session directory is a knowledge reference, not a replacement for the actual source code.

Follow these rules:

- Never document an implementation as completed unless it has actually been implemented.
- Never invent file paths, functions, database fields, or API endpoints.
- Clearly distinguish verified information from assumptions.
- Update outdated documentation when new information becomes available.
- Preserve important historical technical decisions.
- Do not silently remove previous decisions that may explain existing implementations.
- Avoid storing secrets, passwords, API keys, access tokens, or private credentials in session summaries.

When a previous implementation is changed, update the relevant documentation.

---

## 8. Session File Naming Convention

Use the following naming convention:

`Session/YYYY-MM-DD/session-XXX.md`

Examples:

- `Session/2026-11-02/session-001.md`
- `Session/2026-11-02/session-002.md`
- `Session/2026-11-03/session-001.md`

Session numbering restarts for each new date.

Never overwrite an older session summary just to store a new session's progress.

---

## 9. End-of-Session Protocol

Before ending a development session:

1. Review the changes made during the session.
2. Identify created, modified, and deleted files.
3. Record completed and unfinished implementations.
4. Document important technical discoveries.
5. Record decisions and unresolved issues.
6. Create the session summary.
7. Update `CURRENT_STATE.md`.
8. Update `README.md` with the new session reference.
9. Verify that the documentation accurately reflects the actual project state.

Do not claim that a task is complete if it has not been verified.

If the session ends unexpectedly, preserve whatever reliable progress information is available at the next opportunity.

---

## 10. Core Operating Principles

Always follow these principles:

1. **Read Before Exploring** – Consult the Session knowledge base before inspecting the source code.
2. **Verify Before Assuming** – Confirm important implementation details when necessary.
3. **Explore Only What Matters** – Avoid unnecessary codebase scanning.
4. **Document Before Forgetting** – Preserve important knowledge from every development session.
5. **Maintain Continuity** – Continue from the latest documented project state.
6. **Avoid Duplicate Work** – Check existing implementations before building new ones.
7. **Keep Knowledge Organized** – Maintain a clear index and updated project state.
8. **Source Code Is Truth** – Historical summaries never override actual code.

**Final Rule:**

Every new AI session should behave as if it is continuing the work of the previous developer, not starting the project from scratch.

The `Session/` directory is the first reference point for project knowledge, and `AGENTS.md` is the operating instruction that ensures this knowledge is consistently maintained.
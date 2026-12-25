# Frontend Work Guide

## Responsibility
Frontend owns presentation, interaction, routing UX, accessibility, and client-side input validation. Backend owns identity, authorization, official records, scoring, and progress.

## Expected core journey
Target pekerjaan → simulasi interview → laporan → personal Learning Path → latihan/assessment → progres → simulasi ulang. Render only states backed by real API data.

## Implementation checklist
- Inspect current route, feature, API client, shared types, and tests before adding files.
- Use BE endpoints only; never call AI service from a browser component.
- Treat API contract as versioned; don't infer endpoint shapes from UI mockups.
- Model loading, empty, pending, insufficient-evidence, unauthorized, unavailable, and error states explicitly.
- Keep the interview session context immutable for past sessions; a later Target edit must not rewrite an old report.
- Avoid duplicate state when server data is authoritative.
- Add component/route tests for changed behavior and verify responsive/accessibility behavior.

## Not in scope
Psychometric testing, generic LMS, job board, career matching, fake progress, and browser-side score calculation.

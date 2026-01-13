# Project Context

## Purpose
This project wants to create a simple website replicating rPlaces. I want to deploy this as a lightwait website, receiving data from a backend service and display data. It must handle updates when the website is not observed, limiting queries. Crucial element (since the data is large and shared across manu datafiles) is being able to read and return data from file seamlessly, limiting memory usage (only at most 2 files being loaded in memory at the time). Every user will alway see the same snapshop, and when data is finised, it loops from the beginning.

## Tech Stack
- [List your primary technologies]
- Node.js and javascript

## Project Conventions

### Code Style
Use ESM and TypeScript with strict mode. Declare with const; use let only for reassignment. Prefer arrow functions and destructuring for clarity. Always use strict equality (===).

Write asynchronous code using async/await with try/catch. Implement early returns to keep nesting shallow. Keep functions pure and small, focusing on a single task. Pass dependencies explicitly to avoid side effects. Match implementation naming strictly to your OpenSpec definitions.

### Architecture Patterns
Small website architecture should follow a simple Route-Service-Data flow to ensure organization without bloat. The Route layer acts as the gatekeeper; it handles HTTP concerns, extracts parameters, and validates input against your spec. It should contain no logic, serving only to trigger a service and return a response.

The Service layer houses the application's intelligence. All business rules, calculations, and logic reside here in plain functions. By isolating this layer, you ensure the core functionality remains independent of the web framework and the database structure.

The Data layer manages persistence. It contains the specific queries or storage logic required to interact with your database. Information flows linearly: the Route calls the Service, the Service calls the Data layer, and the result returns up the chain. This separation prevents "spaghetti code" by ensuring each file has exactly one responsibility.

### Testing Strategy
Not a priority as of now.

### Git Workflow
Make atomic commit, briefly commented.

## Domain Context
This project wants to create a simple website replicating rPlaces. rPlace was an experiment in which user could place of square in a matrics of a given color; each square could not be chaged for the subsequent 5min.
I have downloaded the data correponding to the placements of squares. I would like to replicate that experiment in a website.

## Important Constraints
Do not event open the files during development, are too big. If you wanna inspect, only use rplace_test.json

## External Dependencies
[Document key external services, APIs, or systems]

## Change protocol (OpenSpec)

For every OpenSpec change:

- After any code edits, update the change’s `implementation-notes.md` with:
  - files changed
  - behaviour changes (inputs/outputs)
  - tests added/updated
  - follow-ups / debt

  If `openspec/changes/<change-id>/implementation-notes.md` does not exist, create it.

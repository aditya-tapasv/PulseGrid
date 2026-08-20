# PulseGrid

**Decision intelligence for product teams.** PulseGrid helps product managers, designers, developers, and other workspace members compare options, run structured polls, capture confidence and reasoning, and reach decisions with role-aware weighting.

> **Live demo:** https://pulse-grid-iota.vercel.app

## Why it exists

Teams often make product choices across fragmented conversations and unstructured votes. PulseGrid provides a shared workspace for creating polls, collecting inputs from different roles, and reviewing results and analytics in one place.

## Core capabilities

- Email/password authentication and onboarding with Supabase
- Workspace, team, and member structure
- Poll creation, options, voting, results, and analytics views
- Role-aware weighting models for decision-making
- Optional anonymous voting, confidence scores, reasoning prompts, and deadlines
- Protected dashboard, poll, results, settings, and analytics routes
- Android wrapper via Capacitor

## Technical architecture

```text
Next.js App Router + React client UI
        ↓
        Server actions / authenticated application routes
                ↓
                Supabase Auth + PostgreSQL
                        ↓
                        Row Level Security policies and SQL helper functions
                        ```

                        ### Authorization and data design

                        The Supabase schema models profiles, workspaces, teams, workspace membership, weighting models, polls, options, and votes. It enables Row Level Security and defines policies/helper functions so workspace membership and roles control access to polls and voting actions.

                        ## Tech stack

                        - **Frontend:** Next.js 16, React 19, TypeScript, CSS Modules
                        - **UI and state:** Framer Motion, Lucide React, Zustand, Recharts
                        - **Backend/data:** Supabase Auth, PostgreSQL, Row Level Security, PL/pgSQL
                        - **Mobile:** Capacitor / Android
                        - **Deployment:** Vercel

                        ## Key engineering areas to discuss

                        - Designing a multi-workspace data model with memberships and team roles
                        - Applying Row Level Security around workspaces, polls, poll options, and votes
                        - Implementing server-side actions for authentication, onboarding, and polling workflows
                        - Separating authenticated dashboard routes from login/onboarding flows
                        - Building interactive voting and results interfaces in TypeScript

                        ## Run locally

                        ### Prerequisites

                        - Node.js 20+
                        - A Supabase project

                        ### Setup

                        1. Clone the repository.
                        2. Install dependencies:

                           ```bash
                              npm install
                                 ```

                                 3. Create a local `.env.local` file. Do not commit it. Add only the environment variables required by the Supabase client configuration.
                                 4. In a development Supabase project, review and apply `supabase/schema.sql`.
                                 5. Start the app:

                                    ```bash
                                       npm run dev
                                          ```

                                          6. Open `http://localhost:3000`.

                                          ### Optional Android wrapper

                                          ```bash
                                          npm run cap:sync:android
                                          npm run cap:open:android
                                          ```

                                          ## Screenshots

                                          Add 3–4 screenshots here before publishing this README broadly:

                                          1. Landing page
                                          2. Poll-creation flow
                                          3. Voting/results view
                                          4. Analytics or workspace view

                                          ## Project status

                                          Active prototype / portfolio project. The live demo is intended for evaluation; use a development Supabase project and test data only.

                                          ## Future improvements

                                          - Add automated tests for authorization boundaries and voting workflows
                                          - Add an `.env.example` documenting non-sensitive configuration keys
                                          - Add a clear product walkthrough and screenshots/GIFs
                                          - Add input validation, error-state coverage, and accessibility checks

                                          ## Authorship note

                                          Before publishing, replace or expand this section with a truthful description of your own contribution, collaborators, and any scaffolding, tutorials, AI assistance, or starter code used. Only claim work you can explain and defend in an interview.
                                          

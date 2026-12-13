#!/usr/bin/env python3
"""
AgentForge Full-Form Documentary Script & Audio-First Timeline Generator.
Synthesizes 80 punchy, cliché-free editorial shots across 10 chapters, probes
exact millisecond duration via FFprobe, and locks zero-drift Remotion frame ranges.
"""
import os
import json
import subprocess

SHOTS = [
    # =========================================================================
    # CHAPTER 1: THE AUTONOMY TRAP (Shots 1 - 8)
    # =========================================================================
    {
        "id": 1, "chapter": 1, "chapterTitle": "THE AUTONOMY TRAP",
        "title": "Smart Brains, Broken Hands",
        "narration": "Modern AI models can architect entire software systems in seconds, yet connecting them to live production tools creates chaos.",
        "visualType": "hook_chaos", "theme": "charcoal_vermilion", "accent": "#E11D48"
    },
    {
        "id": 2, "chapter": 1, "chapterTitle": "THE AUTONOMY TRAP",
        "title": "Unbounded Shell Hazard",
        "narration": "Give an autonomous coding agent raw terminal access, and one misread file can trigger irreversible deletions or forced pushes.",
        "visualType": "shell_danger", "theme": "charcoal_vermilion", "accent": "#EF4444"
    },
    {
        "id": 3, "chapter": 1, "chapterTitle": "THE AUTONOMY TRAP",
        "title": "The Plaintext Token Leak",
        "narration": "Worse still, most agent frameworks store sensitive OAuth tokens in plaintext environment files sitting right inside your codebase.",
        "visualType": "env_leak", "theme": "charcoal_slate", "accent": "#F59E0B"
    },
    {
        "id": 4, "chapter": 1, "chapterTitle": "THE AUTONOMY TRAP",
        "title": "Context Choking at Scale",
        "narration": "Connect five servers over Model Context Protocol, and fifty tool schemas silently burn thirty thousand prompt tokens every turn.",
        "visualType": "context_tax", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 5, "chapter": 1, "chapterTitle": "THE AUTONOMY TRAP",
        "title": "Hallucinated Tool Calls",
        "narration": "Without ground truth checks, reasoning models waste minutes calling unconfigured tools and parsing ambiguous JSON failures.",
        "visualType": "hallucinated_tool", "theme": "charcoal_vermilion", "accent": "#FB7185"
    },
    {
        "id": 6, "chapter": 1, "chapterTitle": "THE AUTONOMY TRAP",
        "title": "Zero Verification Gates",
        "narration": "Once a model decides to publish a release or charge an API, raw adapters execute immediately without human confirmation.",
        "visualType": "no_gate_warn", "theme": "amber_kraft", "accent": "#F59E0B"
    },
    {
        "id": 7, "chapter": 1, "chapterTitle": "THE AUTONOMY TRAP",
        "title": "Brain vs Runtime Separation",
        "narration": "The solution isn't weaker AI. Agents need a deterministic local runtime between reasoning and real-world side effects.",
        "visualType": "brain_vs_body", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 8, "chapter": 1, "chapterTitle": "THE AUTONOMY TRAP",
        "title": "Enter AgentForge v1.1.0",
        "narration": "That is why we engineered AgentForge: an open-source, zero-trust capability harness built natively for Google Antigravity.",
        "visualType": "agentforge_reveal", "theme": "editorial_parchment", "accent": "#E11D48"
    },

    # =========================================================================
    # CHAPTER 2: ARCHITECTURE & BRIDGE REGISTRY (Shots 9 - 16)
    # =========================================================================
    {
        "id": 9, "chapter": 2, "chapterTitle": "ARCHITECTURE & BRIDGE REGISTRY",
        "title": "Live Open-Source Codebase",
        "narration": "Written in strict TypeScript 5.6 under the MIT license, AgentForge runs 100 percent locally on your machine with zero cloud brokers.",
        "visualType": "github_hero_real", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 10, "chapter": 2, "chapterTitle": "ARCHITECTURE & BRIDGE REGISTRY",
        "title": "Three-Layer Architecture",
        "narration": "Its architecture separates cognitive planning in Antigravity from manifest validation, security gating, and service execution.",
        "visualType": "three_layer_arch", "theme": "obsidian_emerald", "accent": "#34D399"
    },
    {
        "id": 11, "chapter": 2, "chapterTitle": "ARCHITECTURE & BRIDGE REGISTRY",
        "title": "Declarative Bridge Manifests",
        "narration": "Every external integration starts with a validated JSON manifest declaring exact actions, parameter schemas, and risk tiers.",
        "visualType": "bridge_manifest_code", "theme": "charcoal_slate", "accent": "#60A5FA"
    },
    {
        "id": 12, "chapter": 2, "chapterTitle": "ARCHITECTURE & BRIDGE REGISTRY",
        "title": "Strict Startup Validator",
        "narration": "At startup, the BridgeValidator rejects malformed definitions before any agent ever sees an unsafe or ambiguous tool signature.",
        "visualType": "validator_pipeline", "theme": "editorial_parchment", "accent": "#0284C7"
    },
    {
        "id": 13, "chapter": 2, "chapterTitle": "ARCHITECTURE & BRIDGE REGISTRY",
        "title": "38 Built-In Production Bridges",
        "narration": "Out of the box, AgentForge ships 38 typed service bridges covering YouTube, GitHub, Cloudflare, LinkedIn, Slack, and Stripe.",
        "visualType": "bridges_grid_real", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 14, "chapter": 2, "chapterTitle": "ARCHITECTURE & BRIDGE REGISTRY",
        "title": "Databases & Infrastructure",
        "narration": "It connects directly to PostgreSQL, MongoDB, Redis, SQLite, Docker containers, AWS S3 buckets, and Supabase edge runtimes.",
        "visualType": "infra_matrix", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 15, "chapter": 2, "chapterTitle": "ARCHITECTURE & BRIDGE REGISTRY",
        "title": "BaseIntegrationAdapter Contract",
        "narration": "Every adapter implements a uniform TypeScript base class enforcing health probes, strict input validation, and structured outputs.",
        "visualType": "adapter_contract", "theme": "charcoal_slate", "accent": "#A78BFA"
    },
    {
        "id": 16, "chapter": 2, "chapterTitle": "ARCHITECTURE & BRIDGE REGISTRY",
        "title": "Zero Proxy Latency",
        "narration": "Your code, tokens, and requests travel straight from localhost to upstream endpoints without touching third-party middleware.",
        "visualType": "direct_connection", "theme": "editorial_parchment", "accent": "#059669"
    },

    # =========================================================================
    # CHAPTER 3: ZERO-LEAK CREDENTIAL VAULT (Shots 17 - 24)
    # =========================================================================
    {
        "id": 17, "chapter": 3, "chapterTitle": "ZERO-LEAK CREDENTIAL VAULT",
        "title": "Isolated Outside Git",
        "narration": "Security starts by banning secrets from project folders. Credentials live strictly inside protected operating system app directories.",
        "visualType": "vault_directory_tree", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 18, "chapter": 3, "chapterTitle": "ZERO-LEAK CREDENTIAL VAULT",
        "title": "Windows DPAPI Hardware Sealing",
        "narration": "On Windows, AgentForge encrypts keys through ProtectedData DPAPI, binding decryption cryptographically to your active Windows user.",
        "visualType": "dpapi_vault_real", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 19, "chapter": 3, "chapterTitle": "ZERO-LEAK CREDENTIAL VAULT",
        "title": "StdIn Pipe Secret Hygiene",
        "narration": "Even encryption payloads stream over standard input pipes so process monitors never glimpse temporary tokens inside CLI arguments.",
        "visualType": "stdin_pipe_shield", "theme": "charcoal_slate", "accent": "#34D399"
    },
    {
        "id": 20, "chapter": 3, "chapterTitle": "ZERO-LEAK CREDENTIAL VAULT",
        "title": "AES-256-GCM Cross-Platform",
        "narration": "On Linux and macOS, AgentForge switches to AES-256-GCM authenticated encryption with per-file scrypt salts and owner-only permissions.",
        "visualType": "aes_gcm_cipher", "theme": "editorial_parchment", "accent": "#0F766E"
    },
    {
        "id": 21, "chapter": 3, "chapterTitle": "ZERO-LEAK CREDENTIAL VAULT",
        "title": "RFC 8252 Native Loopback OAuth",
        "narration": "For Google, LinkedIn, and X sign-ins, a temporary loopback server listens strictly on 127.0.0.1 with SHA-256 PKCE challenges.",
        "visualType": "oauth_pkce_flow", "theme": "blueprint_navy", "accent": "#60A5FA"
    },
    {
        "id": 22, "chapter": 3, "chapterTitle": "ZERO-LEAK CREDENTIAL VAULT",
        "title": "DNS Rebinding & Origin Blocks",
        "narration": "That callback listener inspects Host and Origin headers on every request, blocking cross-site attacks and rejecting duplicate replays.",
        "visualType": "dns_rebinding_block", "theme": "charcoal_vermilion", "accent": "#F43F5E"
    },
    {
        "id": 23, "chapter": 3, "chapterTitle": "ZERO-LEAK CREDENTIAL VAULT",
        "title": "Automatic Deep Redaction Engine",
        "narration": "Before any error or workflow output returns to the model, a recursive redactor scrubs tokens, secrets, upload IDs, and personal emails.",
        "visualType": "redaction_scrub", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 24, "chapter": 3, "chapterTitle": "ZERO-LEAK CREDENTIAL VAULT",
        "title": "LLMs Never See Raw Keys",
        "narration": "Even if an untrusted webpage injects malicious instructions, the AI context window never holds a single raw credential string.",
        "visualType": "llm_blindfold", "theme": "editorial_parchment", "accent": "#059669"
    },

    # =========================================================================
    # CHAPTER 4: 5-TIER PERMISSION GATES & AUDIT CHAIN (Shots 25 - 32)
    # =========================================================================
    {
        "id": 25, "chapter": 4, "chapterTitle": "5-TIER PERMISSION GATES",
        "title": "Five Deterministic Risk Tiers",
        "narration": "Every tool call passes through PermissionManager, which enforces five strict risk tiers before a single network byte leaves localhost.",
        "visualType": "five_tier_pyramid", "theme": "amber_kraft", "accent": "#F59E0B"
    },
    {
        "id": 26, "chapter": 4, "chapterTitle": "5-TIER PERMISSION GATES",
        "title": "Sub-15ms Read & Local Flow",
        "narration": "Tier one read actions and tier two local writes execute automatically in milliseconds, keeping normal coding speed completely effortless.",
        "visualType": "fast_read_lanes", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 27, "chapter": 4, "chapterTitle": "5-TIER PERMISSION GATES",
        "title": "Human-In-The-Loop Checkpoints",
        "narration": "Cross into external writes, public publishing, or destructive deletes, and execution halts immediately at an operator checkpoint.",
        "visualType": "approval_halt_real", "theme": "charcoal_vermilion", "accent": "#EF4444"
    },
    {
        "id": 28, "chapter": 4, "chapterTitle": "5-TIER PERMISSION GATES",
        "title": "Exact Input Hash Binding",
        "narration": "Crucially, approvals bind cryptographically to exact action arguments. Change one title or target branch, and prior approval expires.",
        "visualType": "input_hash_binding", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 29, "chapter": 4, "chapterTitle": "5-TIER PERMISSION GATES",
        "title": "No Direct MCP Bypass",
        "narration": "Calling bridges or external MCP servers directly through REST or stdio routes cannot evade the permission policy checkpoint.",
        "visualType": "no_bypass_shield", "theme": "amber_kraft", "accent": "#FBBF24"
    },
    {
        "id": 30, "chapter": 4, "chapterTitle": "5-TIER PERMISSION GATES",
        "title": "SHA-256 Forward-Linked Ledger",
        "narration": "Every approval decision and executed step appends to a cryptographic SHA-256 hash chain, forming a tamper-evident audit trail.",
        "visualType": "audit_hash_chain", "theme": "charcoal_slate", "accent": "#34D399"
    },
    {
        "id": 31, "chapter": 4, "chapterTitle": "5-TIER PERMISSION GATES",
        "title": "Scoped Delegation & Rate Limits",
        "narration": "Built-in governance modules enforce token-bucket rate limiters and time-bounded delegation grants across long background runs.",
        "visualType": "rate_limit_tokens", "theme": "editorial_parchment", "accent": "#D97706"
    },
    {
        "id": 32, "chapter": 4, "chapterTitle": "5-TIER PERMISSION GATES",
        "title": "HMAC Webhook Ingress",
        "narration": "External webhooks verify HMAC signatures using constant-time equality checks before triggering any local automation pipeline.",
        "visualType": "hmac_webhook", "theme": "blueprint_navy", "accent": "#60A5FA"
    },

    # =========================================================================
    # CHAPTER 5: UNIVERSAL MCP GATEWAY & TRUTH ENGINE (Shots 33 - 40)
    # =========================================================================
    {
        "id": 33, "chapter": 5, "chapterTitle": "UNIVERSAL MCP GATEWAY",
        "title": "56 Curated MCP Server Presets",
        "narration": "Beyond built-in bridges, AgentForge includes an MCP registry pre-loaded with 56 verified server presets ready to launch.",
        "visualType": "mcp_presets_real", "theme": "editorial_parchment", "accent": "#0284C7"
    },
    {
        "id": 34, "chapter": 5, "chapterTitle": "UNIVERSAL MCP GATEWAY",
        "title": "Stdio & Streamable HTTP",
        "narration": "Its MCP Manager handles full JSON-RPC 2.0 initialization, pings, and tool calls over both local stdio processes and remote HTTP streams.",
        "visualType": "mcp_jsonrpc_flow", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 35, "chapter": 5, "chapterTitle": "UNIVERSAL MCP GATEWAY",
        "title": "Zero-Bloat Progressive Catalog",
        "narration": "Instead of flooding system prompts with fifty tool schemas upfront, agents query lightweight indexes on demand to cut token waste.",
        "visualType": "progressive_catalog", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 36, "chapter": 5, "chapterTitle": "UNIVERSAL MCP GATEWAY",
        "title": "Declared vs Executable Truth",
        "narration": "Best of all, the CapabilityTruthEngine probes real binaries, PATH dependencies, and OAuth tokens before advertising any capability.",
        "visualType": "truth_engine_matrix", "theme": "editorial_parchment", "accent": "#059669"
    },
    {
        "id": 37, "chapter": 5, "chapterTitle": "UNIVERSAL MCP GATEWAY",
        "title": "Killing False Positive Tools",
        "narration": "If Docker daemon is offline or Chrome is absent, AgentForge marks that capability unexecutable instead of letting the agent crash.",
        "visualType": "binary_probe_check", "theme": "amber_kraft", "accent": "#F59E0B"
    },
    {
        "id": 38, "chapter": 5, "chapterTitle": "UNIVERSAL MCP GATEWAY",
        "title": "Automatic MCP Risk Inference",
        "narration": "When an external third-party MCP server lacks safety tags, AgentForge infers risk levels from tool names and mutating verbs.",
        "visualType": "risk_inference", "theme": "charcoal_vermilion", "accent": "#FB7185"
    },
    {
        "id": 39, "chapter": 5, "chapterTitle": "UNIVERSAL MCP GATEWAY",
        "title": "Live Unified Catalog UI",
        "narration": "All 38 bridges, custom extensions, and 56 MCP servers converge into one searchable Unified Catalog inside the Manager console.",
        "visualType": "catalog_ui_real", "theme": "charcoal_slate", "accent": "#38BDF8"
    },
    {
        "id": 40, "chapter": 5, "chapterTitle": "UNIVERSAL MCP GATEWAY",
        "title": "Exa, Context7 & Playwright",
        "narration": "From neural embeddings in Exa AI and domain crawls in Context7 to headless Chromium in Playwright, every research step stays audited.",
        "visualType": "research_trifecta", "theme": "blueprint_navy", "accent": "#60A5FA"
    },

    # =========================================================================
    # CHAPTER 6: DURABLE DAG WORKFLOW ENGINE (Shots 41 - 48)
    # =========================================================================
    {
        "id": 41, "chapter": 6, "chapterTitle": "DURABLE DAG WORKFLOWS",
        "title": "Multi-Step Dependency Graphs",
        "narration": "Single tool calls rarely ship features. AgentForge compiles ordered multi-step workflows across bridges and MCP servers as structured DAGs.",
        "visualType": "dag_graph_engine", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 42, "chapter": 6, "chapterTitle": "DURABLE DAG WORKFLOWS",
        "title": "Dynamic Step Interpolation",
        "narration": "Outputs flow seamlessly between nodes using structured step references, passing validated file hashes or URLs to downstream stages.",
        "visualType": "step_interpolation", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 43, "chapter": 6, "chapterTitle": "DURABLE DAG WORKFLOWS",
        "title": "Pause, Inspect, Resume Cleanly",
        "narration": "When a publishing gate pauses a workflow run, state persists cleanly to disk until an operator signs approval inside the dashboard.",
        "visualType": "workflows_ui_real", "theme": "charcoal_slate", "accent": "#F43F5E"
    },
    {
        "id": 44, "chapter": 6, "chapterTitle": "DURABLE DAG WORKFLOWS",
        "title": "Release & Incident Pipelines",
        "narration": "Flagship templates handle autonomous git release tagging, Sentry crash triage into GitHub issues, and live SQLite-to-Postgres syncs.",
        "visualType": "flagship_workflows", "theme": "editorial_parchment", "accent": "#0284C7"
    },
    {
        "id": 45, "chapter": 6, "chapterTitle": "DURABLE DAG WORKFLOWS",
        "title": "Non-Idempotent Replay Guards",
        "narration": "Strict replay protection guarantees sensitive actions like uploading a video or posting a tweet never double-fire on transient retries.",
        "visualType": "replay_guard", "theme": "amber_kraft", "accent": "#D97706"
    },
    {
        "id": 46, "chapter": 6, "chapterTitle": "DURABLE DAG WORKFLOWS",
        "title": "Cooperative AbortController",
        "narration": "Any long-running workflow supports instant cooperative cancellation via AbortController signals and interactive breakpoint step debugging.",
        "visualType": "abort_debugger", "theme": "charcoal_vermilion", "accent": "#EF4444"
    },
    {
        "id": 47, "chapter": 6, "chapterTitle": "DURABLE DAG WORKFLOWS",
        "title": "Reconciling Drifted Cloud State",
        "narration": "Reconciliation workflows inspect remote DNS, storage, and repositories against desired manifests to detect configuration drift early.",
        "visualType": "reconciliation_sync", "theme": "obsidian_emerald", "accent": "#34D399"
    },
    {
        "id": 48, "chapter": 6, "chapterTitle": "DURABLE DAG WORKFLOWS",
        "title": "This Video Pipeline Runs On It",
        "narration": "In fact, the multi-channel publishing workflow uploading this documentary, setting its thumbnail, and sharing links runs on AgentForge.",
        "visualType": "meta_publish_loop", "theme": "editorial_parchment", "accent": "#E11D48"
    },

    # =========================================================================
    # CHAPTER 7: GOOGLE FLOW STUDIO & WEB MANAGER 2.0 (Shots 49 - 56)
    # =========================================================================
    {
        "id": 49, "chapter": 7, "chapterTitle": "MEDIA STUDIO & MANAGER 2.0",
        "title": "Google Flow Pro Creative Suite",
        "narration": "New in version 1.1, AgentForge natively bridges Google Flow Pro credits for Veo 2 video, Imagen typography, and adaptive music tracks.",
        "visualType": "google_flow_studio", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 50, "chapter": 7, "chapterTitle": "MEDIA STUDIO & MANAGER 2.0",
        "title": "Live Pro Credit Wallet CLI",
        "narration": "One command inspects your real-time quota wallet, tracking the 50 free daily credits alongside your monthly Pro production pool.",
        "visualType": "flow_credits_cli", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 51, "chapter": 7, "chapterTitle": "MEDIA STUDIO & MANAGER 2.0",
        "title": "YouTube Resumable Upload & SHA-256",
        "narration": "The YouTube adapter executes chunked uploads with SHA-256 tamper verification, automatic thumbnail attachment, and explicit operator gating.",
        "visualType": "youtube_resumable", "theme": "charcoal_vermilion", "accent": "#EF4444"
    },
    {
        "id": 52, "chapter": 7, "chapterTitle": "MEDIA STUDIO & MANAGER 2.0",
        "title": "Web Manager 2.0 Control Plane",
        "narration": "Launching npm run manager spins up a sleek React 19 local control surface on port 9470 with instant health gauges.",
        "visualType": "manager_dashboard_real", "theme": "charcoal_slate", "accent": "#38BDF8"
    },
    {
        "id": 53, "chapter": 7, "chapterTitle": "MEDIA STUDIO & MANAGER 2.0",
        "title": "20 Step-by-Step Illustrated Guides",
        "narration": "Inside the Tutorials hub, developers and beginners alike get 20 zero-jargon visual guides covering OAuth setup, Flow, Cloudflare, and MCP.",
        "visualType": "tutorials_ui_real", "theme": "editorial_parchment", "accent": "#0284C7"
    },
    {
        "id": 54, "chapter": 7, "chapterTitle": "MEDIA STUDIO & MANAGER 2.0",
        "title": "Custom React 19 & Token Architecture",
        "narration": "Built cleanly with Tailwind CSS tokens and Zustand stores, the dashboard exposes runs, approvals, vaults, and live reconciliation without bloat.",
        "visualType": "manager_stack", "theme": "blueprint_navy", "accent": "#60A5FA"
    },
    {
        "id": 55, "chapter": 7, "chapterTitle": "MEDIA STUDIO & MANAGER 2.0",
        "title": "Autonomous Social Distribution",
        "narration": "Paired with OAuth adapters for LinkedIn and X, it feeds daily technical research blogs and visual GIFs straight from local queues.",
        "visualType": "social_distribution", "theme": "obsidian_emerald", "accent": "#34D399"
    },
    {
        "id": 56, "chapter": 7, "chapterTitle": "MEDIA STUDIO & MANAGER 2.0",
        "title": "Official Web Documentation Hub",
        "narration": "Every architecture rule and workflow guide also lives online cleanly inside our dedicated documentation portal at hamzashaikhai.com.",
        "visualType": "website_portal_real", "theme": "charcoal_slate", "accent": "#F43F5E"
    },

    # =========================================================================
    # CHAPTER 8: CUSTOM BRIDGE BUILDER & SANDBOX (Shots 57 - 64)
    # =========================================================================
    {
        "id": 57, "chapter": 8, "chapterTitle": "CUSTOM BRIDGE BUILDER",
        "title": "Generate Bridges from Prompts",
        "narration": "Need an internal company API that nobody built an MCP server for? AgentForge's BridgeBuilder synthesizes full TypeScript executors from specs.",
        "visualType": "bridge_builder_flow", "theme": "amber_kraft", "accent": "#F59E0B"
    },
    {
        "id": 58, "chapter": 8, "chapterTitle": "CUSTOM BRIDGE BUILDER",
        "title": "Static AST Security Scanner",
        "narration": "Before generated code ever runs, a static security analyzer blocks dynamic eval calls, Function constructors, and unsafe shell interpolation.",
        "visualType": "static_scanner_ast", "theme": "charcoal_vermilion", "accent": "#EF4444"
    },
    {
        "id": 59, "chapter": 8, "chapterTitle": "CUSTOM BRIDGE BUILDER",
        "title": "Path Traversal & Secret Blocks",
        "narration": "It flags directory traversal patterns and hardcoded API token prefixes automatically before compiling any staged bridge bundle.",
        "visualType": "traversal_block", "theme": "charcoal_slate", "accent": "#F43F5E"
    },
    {
        "id": 60, "chapter": 8, "chapterTitle": "CUSTOM BRIDGE BUILDER",
        "title": "Isolated Vitest Child Sandbox",
        "narration": "Validated bridges run contract tests inside isolated temporary child processes before requesting operator promotion to active status.",
        "visualType": "vitest_sandbox", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 61, "chapter": 8, "chapterTitle": "CUSTOM BRIDGE BUILDER",
        "title": "Honest Boundary Engineering",
        "narration": "Our documentation explicitly notes this is a child-process test sandbox rather than a hardware hypervisor, so operators review third-party code.",
        "visualType": "honest_boundary", "theme": "editorial_parchment", "accent": "#475569"
    },
    {
        "id": 62, "chapter": 8, "chapterTitle": "CUSTOM BRIDGE BUILDER",
        "title": "Auto-Generated Antigravity Skills",
        "narration": "AgentForge even emits skill markdown definitions and rules so Google Antigravity agents instantly know how to operate your new bridge.",
        "visualType": "skill_generator", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 63, "chapter": 8, "chapterTitle": "CUSTOM BRIDGE BUILDER",
        "title": "Native Plugin Discovery",
        "narration": "Dropping plugin.json and mcp_config.json into Antigravity unlocks the entire registry across desktop and background automation sessions.",
        "visualType": "antigravity_plugin", "theme": "obsidian_emerald", "accent": "#34D399"
    },
    {
        "id": 64, "chapter": 8, "chapterTitle": "CUSTOM BRIDGE BUILDER",
        "title": "Zero-Config Google OAuth Option",
        "narration": "Bundled publisher client resolution lets developers authorize native loopback OAuth flows cleanly without hunting through cloud console menus.",
        "visualType": "oauth_config_clean", "theme": "editorial_parchment", "accent": "#0284C7"
    },

    # =========================================================================
    # CHAPTER 9: SETUP, CLI & 508 VERIFIED TESTS (Shots 65 - 72)
    # =========================================================================
    {
        "id": 65, "chapter": 9, "chapterTitle": "60-SECOND SETUP & VERIFICATION",
        "title": "Clone & Install Dependencies",
        "narration": "Ready to run AgentForge yourself? Clone the repository from GitHub on Node 20 or newer and install dependencies cleanly.",
        "visualType": "cli_clone_install", "theme": "charcoal_slate", "accent": "#38BDF8"
    },
    {
        "id": 66, "chapter": 9, "chapterTitle": "60-SECOND SETUP & VERIFICATION",
        "title": "Strict TypeScript Compile",
        "narration": "Run npm run build to compile strict TypeScript types, adapters, workflow orchestration, and MCP transports into clean ES modules.",
        "visualType": "cli_build_tsc", "theme": "blueprint_navy", "accent": "#60A5FA"
    },
    {
        "id": 67, "chapter": 9, "chapterTitle": "60-SECOND SETUP & VERIFICATION",
        "title": "508 Passing Automated Tests",
        "narration": "Verify every invariant by running npm test: all 40 test suites and 508 unit and integration tests pass green.",
        "visualType": "vitest_508_pass", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 68, "chapter": 9, "chapterTitle": "60-SECOND SETUP & VERIFICATION",
        "title": "Launch the Web Manager UI",
        "narration": "Type npm run manager to boot your local dashboard at localhost 9470 and browse bridges, workflows, and credentials visually.",
        "visualType": "cli_manager_boot", "theme": "charcoal_slate", "accent": "#F43F5E"
    },
    {
        "id": 69, "chapter": 9, "chapterTitle": "60-SECOND SETUP & VERIFICATION",
        "title": "Authenticate OAuth Bridges",
        "narration": "Connect your YouTube, Google Flow, LinkedIn, or X accounts securely via interactive OAuth PKCE into encrypted local storage.",
        "visualType": "cli_auth_connect", "theme": "amber_kraft", "accent": "#F59E0B"
    },
    {
        "id": 70, "chapter": 9, "chapterTitle": "60-SECOND SETUP & VERIFICATION",
        "title": "Connect External MCP Servers",
        "narration": "Attach any preset from Postgres to Playwright in seconds, inspecting live tool schemas before permitting execution inside workflows.",
        "visualType": "cli_mcp_attach", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 71, "chapter": 9, "chapterTitle": "60-SECOND SETUP & VERIFICATION",
        "title": "Test Workflows Dry-Run First",
        "narration": "Run local steps dry first, watch pause checkpoints appear in the dashboard queue, and inspect hashed inputs before approving.",
        "visualType": "cli_dry_run", "theme": "editorial_parchment", "accent": "#059669"
    },
    {
        "id": 72, "chapter": 9, "chapterTitle": "60-SECOND SETUP & VERIFICATION",
        "title": "Schedule Background Automation",
        "narration": "Finally, hook workflows to verified webhooks or local task schedulers for reliable, zero-leak daily autonomous operations.",
        "visualType": "background_cron", "theme": "obsidian_emerald", "accent": "#34D399"
    },

    # =========================================================================
    # CHAPTER 10: COMPARISON & OPEN SOURCE FUTURE (Shots 73 - 80)
    # =========================================================================
    {
        "id": 73, "chapter": 10, "chapterTitle": "COMPARISON & OPEN SOURCE FUTURE",
        "title": "AgentForge vs Agent Frameworks",
        "narration": "How does AgentForge compare against LangChain callbacks, AutoGen prompts, or raw unguarded Model Context Protocol scripts?",
        "visualType": "comparison_matrix_1", "theme": "editorial_parchment", "accent": "#0F172A"
    },
    {
        "id": 74, "chapter": 10, "chapterTitle": "COMPARISON & OPEN SOURCE FUTURE",
        "title": "Security & Governance Benchmark",
        "narration": "Prompt warnings can always be overridden by indirect injections. Only deterministic code boundaries enforce real operational guarantees.",
        "visualType": "comparison_matrix_2", "theme": "editorial_parchment", "accent": "#059669"
    },
    {
        "id": 75, "chapter": 10, "chapterTitle": "COMPARISON & OPEN SOURCE FUTURE",
        "title": "Built With Antigravity & REA",
        "narration": "Combined with Remotion-For-Antigravity and KeplerBridge, it powers an entire local-first engineering stack without cloud lock-in.",
        "visualType": "trilogy_stack", "theme": "blueprint_navy", "accent": "#38BDF8"
    },
    {
        "id": 76, "chapter": 10, "chapterTitle": "COMPARISON & OPEN SOURCE FUTURE",
        "title": "Zero SaaS Subscriptions Required",
        "narration": "No monthly proxy fees, no cloud orchestration telemetry, and no trusting vendor servers with your private SSH keys.",
        "visualType": "zero_saas_tax", "theme": "obsidian_emerald", "accent": "#10B981"
    },
    {
        "id": 77, "chapter": 10, "chapterTitle": "COMPARISON & OPEN SOURCE FUTURE",
        "title": "Want a Deep-Dive Tutorial?",
        "narration": "Comment which bridge or automated workflow you want built next, and we will publish a full guide and repository template.",
        "visualType": "comment_cta", "theme": "amber_kraft", "accent": "#F59E0B"
    },
    {
        "id": 78, "chapter": 10, "chapterTitle": "COMPARISON & OPEN SOURCE FUTURE",
        "title": "Star & Fork AgentForge on GitHub",
        "narration": "Visit github.com slash HamzaShaikhAI slash AgentForge, star the MIT repository, inspect all 508 tests, and fork it today.",
        "visualType": "github_star_cta", "theme": "blueprint_navy", "accent": "#60A5FA"
    },
    {
        "id": 79, "chapter": 10, "chapterTitle": "COMPARISON & OPEN SOURCE FUTURE",
        "title": "Read the Security Papers",
        "narration": "Explore interactive 3D architecture blueprints, security whitepapers, and daily engineering notes at hamzashaikhai.com.",
        "visualType": "website_cta", "theme": "charcoal_slate", "accent": "#F43F5E"
    },
    {
        "id": 80, "chapter": 10, "chapterTitle": "COMPARISON & OPEN SOURCE FUTURE",
        "title": "Subscribe for Systems Engineering",
        "narration": "Subscribe for zero-hype deep dives across AI agent infrastructure, low-level GPU engines, and code-driven motion systems.",
        "visualType": "subscribe_final_cta", "theme": "obsidian_emerald", "accent": "#10B981"
    }
]

def main():
    print(f"Total shots queued: {len(SHOTS)}")
    out_audio_dir = r"C:\Users\win10\Documents\antigravity-remotion-skills\public\audio\agentforge_doc\shots"
    os.makedirs(out_audio_dir, exist_ok=True)

    tts_exe = r"C:\Users\win10\AppData\Local\Programs\Python\Python314\Scripts\edge-tts.EXE"
    ffprobe_exe = r"C:\Users\win10\Documents\antigravity-remotion-skills\node_modules\@remotion\compositor-win32-x64-msvc\ffprobe.exe"

    # Quick cliché check against Vox guardrails
    banned = ["game changer", "delve into", "dive deep", "in today's fast-paced world", "at the end of the day", "actually", "basically", "literally", "needless to say"]
    for s in SHOTS:
        low = s["narration"].lower()
        for b in banned:
            if b in low:
                raise ValueError(f"Shot {s['id']} contains banned cliché '{b}': {s['narration']}")

    timeline = []
    current_frame = 0
    fps = 30

    for shot in SHOTS:
        sid = shot["id"]
        fname = f"shot_{sid:03d}.mp3"
        fpath = os.path.join(out_audio_dir, fname)

        # Synthesize single clean neural narrator voice (+7% crisp conversational cadence)
        print(f"[{sid:03d}/{len(SHOTS)}] Synthesizing audio: {shot['narration'][:45]}...")
        res = subprocess.run([
            tts_exe,
            "--voice", "en-US-AndrewNeural",
            "--rate=+7%",
            "--text", shot["narration"],
            "--write-media", fpath
        ], capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"TTS failed on shot {sid}: {res.stderr}")

        probe = subprocess.run([
            ffprobe_exe,
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            fpath
        ], capture_output=True, text=True)
        dur_sec = float(probe.stdout.strip())
        audio_frames = int(round(dur_sec * fps))
        shot_frames = audio_frames + 6  # +0.20s visual/reverb breathing buffer

        timeline.append({
            "id": sid,
            "chapter": shot["chapter"],
            "chapterTitle": shot["chapterTitle"],
            "title": shot["title"],
            "narration": shot["narration"],
            "visualType": shot["visualType"],
            "theme": shot["theme"],
            "accent": shot["accent"],
            "audioFile": f"audio/agentforge_doc/shots/{fname}",
            "durationSec": round(dur_sec, 3),
            "audioFrames": audio_frames,
            "durationFrames": shot_frames,
            "startFrame": current_frame,
            "endFrame": current_frame + shot_frames,
        })
        current_frame += shot_frames

    total_sec = current_frame / fps
    mins = int(total_sec // 60)
    secs = int(total_sec % 60)
    print(f"\n==================================================")
    print(f"AGENTFORGE TIMELINE SYNTHESIS COMPLETE!")
    print(f"Total Shots:    {len(timeline)}")
    print(f"Total Frames:   {current_frame} @ {fps} FPS")
    print(f"Total Duration: {total_sec:.2f}s ({mins}m {secs}s)")
    print(f"==================================================\n")

    for dst in [
        r"C:\Users\win10\Documents\antigravity-remotion-skills\public\agentforge_timeline.json",
        r"C:\Users\win10\Documents\antigravity-remotion-skills\src\compositions\agentforge_timeline.json"
    ]:
        with open(dst, "w", encoding="utf-8") as f:
            json.dump(timeline, f, indent=2)
        print(f"Wrote timeline -> {dst}")

if __name__ == "__main__":
    main()

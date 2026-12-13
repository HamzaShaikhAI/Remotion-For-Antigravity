#!/usr/bin/env python3
import os
import json
import subprocess

# 110 Sequential Shots across 10 Chapters for a full 10-Minute+ Documentary
SHOTS = [
    # =========================================================================
    # CHAPTER 1: THE ABANDONED SILICON CRISIS (Shots 1 - 11)
    # =========================================================================
    {
        "id": 1,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "Millions of GPUs Abandoned",
        "narration": "In late 2021, a quiet software execution order swept across millions of gaming PCs worldwide.",
        "visualType": "hardware_crisis",
        "theme": "charcoal_terracotta",
        "accent": "#EF4444"
    },
    {
        "id": 2,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "The Historic Kepler Architecture",
        "narration": "NVIDIA officially ceased Game Ready driver support for the legendary Kepler GPU architecture.",
        "visualType": "hardware_macro",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },
    {
        "id": 3,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "The GK107 and GK104 Silicon",
        "narration": "From budget GT 740s to flagship GTX 780 Tis, perfectly functional hardware was suddenly abandoned.",
        "visualType": "silicon_die",
        "theme": "warm_parchment",
        "accent": "#D97706"
    },
    {
        "id": 4,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "The Driver Cutoff Lock",
        "narration": "Frozen at driver branch 472.12, these GPUs were capped permanently at DirectX Feature Level 11_0.",
        "visualType": "driver_lock",
        "theme": "charcoal_slate",
        "accent": "#F87171"
    },
    {
        "id": 5,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "The Modern Gaming Wall",
        "narration": "Meanwhile, the game development world rapidly transitioned exclusively to modern DirectX 12.",
        "visualType": "dx12_wall",
        "theme": "dark_kraft",
        "accent": "#FBBF24"
    },
    {
        "id": 6,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "Immediate Startup Crashes",
        "narration": "When Kepler owners clicked Play on modern titles, their games crashed before rendering a single frame.",
        "visualType": "crash_dialog",
        "theme": "blood_paper",
        "accent": "#DC2626"
    },
    {
        "id": 7,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "The Fatal HRESULT Error",
        "narration": "The fatal error: DXGI ERROR DEVICE REMOVED, or an immediate unsupported feature level exception.",
        "visualType": "hex_error",
        "theme": "blueprint_blue",
        "accent": "#60A5FA"
    },
    {
        "id": 8,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "The Global E-Waste Dilemma",
        "narration": "Millions of students and budget gamers in developing nations were told their cards were electronic waste.",
        "visualType": "ewaste_stats",
        "theme": "terracotta_craft",
        "accent": "#EA580C"
    },
    {
        "id": 9,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "The Raw Compute Paradox",
        "narration": "Yet structurally, these graphics cards possess hundreds of Gigaflops of raw mathematical computing power.",
        "visualType": "compute_power",
        "theme": "sage_green",
        "accent": "#4ADE80"
    },
    {
        "id": 10,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "The Software Artifice",
        "narration": "The barrier separating them from modern gaming wasn't molten silicon; it was an API translation barrier.",
        "visualType": "api_barrier",
        "theme": "warm_parchment",
        "accent": "#CA8A04"
    },
    {
        "id": 11,
        "chapter": 1,
        "chapterTitle": "THE SILICON OBSOLESCENCE CRISIS",
        "title": "The Engineering Question",
        "narration": "What if we could intercept and translate every DirectX 12 instruction in real time without driver hacks?",
        "visualType": "question_mark",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },

    # =========================================================================
    # CHAPTER 2: THE DIRECTX 12 BARRIER EXPLAINED (Shots 12 - 21)
    # =========================================================================
    {
        "id": 12,
        "chapter": 2,
        "chapterTitle": "UNDERSTANDING THE DIRECTX 12 BARRIER",
        "title": "The Fundamental Architectural Shift",
        "narration": "To understand the fix, we must understand why DirectX 12 broke backwards compatibility so severely.",
        "visualType": "d3d_history",
        "theme": "charcoal_slate",
        "accent": "#94A3B8"
    },
    {
        "id": 13,
        "chapter": 2,
        "chapterTitle": "UNDERSTANDING THE DIRECTX 12 BARRIER",
        "title": "DirectX 11 Immediate Context",
        "narration": "In Direct3D 11, the graphics driver maintained state machines and serialized drawing on an Immediate Context.",
        "visualType": "d3d11_context",
        "theme": "blueprint_blue",
        "accent": "#60A5FA"
    },
    {
        "id": 14,
        "chapter": 2,
        "chapterTitle": "UNDERSTANDING THE DIRECTX 12 BARRIER",
        "title": "DirectX 12 Low-Level Control",
        "narration": "Direct3D 12 stripped that driver abstraction away, handing raw command lists and memory management to games.",
        "visualType": "d3d12_lowlevel",
        "theme": "terracotta_craft",
        "accent": "#F97316"
    },
    {
        "id": 15,
        "chapter": 2,
        "chapterTitle": "UNDERSTANDING THE DIRECTX 12 BARRIER",
        "title": "The DXIL Bitcode Mandate",
        "narration": "Even worse, DirectX 12 introduced DXIL, an LLVM-based shader bitcode replacing legacy DXBC bytecode.",
        "visualType": "dxil_bitcode",
        "theme": "warm_parchment",
        "accent": "#D97706"
    },
    {
        "id": 16,
        "chapter": 2,
        "chapterTitle": "UNDERSTANDING THE DIRECTX 12 BARRIER",
        "title": "The Kepler Silicon Blindspot",
        "narration": "Kepler microcode physically cannot execute Shader Model 6.0 DXIL bitcode instructions natively.",
        "visualType": "silicon_reject",
        "theme": "blood_paper",
        "accent": "#EF4444"
    },
    {
        "id": 17,
        "chapter": 2,
        "chapterTitle": "UNDERSTANDING THE DIRECTX 12 BARRIER",
        "title": "The Root Signature Nightmare",
        "narration": "Furthermore, DirectX 12 utilizes Root Signatures and descriptor tables with arbitrary binding ranges.",
        "visualType": "root_signature",
        "theme": "charcoal_slate",
        "accent": "#A855F7"
    },
    {
        "id": 18,
        "chapter": 2,
        "chapterTitle": "UNDERSTANDING THE DIRECTX 12 BARRIER",
        "title": "Fixed Slot Constraints",
        "narration": "DirectX 11 hardware, by contrast, relies on fixed binding slots for constant buffers and textures.",
        "visualType": "fixed_slots",
        "theme": "sage_green",
        "accent": "#22C55E"
    },
    {
        "id": 19,
        "chapter": 2,
        "chapterTitle": "UNDERSTANDING THE DIRECTX 12 BARRIER",
        "title": "Swapchain Presentation Mismatch",
        "narration": "Modern presentation engines enforce Flip Discard swap effects with non-blocking presentation flags.",
        "visualType": "swapchain_diagram",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },
    {
        "id": 20,
        "chapter": 2,
        "chapterTitle": "UNDERSTANDING THE DIRECTX 12 BARRIER",
        "title": "The Driver Tearing Conflict",
        "narration": "Feed those modern flip flags into legacy Kepler drivers, and the graphics engine crashes violently.",
        "visualType": "crash_flame",
        "theme": "blood_paper",
        "accent": "#DC2626"
    },
    {
        "id": 21,
        "chapter": 2,
        "chapterTitle": "UNDERSTANDING THE DIRECTX 12 BARRIER",
        "title": "The Grand Challenge",
        "narration": "To bridge this chasm, a translation system must solve shader compilation, resource binding, and presentation.",
        "visualType": "three_pillars",
        "theme": "dark_kraft",
        "accent": "#F59E0B"
    },

    # =========================================================================
    # CHAPTER 3: MEET KEPLERBRIDGE — THE ARCHITECTURE (Shots 22 - 32)
    # =========================================================================
    {
        "id": 22,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "Introducing KeplerBridge",
        "narration": "Enter KeplerBridge, an open-source Direct3D 12 to Direct3D 11 translation proxy for NVIDIA Kepler silicon.",
        "visualType": "github_hero",
        "theme": "warm_parchment",
        "accent": "#0284C7"
    },
    {
        "id": 23,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "Hosted by Hamza Shaikh AI",
        "narration": "Published openly on GitHub under HamzaShaikhAI slash KeplerBridge, it transforms dead cards into gaming beasts.",
        "visualType": "github_repo_card",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },
    {
        "id": 24,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "Zero System Modification",
        "narration": "Crucially, KeplerBridge requires zero driver patching and never touches your Windows System32 directory.",
        "visualType": "safety_shield",
        "theme": "sage_green",
        "accent": "#10B981"
    },
    {
        "id": 25,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "The Drop-in 64-Bit Proxy",
        "narration": "It functions as a standalone 64-bit d3d12.dll proxy placed directly alongside the target game executable.",
        "visualType": "proxy_dll_card",
        "theme": "charcoal_slate",
        "accent": "#FBBF24"
    },
    {
        "id": 26,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "The Win32 Loader Hierarchy",
        "narration": "Because Windows searches the application folder first, the game links directly to KeplerBridge on boot.",
        "visualType": "loader_hierarchy",
        "theme": "warm_parchment",
        "accent": "#D97706"
    },
    {
        "id": 27,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "Intercepting D3D12CreateDevice",
        "narration": "The moment the game invokes D3D12CreateDevice, KeplerBridge intercepts the call seamlessly.",
        "visualType": "intercept_code",
        "theme": "blueprint_blue",
        "accent": "#60A5FA"
    },
    {
        "id": 28,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "The Honest Feature Contract",
        "narration": "It enforces Model A Honest Hardware Reporting, reporting authentic 11_0 silicon capabilities.",
        "visualType": "model_a_contract",
        "theme": "terracotta_craft",
        "accent": "#EA580C"
    },
    {
        "id": 29,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "Preventing Driver Panics",
        "narration": "By being completely honest with the hardware driver, it avoids triggering driver memory panics.",
        "visualType": "driver_stability",
        "theme": "sage_green",
        "accent": "#22C55E"
    },
    {
        "id": 30,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "High-Fidelity COM Wrappers",
        "narration": "Behind the scenes, it exposes fully compliant COM interfaces for Command Queues, Lists, and Descriptors.",
        "visualType": "com_wrappers",
        "theme": "charcoal_slate",
        "accent": "#818CF8"
    },
    {
        "id": 31,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "Translating to Direct3D 11",
        "narration": "Every command is translated and serialized onto a native Direct3D 11 Immediate Context.",
        "visualType": "pipeline_bridge",
        "theme": "warm_parchment",
        "accent": "#B45309"
    },
    {
        "id": 32,
        "chapter": 3,
        "chapterTitle": "MEET KEPLERBRIDGE: THE ARCHITECTURAL MIRACLE",
        "title": "A Transparent Bridge",
        "narration": "To the game, it looks like modern DirectX 12; to the GT 740, it looks like native DirectX 11.",
        "visualType": "dual_perspective",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },

    # =========================================================================
    # CHAPTER 4: THE SHADER TRANSLATION ENGINE (Shots 33 - 44)
    # =========================================================================
    {
        "id": 33,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "The Heart of the Engine",
        "narration": "The most complex engineering triumph inside KeplerBridge resides in its shader translation pipeline.",
        "visualType": "shader_core",
        "theme": "charcoal_slate",
        "accent": "#F43F5E"
    },
    {
        "id": 34,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "Intercepting Pipeline States",
        "narration": "When a game creates a Graphics Pipeline State, it submits compiled Shader Model 6.0 DXIL bitcode.",
        "visualType": "pso_creation",
        "theme": "blueprint_blue",
        "accent": "#60A5FA"
    },
    {
        "id": 35,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "The LLVM Bitcode Decoder",
        "narration": "KeplerBridge ingests the LLVM container, decoding the LLVM bitcode records into an internal representation.",
        "visualType": "llvm_decoder",
        "theme": "warm_parchment",
        "accent": "#D97706"
    },
    {
        "id": 36,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "Int64 Lowering Pass",
        "narration": "Modern shaders frequently execute 64-bit integer arithmetic which Kepler silicon cannot natively handle.",
        "visualType": "int64_lowering",
        "theme": "terracotta_craft",
        "accent": "#EA580C"
    },
    {
        "id": 37,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "Emulating Double Arithmetic",
        "narration": "KeplerBridge automatically lowers int64 instructions into pairs of 32-bit integer registers with carry flags.",
        "visualType": "register_split",
        "theme": "sage_green",
        "accent": "#10B981"
    },
    {
        "id": 38,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "The Mem2Reg Optimization",
        "narration": "It then executes a mem2reg pass, promoting local memory stack allocations into hardware registers.",
        "visualType": "mem2reg_diagram",
        "theme": "charcoal_slate",
        "accent": "#A855F7"
    },
    {
        "id": 39,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "Emitting Shader Model 5.0 DXBC",
        "narration": "Finally, the compiler serializes the lowered instructions into pristine Shader Model 5.0 DXBC bytecode.",
        "visualType": "dxbc_emitter",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },
    {
        "id": 40,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "Instant Kepler Execution",
        "narration": "This DXBC bytecode is fed directly to the D3D11 runtime, executing on Kepler cores at native silicon speed.",
        "visualType": "silicon_speed",
        "theme": "warm_parchment",
        "accent": "#CA8A04"
    },
    {
        "id": 41,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "The Compilation Latency Threat",
        "narration": "However, compiling complex shaders on the fly causes agonizing in-game frame rate stutter.",
        "visualType": "stutter_graph",
        "theme": "blood_paper",
        "accent": "#EF4444"
    },
    {
        "id": 42,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "The Kepler Disk Cache",
        "narration": "To eradicate stutter, KeplerBridge deploys a persistent binary shader disk cache in kepler cache shaders.",
        "visualType": "disk_cache_folder",
        "theme": "dark_kraft",
        "accent": "#F59E0B"
    },
    {
        "id": 43,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "Deterministic Hashing",
        "narration": "Every shader is fingerprinted with an 128-bit hash. On subsequent game runs, cache hits load in microseconds.",
        "visualType": "cache_hit_perf",
        "theme": "sage_green",
        "accent": "#22C55E"
    },
    {
        "id": 44,
        "chapter": 4,
        "chapterTitle": "THE SHADER TRANSLATION PIPELINE",
        "title": "Silky Smooth Gameplay",
        "narration": "The result is seamless exploration without shader compilation hitching or sudden frame drops.",
        "visualType": "smooth_frametime",
        "theme": "blueprint_blue",
        "accent": "#60A5FA"
    },

    # =========================================================================
    # CHAPTER 5: DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN (Shots 45 - 54)
    # =========================================================================
    {
        "id": 45,
        "chapter": 5,
        "chapterTitle": "DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN",
        "title": "The Binding Architecture Gap",
        "narration": "Beyond shaders, KeplerBridge must solve the vast gulf between DirectX 12 and DirectX 11 resource binding.",
        "visualType": "binding_gap",
        "theme": "charcoal_slate",
        "accent": "#94A3B8"
    },
    {
        "id": 46,
        "chapter": 5,
        "chapterTitle": "DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN",
        "title": "Root Signature Virtualization",
        "narration": "DirectX 12 root signatures combine root constants, root descriptors, and contiguous descriptor tables.",
        "visualType": "root_tables",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },
    {
        "id": 47,
        "chapter": 5,
        "chapterTitle": "DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN",
        "title": "Dynamic Slot Mapping",
        "narration": "KeplerBridge virtualizes these structures, mapping each range into explicit Direct3D 11 slot bindings.",
        "visualType": "slot_mapping",
        "theme": "warm_parchment",
        "accent": "#D97706"
    },
    {
        "id": 48,
        "chapter": 5,
        "chapterTitle": "DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN",
        "title": "Compute UAV Handling",
        "narration": "Unordered Access Views in RE Engine games like Devil May Cry 5 are dynamically routed to UAV slots 0 through 7.",
        "visualType": "uav_routing",
        "theme": "terracotta_craft",
        "accent": "#EA580C"
    },
    {
        "id": 49,
        "chapter": 5,
        "chapterTitle": "DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN",
        "title": "The VRAM Starvation Hazard",
        "narration": "Next comes the memory crisis: modern games assume eight to sixteen gigabytes of dedicated VRAM.",
        "visualType": "vram_meter",
        "theme": "blood_paper",
        "accent": "#DC2626"
    },
    {
        "id": 50,
        "chapter": 5,
        "chapterTitle": "DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN",
        "title": "The Kepler Hardware Reality",
        "narration": "Our GT 740 testbed possesses just four gigabytes of DDR3 VRAM, with only 21.3 gigabytes per second bandwidth.",
        "visualType": "gt740_vram_spec",
        "theme": "dark_kraft",
        "accent": "#FBBF24"
    },
    {
        "id": 51,
        "chapter": 5,
        "chapterTitle": "DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN",
        "title": "Enter the Memory Guardian",
        "narration": "To prevent PCIe bus thrashing, KeplerBridge integrates an autonomous subsystem named the Memory Guardian.",
        "visualType": "memory_guardian",
        "theme": "sage_green",
        "accent": "#10B981"
    },
    {
        "id": 52,
        "chapter": 5,
        "chapterTitle": "DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN",
        "title": "Dynamic Texture Clamping",
        "narration": "When enabled, it dynamically clamps monolithic 4K textures down to 1024 by 1024 resolution on upload.",
        "visualType": "texture_downscale",
        "theme": "warm_parchment",
        "accent": "#B45309"
    },
    {
        "id": 53,
        "chapter": 5,
        "chapterTitle": "DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN",
        "title": "Preventing Out-of-Memory Crashes",
        "narration": "This slashes VRAM footprint by up to 75 percent, allowing massive open-world titles to run without crashing.",
        "visualType": "vram_savings",
        "theme": "blueprint_blue",
        "accent": "#60A5FA"
    },
    {
        "id": 54,
        "chapter": 5,
        "chapterTitle": "DESCRIPTOR VIRTUALIZATION & MEMORY GUARDIAN",
        "title": "Zero Stutter Streaming",
        "narration": "Background texture streaming remains snappy, preserving responsive controls and consistent frame pacing.",
        "visualType": "frame_pacing_good",
        "theme": "sage_green",
        "accent": "#22C55E"
    },

    # =========================================================================
    # CHAPTER 6: PRESENTATION & DXGI SWAPCHAIN PACING (Shots 55 - 64)
    # =========================================================================
    {
        "id": 55,
        "chapter": 6,
        "chapterTitle": "DXGI PRESENTATION & THE FRAME PACER",
        "title": "The Final Mile to Display",
        "narration": "Once a frame is rendered, it must travel safely to the Windows Desktop Window Manager and display panel.",
        "visualType": "dwm_display",
        "theme": "charcoal_slate",
        "accent": "#818CF8"
    },
    {
        "id": 56,
        "chapter": 6,
        "chapterTitle": "DXGI PRESENTATION & THE FRAME PACER",
        "title": "The Swapchain Dilemma",
        "narration": "Modern DirectX 12 games require DXGI SWAP EFFECT FLIP DISCARD or FLIP SEQUENTIAL presentation modes.",
        "visualType": "flip_modes",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },
    {
        "id": 57,
        "chapter": 6,
        "chapterTitle": "DXGI PRESENTATION & THE FRAME PACER",
        "title": "Kepler Driver Rejection",
        "narration": "Older NVIDIA drivers running on legacy Windows WDDM models often reject flip discard with error codes.",
        "visualType": "error_code_card",
        "theme": "blood_paper",
        "accent": "#EF4444"
    },
    {
        "id": 58,
        "chapter": 6,
        "chapterTitle": "DXGI PRESENTATION & THE FRAME PACER",
        "title": "Automatic Swap Sanitization",
        "narration": "KeplerBridge automatically inspects swapchain creation, gracefully sanitizing flip discard into standard discard.",
        "visualType": "swap_sanitizer",
        "theme": "warm_parchment",
        "accent": "#D97706"
    },
    {
        "id": 59,
        "chapter": 6,
        "chapterTitle": "DXGI PRESENTATION & THE FRAME PACER",
        "title": "Purging Tearing Flags",
        "narration": "It actively strips hazardous flags like DXGI PRESENT ALLOW TEARING that trigger immediate driver aborts.",
        "visualType": "strip_flags",
        "theme": "terracotta_craft",
        "accent": "#EA580C"
    },
    {
        "id": 60,
        "chapter": 6,
        "chapterTitle": "DXGI PRESENTATION & THE FRAME PACER",
        "title": "The Desktop Occlusion Protocol",
        "narration": "When players minimize games or press Alt-Tab, KeplerBridge detects DXGI STATUS OCCLUDED events.",
        "visualType": "alttab_occlusion",
        "theme": "dark_kraft",
        "accent": "#F59E0B"
    },
    {
        "id": 61,
        "chapter": 6,
        "chapterTitle": "DXGI PRESENTATION & THE FRAME PACER",
        "title": "Graceful Restoration",
        "narration": "It throttles presentation during background minimization and transitions cleanly back to S OK when restored.",
        "visualType": "restore_success",
        "theme": "sage_green",
        "accent": "#10B981"
    },
    {
        "id": 62,
        "chapter": 6,
        "chapterTitle": "DXGI PRESENTATION & THE FRAME PACER",
        "title": "Rock-Solid Stress Testing",
        "narration": "During phase validation, our testbed completed dozens of consecutive window minimize cycles with zero crashes.",
        "visualType": "stress_chart",
        "theme": "blueprint_blue",
        "accent": "#60A5FA"
    },
    {
        "id": 63,
        "chapter": 6,
        "chapterTitle": "DXGI PRESENTATION & THE FRAME PACER",
        "title": "Rhythm-Accurate Pacing",
        "narration": "In rhythm titles like Hi-Fi RUSH, this pristine swapchain pacing ensures audio and input stay locked in sync.",
        "visualType": "rhythm_sync",
        "theme": "warm_parchment",
        "accent": "#CA8A04"
    },
    {
        "id": 64,
        "chapter": 6,
        "chapterTitle": "DXGI PRESENTATION & THE FRAME PACER",
        "title": "Clean Display Output",
        "narration": "Every single frame hits your monitor tear-free, properly synchronized, and rock solid.",
        "visualType": "clean_monitor",
        "theme": "sage_green",
        "accent": "#22C55E"
    },

    # =========================================================================
    # CHAPTER 7: THE COMPLETE GAMER SETUP GUIDE ("HOW TO USE") (Shots 65 - 76)
    # =========================================================================
    {
        "id": 65,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "How Gamers Run KeplerBridge",
        "narration": "Now let us walk through the exact, step-by-step installation guide so you can run KeplerBridge today.",
        "visualType": "setup_intro",
        "theme": "warm_parchment",
        "accent": "#0284C7"
    },
    {
        "id": 66,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "Step 1: Download Release Package",
        "narration": "First, navigate to the official GitHub releases page and download the latest zip archive.",
        "visualType": "download_zip",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },
    {
        "id": 67,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "Release Package Contents",
        "narration": "Inside KeplerBridge-0.5.0-rc1, you will find d3d12.dll, kepler_bridge.ini, and documentation guides.",
        "visualType": "zip_contents",
        "theme": "charcoal_slate",
        "accent": "#FBBF24"
    },
    {
        "id": 68,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "Step 2: Locate Game Directory",
        "narration": "Next, open the installation directory containing the main 64-bit game executable.",
        "visualType": "game_folder_view",
        "theme": "warm_parchment",
        "accent": "#D97706"
    },
    {
        "id": 69,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "Unreal Engine Specific Location",
        "narration": "For Unreal Engine games, place the files in GameName slash Binaries slash Win64, next to the shipping executable.",
        "visualType": "ue4_path_card",
        "theme": "blueprint_blue",
        "accent": "#60A5FA"
    },
    {
        "id": 70,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "Step 3: Backup Existing DLLs",
        "narration": "If a local d3d12.dll already exists in the game folder, rename it to d3d12.dll.bak for safety.",
        "visualType": "backup_file",
        "theme": "dark_kraft",
        "accent": "#F59E0B"
    },
    {
        "id": 71,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "Step 4: Copy Proxy and INI",
        "narration": "Copy both d3d12.dll and kepler_bridge.ini directly into the executable folder.",
        "visualType": "copy_paste_paper",
        "theme": "sage_green",
        "accent": "#10B981"
    },
    {
        "id": 72,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "Step 5: Launch Your Game",
        "narration": "Launch your game normally through Steam, Epic, or by double-clicking the game executable.",
        "visualType": "launch_button",
        "theme": "warm_parchment",
        "accent": "#22C55E"
    },
    {
        "id": 73,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "Step 6: Verify Proxy Initialization",
        "narration": "KeplerBridge will automatically create kepler_bridge.log in the game folder confirming active translation.",
        "visualType": "log_terminal",
        "theme": "charcoal_slate",
        "accent": "#38BDF8"
    },
    {
        "id": 74,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "The Success Log Output",
        "narration": "You will see Host GPU NVIDIA GeForce GT 740, Native Feature Level 11_0, and Translation Engine ENABLED.",
        "visualType": "log_success_card",
        "theme": "blueprint_blue",
        "accent": "#4ADE80"
    },
    {
        "id": 75,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "The Offline Gaming Guarantee",
        "narration": "KeplerBridge is 100 percent offline and self-contained; it never phones home or requires network connectivity.",
        "visualType": "offline_shield",
        "theme": "sage_green",
        "accent": "#10B981"
    },
    {
        "id": 76,
        "chapter": 7,
        "chapterTitle": "THE COMPLETE SETUP & INSTALLATION GUIDE",
        "title": "Clean Rollback in 5 Seconds",
        "narration": "To uninstall, simply delete d3d12.dll and kepler_bridge.ini. Your game returns to normal instantly.",
        "visualType": "uninstall_rollback",
        "theme": "terracotta_craft",
        "accent": "#EA580C"
    },

    # =========================================================================
    # CHAPTER 8: CONFIGURATION TUNING (kepler_bridge.ini) (Shots 77 - 87)
    # =========================================================================
    {
        "id": 77,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Mastering kepler_bridge.ini",
        "narration": "KeplerBridge features a powerful configuration profile parser via kepler_bridge.ini.",
        "visualType": "ini_editor_card",
        "theme": "charcoal_slate",
        "accent": "#FBBF24"
    },
    {
        "id": 78,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Auto Profile Detection",
        "narration": "With EnableProfileAutoDetect set to 1, KeplerBridge automatically identifies the running title.",
        "visualType": "auto_detect_switch",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },
    {
        "id": 79,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Conservative vs Performance Profiles",
        "narration": "You can select between Conservative mode for stability, or Performance mode for maximum frame rates.",
        "visualType": "profile_dial",
        "theme": "warm_parchment",
        "accent": "#D97706"
    },
    {
        "id": 80,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Enabling Texture Clamping",
        "narration": "For VRAM-heavy titles, toggling EnableTextureClamping to 1 prevents out-of-memory crashes entirely.",
        "visualType": "clamping_toggle",
        "theme": "terracotta_craft",
        "accent": "#EA580C"
    },
    {
        "id": 81,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Max Texture Resolution",
        "narration": "Setting MaxTextureResolution to 1024 or 512 preserves DDR3 memory bandwidth on budget cards.",
        "visualType": "resolution_slider",
        "theme": "sage_green",
        "accent": "#10B981"
    },
    {
        "id": 82,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Integrated FSR 1.0 Upscaling",
        "narration": "KeplerBridge includes an integrated FidelityFX Super Resolution spatial upscaler for free extra performance.",
        "visualType": "fsr_banner",
        "theme": "blueprint_blue",
        "accent": "#F43F5E"
    },
    {
        "id": 83,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Render at 540p, Upscale to 720p",
        "narration": "Render internally at 540p or 720p, and let KeplerBridge upscale to 1080p with sharpening filters.",
        "visualType": "upscale_comparison",
        "theme": "warm_parchment",
        "accent": "#CA8A04"
    },
    {
        "id": 84,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Tuning for 2GB GPUs",
        "narration": "On 2GB cards like the GT 730 or GTX 760, aggressive texture clamping keeps memory usage under 1.8 gigabytes.",
        "visualType": "vram_2gb_card",
        "theme": "charcoal_slate",
        "accent": "#F87171"
    },
    {
        "id": 85,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Tuning for GDDR5 Cards",
        "narration": "On GDDR5 cards like the GTX 780 Ti with 336 gigabytes per second bandwidth, run textures uncompressed.",
        "visualType": "gtx780ti_specs",
        "theme": "sage_green",
        "accent": "#22C55E"
    },
    {
        "id": 86,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Zero Bloatware",
        "narration": "No background services, no telemetry, and zero bloatware running in your Windows task manager.",
        "visualType": "zero_bloat",
        "theme": "warm_parchment",
        "accent": "#0284C7"
    },
    {
        "id": 87,
        "chapter": 8,
        "chapterTitle": "CONFIGURATION TUNING: MASTERING KEPLER_BRIDGE.INI",
        "title": "Pure Gamer Freedom",
        "narration": "It puts complete control of your graphics pipeline right back where it belongs: in your hands.",
        "visualType": "gamer_freedom",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },

    # =========================================================================
    # CHAPTER 9: THE GAME COMPATIBILITY SHOWCASE (Shots 88 - 101)
    # =========================================================================
    {
        "id": 88,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "86 Catalogued PC Games",
        "narration": "Now let us explore the game compatibility showcase across 86 catalogued modern PC titles.",
        "visualType": "catalogue_wall",
        "theme": "dark_kraft",
        "accent": "#F59E0B"
    },
    {
        "id": 89,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Marquee Title: Stray",
        "narration": "Stray on Unreal Engine 4.27 achieves a playable 28 to 38 frames per second at 720p Low.",
        "visualType": "game_poster_stray",
        "theme": "warm_parchment",
        "accent": "#D97706"
    },
    {
        "id": 90,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Marquee Title: Devil May Cry 5",
        "narration": "Devil May Cry 5 on RE Engine runs at an astonishing 35 to 48 frames per second with full UAV compute.",
        "visualType": "game_poster_dmc5",
        "theme": "charcoal_slate",
        "accent": "#38BDF8"
    },
    {
        "id": 91,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Marquee Title: Resident Evil 2 & 3 Remake",
        "narration": "Resident Evil 2 and 3 Remakes deliver 34 to 46 frames per second with dynamic constant buffer tracking.",
        "visualType": "game_poster_re",
        "theme": "blood_paper",
        "accent": "#EF4444"
    },
    {
        "id": 92,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Marquee Title: Lies of P",
        "narration": "Lies of P runs smoothly at 30 to 42 frames per second thanks to clean linear root signature mapping.",
        "visualType": "game_poster_liesofp",
        "theme": "charcoal_slate",
        "accent": "#A855F7"
    },
    {
        "id": 93,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Marquee Title: Hi-Fi RUSH",
        "narration": "Hi-Fi RUSH reaches an incredible 40 to 55 frames per second with zero-latency discard swapchain pacing.",
        "visualType": "game_poster_hifi",
        "theme": "warm_parchment",
        "accent": "#FBBF24"
    },
    {
        "id": 94,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Marquee Title: Persona 3 Reload",
        "narration": "Persona 3 Reload and Persona 5 Royal lock in at 45 to 60 frames per second at native 720p normal.",
        "visualType": "game_poster_persona",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },
    {
        "id": 95,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Marquee Title: Elden Ring",
        "narration": "FromSoftware's Elden Ring achieves 24 to 32 frames per second via discrete descriptor slot mapping.",
        "visualType": "game_poster_eldenring",
        "theme": "dark_kraft",
        "accent": "#EAB308"
    },
    {
        "id": 96,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Marquee Title: Cyberpunk 2077",
        "narration": "Even Cyberpunk 2077 renders at 18 to 25 frames per second with texture clamping and FSR upscaling enabled.",
        "visualType": "game_poster_cyberpunk",
        "theme": "charcoal_slate",
        "accent": "#FACC15"
    },
    {
        "id": 97,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Marquee Title: Hades II",
        "narration": "Hades II glides at a buttery 50 to 60 frames per second at full 1080p resolution.",
        "visualType": "game_poster_hades2",
        "theme": "terracotta_craft",
        "accent": "#F43F5E"
    },
    {
        "id": 98,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Critical Advisory: Palworld",
        "narration": "Now, pay very close attention to this vital engineering distinction regarding Palworld.",
        "visualType": "warning_tape",
        "theme": "blood_paper",
        "accent": "#DC2626"
    },
    {
        "id": 99,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Why Palworld D3D12 Crashes",
        "narration": "Palworld uses Unreal Engine 5.1, strictly mandating Feature Level 12_0 and Tier 3 bindless descriptor indexing.",
        "visualType": "ue51_barrier",
        "theme": "charcoal_slate",
        "accent": "#EF4444"
    },
    {
        "id": 100,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "The Native -dx11 Solution",
        "narration": "Under DirectX 12 on Kepler, Palworld crashes. Gamers must launch Palworld with the native dash dx11 switch.",
        "visualType": "dx11_switch_card",
        "theme": "sage_green",
        "accent": "#10B981"
    },
    {
        "id": 101,
        "chapter": 9,
        "chapterTitle": "THE GAME COMPATIBILITY SHOWCASE",
        "title": "Native Engine Fallback",
        "narration": "The native dash dx11 switch delivers 30 to 45 frames per second directly on the GT 740 via DirectX 11.",
        "visualType": "palworld_perf_card",
        "theme": "warm_parchment",
        "accent": "#22C55E"
    },

    # =========================================================================
    # CHAPTER 10: SOURCE BUILDS, VERIFICATION & OPEN FUTURE (Shots 102 - 110)
    # =========================================================================
    {
        "id": 102,
        "chapter": 10,
        "chapterTitle": "BUILDING FROM SOURCE & THE OPEN FUTURE",
        "title": "Honest Engineering Boundaries",
        "narration": "KeplerBridge does not claim magic. Hardware without physical FL 12_0 support cannot run Tier 3 bindless shaders.",
        "visualType": "truth_engineering",
        "theme": "charcoal_slate",
        "accent": "#94A3B8"
    },
    {
        "id": 103,
        "chapter": 10,
        "chapterTitle": "BUILDING FROM SOURCE & THE OPEN FUTURE",
        "title": "Memory Bandwidth Reality",
        "narration": "Budget DDR3 cards have real bandwidth limits; GDDR5 cards will achieve substantially higher frame rates.",
        "visualType": "bandwidth_comparison",
        "theme": "terracotta_craft",
        "accent": "#EA580C"
    },
    {
        "id": 104,
        "chapter": 10,
        "chapterTitle": "BUILDING FROM SOURCE & THE OPEN FUTURE",
        "title": "Building From Source with CMake",
        "narration": "For developers, KeplerBridge compiles with standard CMake and Ninja on modern MSVC compilers.",
        "visualType": "cmake_terminal",
        "theme": "warm_parchment",
        "accent": "#0284C7"
    },
    {
        "id": 105,
        "chapter": 10,
        "chapterTitle": "BUILDING FROM SOURCE & THE OPEN FUTURE",
        "title": "Deterministic Cryptographic Hashes",
        "narration": "Every official build publishes SHA-256 cryptographic hashes for complete transparency and security.",
        "visualType": "sha256_stamp",
        "theme": "sage_green",
        "accent": "#10B981"
    },
    {
        "id": 106,
        "chapter": 10,
        "chapterTitle": "BUILDING FROM SOURCE & THE OPEN FUTURE",
        "title": "Community Game Profiles",
        "narration": "The open-source community is actively contributing game-specific profiles and shader translation optimizations.",
        "visualType": "community_hub",
        "theme": "blueprint_blue",
        "accent": "#38BDF8"
    },
    {
        "id": 107,
        "chapter": 10,
        "chapterTitle": "BUILDING FROM SOURCE & THE OPEN FUTURE",
        "title": "A Second Life for Billions of Transistors",
        "narration": "Instead of filling landfills, Kepler hardware is back in action, rendering stunning virtual worlds.",
        "visualType": "rebirth_silicon",
        "theme": "warm_parchment",
        "accent": "#D97706"
    },
    {
        "id": 108,
        "chapter": 10,
        "chapterTitle": "BUILDING FROM SOURCE & THE OPEN FUTURE",
        "title": "Star and Fork on GitHub",
        "narration": "Visit github.com slash HamzaShaikhAI slash KeplerBridge, star the repository, and try it on your rig today.",
        "visualType": "github_star_card",
        "theme": "blueprint_blue",
        "accent": "#60A5FA"
    },
    {
        "id": 109,
        "chapter": 10,
        "chapterTitle": "BUILDING FROM SOURCE & THE OPEN FUTURE",
        "title": "Visit HamzaShaikhAI.com",
        "narration": "Explore detailed technical whitepapers and open research at hamzashaikhai.com.",
        "visualType": "official_lab_card",
        "theme": "charcoal_slate",
        "accent": "#FBBF24"
    },
    {
        "id": 110,
        "chapter": 10,
        "chapterTitle": "BUILDING FROM SOURCE & THE OPEN FUTURE",
        "title": "Subscribe for Deep Tech",
        "narration": "Subscribe to Hamza Shaikh AI for deep systems engineering, GPU architectures, and high-performance computing.",
        "visualType": "subscribe_cta",
        "theme": "sage_green",
        "accent": "#22C55E"
    }
]

def main():
    print(f"Total defined shots: {len(SHOTS)}")
    output_dir = "C:/Users/win10/Documents/antigravity-remotion-skills/public/audio/kepler_doc/shots"
    os.makedirs(output_dir, exist_ok=True)
    
    tts_exe = r"C:\Users\win10\AppData\Local\Programs\Python\Python314\Scripts\edge-tts.EXE"
    ffprobe_exe = r"C:\Users\win10\Documents\antigravity-remotion-skills\node_modules\@remotion\compositor-win32-x64-msvc\ffprobe.exe"
    
    timeline = []
    current_frame = 0
    fps = 30
    
    for shot in SHOTS:
        shot_id = shot["id"]
        filename = f"shot_{shot_id:03d}.mp3"
        filepath = os.path.join(output_dir, filename)
        
        # Synthesize audio with edge-tts
        print(f"[{shot_id:03d}/110] Synthesizing: {shot['narration'][:40]}...")
        cmd_tts = [
            tts_exe,
            "--voice", "en-US-ChristopherNeural",
            "--rate=+6%",
            "--text", shot["narration"],
            "--write-media", filepath
        ]
        res = subprocess.run(cmd_tts, capture_output=True, text=True)
        if res.returncode != 0:
            print(f"Error synthesizing shot {shot_id}: {res.stderr}")
            continue
            
        # Probe exact duration with ffprobe
        cmd_probe = [
            ffprobe_exe,
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            filepath
        ]
        res_probe = subprocess.run(cmd_probe, capture_output=True, text=True)
        dur_sec = float(res_probe.stdout.strip())
        
        # Audio frames + 6 frames buffer (0.20s breathing room so speech doesn't clip)
        audio_frames = int(round(dur_sec * fps))
        shot_frames = audio_frames + 6
        
        timeline_entry = {
            "id": shot_id,
            "chapter": shot["chapter"],
            "chapterTitle": shot["chapterTitle"],
            "title": shot["title"],
            "narration": shot["narration"],
            "visualType": shot["visualType"],
            "theme": shot["theme"],
            "accent": shot["accent"],
            "audioFile": f"audio/kepler_doc/shots/{filename}",
            "durationSec": dur_sec,
            "audioFrames": audio_frames,
            "durationFrames": shot_frames,
            "startFrame": current_frame,
            "endFrame": current_frame + shot_frames
        }
        timeline.append(timeline_entry)
        current_frame += shot_frames
        
    total_sec = current_frame / fps
    mins = int(total_sec // 60)
    secs = int(total_sec % 60)
    print(f"\n==================================================")
    print(f"SYNTHESIS COMPLETE!")
    print(f"Total Shots: {len(timeline)}")
    print(f"Total Frames: {current_frame} @ 30 FPS")
    print(f"Total Duration: {total_sec:.2f} seconds ({mins}m {secs}s)")
    print(f"Meets 10-minute requirement: {total_sec >= 600}")
    print(f"==================================================\n")
    
    # Save timeline JSON
    timeline_path = "C:/Users/win10/Documents/antigravity-remotion-skills/public/kepler_timeline.json"
    with open(timeline_path, "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2)
    print(f"Saved timeline to: {timeline_path}")
    
    # Also save inside src for direct import in Remotion
    src_timeline_path = "C:/Users/win10/Documents/antigravity-remotion-skills/src/compositions/kepler_timeline.json"
    with open(src_timeline_path, "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2)
    print(f"Saved src timeline to: {src_timeline_path}")

if __name__ == "__main__":
    main()

# UI Mockups & Interactive Showcases

This folder holds standalone, single-file HTML prototypes used to validate layout, interaction flows, and visualization mechanics before implementing full React feature modules in `src/features/`.

## Contents

- [`file-management-showcase.html`](./file-management-showcase.html) — Unified single-page interactive prototype for **File Management & Processing (IS321)**:
  - **One Interaction Panel** (Insert, Delete, Search PK, Search Secondary, Sequential Scan, Compact, Field Encoding, Fit Strategy, Binding Mode)
  - **Main Data File Table + Inline `*` AVAIL LIST (`AVAIL List Header` -> `*offset|size|` chain)** + **Physical Byte Tape**
  - **Linked Right-Column Tables:** **Primary Index** (sorted `PK -> Offset`), **Secondary Index** (`Composer -> Head Ptr`), and **Label ID List File** (`Idx | Ref | Next`) connected with live SVG pointer arrows.

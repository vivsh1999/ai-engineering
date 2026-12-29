---
version: 1
name: Tool Crib
---

# Design system

Visual world for AI Engineering (learn.vivsh.com): a workshop **tool crib**. Subjects are labeled bays; status is stamped; the shell is charcoal steel under cool shop light.

## Platform

web

## Palette

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| Rail | `#1c1a17` | `#141210` | Sidebar shell |
| Rail text | `#f7f4ee` | `#f0ebe3` | Nav on rail |
| Ground | `#e6e1d8` | `#121110` | Page background |
| Surface | `#f7f4ee` | `#1c1a17` | Cards, hero |
| Border | `#c4b9a8` | `#3a3530` | Rules |
| Accent | `#d4a017` | `#e0b53a` | Left-off / next stamps, primary underline, focus |
| Link | `#6b5420` | `#d4b56a` | Body links (readable on cream / dark ground) |
| Bronze | `#8b7355` | `#a89070` | Open stamps, secondary hover |
| Good / bad | `#2f6b45` / `#b33a32` | `#5dba7a` / `#e07068` | Done / error |

Subject track colors (`--c-*`) stay distinct industrial hues for bay identity (top stamp on cards).

## Typography

- **Display:** Barlow Condensed — brand, H1/H2, bay stamps, section titles (uppercase, tracked)
- **UI:** Barlow — body, controls, blurbs
- **Mono:** IBM Plex Mono — meters, fractions, code only

## Components

- **Rail:** committed charcoal sidebar; stamped AE plate; search and theme on rail colors
- **Bay cards:** full border + top inset track stamp (not a side bar); status stamp Open / Next / Left off / Done
- **Primary button:** rail fill with bottom accent bay stamp
- **Lesson / guide heads:** top track stamp + tinted surface
- **Radius:** 4–6px (stamped plate, not soft LMS pills)

## Density

Workshop wall density: tight stamp clusters, clear stage separation, generous main padding.

## Signature move

Bay status stamps on subject cards and safety-yellow accent for next / left-off — progress reads as crib inventory, not a generic progress ring. Lesson jump chips, scenario tags, ISEE stamps, quiz plates, and sim Try tags use the same condensed plate language.

## Chrome patterns

- Sidebar: charcoal rail; lessons collapse until subject active; electives in a drawer
- Theme: labeled Light / Auto / Dark segments
- Sync: text chip (“Save” / status), not icon-only
- Shortcuts: `?` sheet; `⌘K`; `g` then `h`/`p`/`l`/`r`
- Functional UI text ≥11px; stamps ≥11px condensed

## Motion

Short lift on card/button hover (`translateY(-1px)`); meter width ease. No decorative glass or glow.

## Do not

- Teal LMS default, cream+serif terracotta cluster, purple AI gradients
- One-sided accent bars on rounded cards
- Eyebrow kickers above titles
- Costume terminal/cockpit chrome for navigation
- Icon-only theme/sync controls
- Fully expanded lesson TOC in the rail by default

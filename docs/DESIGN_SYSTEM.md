# SEQUOIA — Design System Specification
**Style Name**: Warm Tactile Editorial & Restrained Claymorphism  
**Inspiration**: Collegiate reading rooms, archival bookbinding, handcrafted stoneware, quiet monastic sanctuaries.

---

## 1. Color System Tokens

The color palette draws from pressed terracotta, dark espresso ink, warm ivory paper, and forest green milestones.

| Token Name | Hex Code | Usage |
|---|---|---|
| `surface` / `background` | `#FFF8F6` | Foundation substrate & canvas |
| `surface-dim` | `#EDD5CC` | Recessed wells, ambient card depth |
| `surface-bright` | `#FFF8F6` | Ambient highlight fields |
| `surface-container-lowest` | `#FFFFFF` | Crisp badge overlays, specular specular edges |
| `surface-container-low` | `#FFF1EC` | Level 1 clay tile cards, recessed wells |
| `surface-container` | `#FFE9E1` | Standard card surface, input troughs |
| `surface-container-high` | `#FCE3D9` | Raised chips, active containers |
| `surface-container-highest` | `#F6DDD4` | Elevated tactile interactive pills |
| `on-surface` | `#251913` | Deep organic espresso ink for primary text |
| `on-surface-variant` | `#54433F` | Secondary body text, subheadings, metadata |
| `outline` | `#86736F` | Secondary icons, subtle borders |
| `outline-variant` | `#D9C1BC` | Dividers, subtle borders (`rgba(52,38,32,0.08)`) |
| `primary` / `terracotta` | `#6E2F22` / `#8B4637` | Focal action buttons, active tags, energy |
| `on-primary` | `#FFFFFF` | Text on primary buttons |
| `primary-container` | `#8B4637` | Active primary chips and hero buttons |
| `on-primary-container` | `#FFC3B7` | Sub-labels on terracotta backgrounds |
| `secondary` / `forest green`| `#55624C` / `#53604A` | Sequoia Certified badges, verified statuses |
| `on-secondary` | `#FFFFFF` | Text on secondary badges |
| `secondary-container` | `#D6E4C8` | Soft green badge background wash |
| `on-secondary-container`| `#596750` | Text on secondary wash badges |
| `tertiary` / `warm sand` | `#4A4133` / `#EADBC8` | Neutral accents, clay tile borders |
| `error` | `#BA1A1A` | Critical warnings, expired alerts |

### Visual Balance Ratio:
- **70% Warm Ivory / White**: Substrates, ambient spaces, clean parchment backgrounds.
- **20% Dark Espresso**: Sharp, readable typography, structural icons.
- **7% Forest Green**: Trust indicators, Sequoia Certified badges, verified checkmarks.
- **3% Terracotta**: Strategic, restrained primary actions, active highlights.

---

## 2. Typography Hierarchy

The type system blends the classical intellectual cadence of **EB Garamond** with the functional clarity of **Inter**.

| Style | Font Family | Size | Weight | Line Height | Tracking | Purpose |
|---|---|---|---|---|---|---|
| `display-lg` | EB Garamond | 48px | 600 (SemiBold) | 56px | -0.02em | Hero value numbers, editorial banners |
| `display-lg-mobile` | EB Garamond | 34px | 600 | 42px | -0.01em | Mobile hero headlines (*"You're here."*) |
| `headline-lg` | EB Garamond | 36px | 600 | 44px | -0.015em | Major section titles |
| `headline-lg-mobile`| EB Garamond | 28px | 600 | 36px | -0.01em | Mobile section headlines (*"Find your focus."*) |
| `headline-md` | EB Garamond | 26px | 500 (Medium) | 34px | -0.01em | Sanctuary titles, modal headers |
| `headline-sm` | EB Garamond | 20px | 600 | 28px | 0 | Card titles, compact headings |
| `title-md` | Inter | 18px | 600 | 26px | -0.01em | Interactive group titles, rates |
| `body-lg` | Inter | 16px | 400 (Regular) | 26px | 0 | Editorial descriptions |
| `body-md` | Inter | 14px | 400 | 22px | 0 | Standard UI text, descriptions |
| `body-sm` | Inter | 12px | 400 | 18px | 0 | Secondary metadata, captions |
| `label-lg` | Inter | 14px | 500 (Medium) | 20px | +0.01em | CTA button text |
| `label-md` | Inter | 12px | 600 (SemiBold)| 16px | +0.03em | Filter pills, status chips |
| `label-sm` | Inter | 10px | 600 | 14px | +0.05em | Uppercase badge stamps (*SEQUOIA PLUS*) |

---

## 3. Restrained Claymorphism & Depth Tokens

Depth in Sequoia is not glossy plastic or high-blur glass; it simulates pressed matte earthenware and hand-molded clay tiles:

### 3.1 Clay Tile / Card Level 1 (`.clay-card`):
```css
background: #FFF1EC; /* or #FFFFFF */
box-shadow:
  0px 8px 24px -4px rgba(52, 38, 32, 0.08),
  0px 2px 6px -1px rgba(52, 38, 32, 0.04),
  inset 0px 1.5px 0px 0px rgba(255, 255, 255, 0.75),
  inset 0px -1px 2px 0px rgba(52, 38, 32, 0.04);
border-radius: 1rem; /* 16px */
```

### 3.2 Floating Elevated Surface Level 2 (`.clay-surface`):
```css
background: #FFF8F6;
box-shadow:
  0px 16px 36px -6px rgba(52, 38, 32, 0.12),
  0px 4px 12px -2px rgba(52, 38, 32, 0.06),
  inset 0px 1.5px 0px 0px rgba(255, 255, 255, 0.85),
  inset 0px -2px 4px 0px rgba(52, 38, 32, 0.05);
border-radius: 1.5rem; /* 24px */
```

### 3.3 Recessed Wells & Input Troughs (`.clay-well`):
```css
background: #FFE9E1;
box-shadow:
  inset 0px 2px 4px 0px rgba(52, 38, 32, 0.08),
  0px 1px 0px 0px rgba(255, 255, 255, 0.7);
border-radius: 9999px; /* or 12px */
```

### 3.4 Tactile Primary Buttons:
```css
background: #8B4637; /* Terracotta */
color: #FFFFFF;
box-shadow:
  0px 4px 14px rgba(139, 70, 55, 0.25),
  inset 0px 1px 0px rgba(255, 255, 255, 0.25);
border-radius: 9999px;
transition: all 150ms cubic-bezier(0.16, 1, 0.3, 1);
```
*Active/Pressed*: `transform: scale(0.97); box-shadow: 0px 2px 6px rgba(139, 70, 55, 0.3), inset 0px 2px 4px rgba(0, 0, 0, 0.15);`

---

## 4. Component Standards

1. **Top Navigation**: Fixed header with backdrop blur (`rgba(255,248,246,0.85)`), brand insignia with serif typography, page title, and student profile badge.
2. **Bottom Navigation**: 4 primary tabs (`Home`, `Spaces`, `Pass`, `Profile`). Active tab uses a soft terracotta clay pill with subtle lift; inactive tabs show dark espresso icons with smooth color transitions.
3. **Filter Pills**: Full pill contours (`rounded-full`), inactive state in recessed ivory-sand, active state with dark green/terracotta wash and gemstone status pip.
4. **Certification Badges**:
   - `Sequoia Verified`: Soft forest green background (`#D6E4C8`), `#55624C` label, verified check icon.
   - `Sequoia Plus`: Elevated wash with live acoustic tag (`38.4 dB Audited Quiet`).
   - `Sequoia Hub`: Full sanctuary badge with complete amenity entitlement.
5. **Acoustic Indicator**: Live decibel gauge badge (`38.4 dB`) styled as an audited quiet certificate.
6. **Sequoia Pass Card**: Tactile credit-card proportion container with interactive pointer-tilt effect, verified student seal, and embossed QR matrix.
7. **Interactive Map Pins**: Custom SVG pins with dB acoustic ratings and pulsating halos on active selection.

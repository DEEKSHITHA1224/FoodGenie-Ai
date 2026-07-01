# Design System: Food Genie Intelligence
**ID**: `asset-stub-assets_9a7783b2320d46a8b13de60b05f970c3`

## Brand & Style
The brand personality is sophisticated, efficient, and futuristic. It positions food discovery and preparation not as a chore, but as a high-performance lifestyle powered by AI.

The design style is **Corporate Modern with Glassmorphism**. It takes heavy inspiration from developer-centric tools like Linear, utilizing deep navy backgrounds, razor-sharp borders, and subtle "glow" effects to signify AI activity. The interface relies on high-contrast typography and a strict adherence to a grid to maintain a professional, premium feel while using vibrant accents to indicate culinary energy.

## Layout & Spacing
The layout follows a **Fluid Grid** model with strict 8px increments. 

- **Desktop:** 12-column grid with 24px gutters. Content is typically contained within a 1440px max-width wrapper.
- **Navigation:** Use a fixed left-hand sidebar for the main application and a top-bar for contextual actions (AI status, User profile).
- **Whitespace:** Be generous. High-fidelity designs feel premium because they are "un-crowded." Use `stack-lg` (32px) between major sections and `stack-md` (16px) between card elements.

## Elevation & Depth
Depth is achieved through **Tonal Layering and Glassmorphism** rather than traditional heavy shadows.

1.  **Level 0 (Background):** `#0F172A` - The base canvas.
2.  **Level 1 (Cards/Sidebar):** `#1E293B` - Elevated surfaces with a 1px `border-subtle`.
3.  **Level 2 (AI Overlays):** Semi-transparent surfaces (`rgba(30, 41, 59, 0.7)`) with a `20px` backdrop-blur. 
4.  **Interactive Glow:** On hover, cards should not grow, but their border should brighten to `rgba(255, 255, 255, 0.2)` and a very faint, large-radius purple glow (`rgba(139, 92, 246, 0.15)`) should appear behind the element.

## Components
- **Primary Buttons:** Use the AI Gradient (Purple to Orange) with white text. Apply a subtle inner shadow to give a "pressed" tactile feel.
- **Ghost Buttons:** Transparent background with a `1px border-subtle`. On hover, the background fills with `rgba(255, 255, 255, 0.05)`.
- **AI Input Field:** A large, glassmorphic text area with a shimmering border. The cursor should have a purple glow effect.
- **Recipe Cards:** Use a vertical layout with a high-aspect-ratio image (16:9) at the top, 24px internal padding, and a "Pill" tag for difficulty or time.
- **Navigation Items:** Clean Inter text. The active state should be indicated by a small purple vertical line on the left and a subtle background tint.
- **Subtle Borders:** Every card and button must have a `1px` border. This is the hallmark of the Linear/Stripe style—it defines edges clearly in dark mode where shadows are less effective.

## Color Theme & Palette
- **Primary Color**: `#8B5CF6` (Purple)
- **Secondary Color**: `#F97316` (Orange)
- **Background**: `#0B1326`
- **Surface**: `#0B1326`
- **Surface Card**: `#1E293B`
- **Accent Green**: `#22C55E`
- **Accent Yellow**: `#FACC15`
- **Border Subtle**: `rgba(255, 255, 255, 0.08)`
- **AI Gradient**: `linear-gradient(135deg, #8B5CF6 0%, #F97316 100%)`

### Full Theme Configuration (designMd):
```yaml
name: Food Genie Intelligence
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#cbc3d7'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#958ea0'
  outline-variant: '#494454'
  surface-tint: '#d0bcff'
  primary: '#d0bcff'
  on-primary: '#3c0091'
  primary-container: '#a078ff'
  on-primary-container: '#340080'
  inverse-primary: '#6d3bd7'
  secondary: '#ffb690'
  on-secondary: '#552100'
  secondary-container: '#ec6a06'
  on-secondary-container: '#4a1c00'
  tertiary: '#ffb869'
  on-tertiary: '#482900'
  tertiary-container: '#ca801e'
  on-tertiary-container: '#3f2300'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e9ddff'
  primary-fixed-dim: '#d0bcff'
  on-primary-fixed: '#23005c'
  on-primary-fixed-variant: '#5516be'
  secondary-fixed: '#ffdbca'
  secondary-fixed-dim: '#ffb690'
  on-secondary-fixed: '#341100'
  on-secondary-fixed-variant: '#783200'
  tertiary-fixed: '#ffdcbb'
  tertiary-fixed-dim: '#ffb869'
  on-tertiary-fixed: '#2c1700'
  on-tertiary-fixed-variant: '#673d00'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
  bg-primary: '#0F172A'
  bg-secondary: '#111827'
  surface-card: '#1E293B'
  accent-green: '#22C55E'
  accent-yellow: '#FACC15'
  border-subtle: rgba(255, 255, 255, 0.08)
  ai-gradient: 'linear-gradient(135deg, #8B5CF6 0%, #F97316 100%)'
typography:
  headline-xl:
    fontFamily: Montserrat
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.03em
  headline-md:
    fontFamily: Montserrat
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  headline-sm:
    fontFamily: Montserrat
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.1em
  button:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  container-max: 1440px
  gutter: 24px
  margin-mobile: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
```
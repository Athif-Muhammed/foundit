# FoundIt — Design System

## 1. Visual identity

Warm, trustworthy, premium consumer application. Mobile-first. Restrained, accessible, no decorative blobs, gradients, glassmorphism, neon effects, or generic AI-generated SaaS layouts.

## 2. Color tokens (semantic CSS variables)

| Token | Value | Usage |
|---|---|---|
| `--primary` | #166534 | Primary buttons, links, active states |
| `--primary-foreground` | #FFFFFF | Text on primary |
| `--background` | #F8F9F5 | Page background |
| `--surface` | #FFFFFF | Cards, sheets, modals |
| `--foreground` | #17221B | Primary text |
| `--secondary-foreground` | #647067 | Secondary text, captions |
| `--muted` | #DCFCE7 | Soft green accents, subtle backgrounds |
| `--border` | #E2E8E0 | Borders, dividers |
| `--lost` | #B45309 | Lost status badges/accents |
| `--found` | #15803D | Found status badges/accents |
| `--destructive` | #B91C1C | Errors, delete actions |
| `--destructive-foreground` | #FFFFFF | Text on destructive |
| `--ring` | #166534 | Focus ring |

Contrast ratios validated against WCAG 2.2 AA (normal text ≥ 4.5:1, large text ≥ 3:1, UI components ≥ 3:1). Status color alone never conveys meaning (paired with icons/labels).

## 3. Typography

- Headings and body use a system sans-serif font stack.
- Scale: h1 2.25rem, h2 1.875rem, h3 1.5rem, h4 1.25rem, body 1rem, small 0.875rem
- Line height: 1.5 body, 1.2 headings

## 4. Spacing and radius

- Spacing scale: 4px base, multiples of 4 (4, 8, 12, 16, 20, 24, 32, 40, 48, 64)
- Card radius: 12–16px
- Button radius: 8–12px
- Input radius: 8px
- Shadows: restrained, one or two elevation levels only

## 5. Components (shadcn/ui customized)

All shadcn primitives customized to FoundIt tokens:
- Button (primary, outline, ghost, destructive, secondary)
- Input, Textarea, Select
- Card, CardHeader, CardTitle, CardContent, CardDescription
- Badge (status variants: lost, found, pending, approved, rejected, resolved)
- Dialog, AlertDialog, Popover, Tooltip
- Sheet (mobile drawers)
- Separator, Label
- ScrollArea

Touch targets ≥ 44px. Visible focus states on all interactive elements. Reduced-motion respected (`prefers-reduced-motion`).

## 6. Layout

- Mobile-first, max-width container 1200px on desktop.
- Header: logo and primary routes, wrapping on narrow screens.
- Footer: minimal links only.
- Listing cards: image top (optional), title, category badge, location, date, status badge, primary action.

## 7. States

Every list and form handles: empty, loading, error, success, partial.

## 8. Accessibility targets

- WCAG 2.2 AA.
- Semantic HTML, keyboard navigation, visible focus indicators, accessible dialogs, form labels, clear validation messages, sufficient contrast, reduced-motion.
- Status never communicated by color alone.
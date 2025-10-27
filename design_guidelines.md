# Design Guidelines: Physician Scheduling System

## Design Approach

**Selected System:** Material Design 3 (Material-UI/MUI)

**Rationale:** This medical scheduling application requires a mature, enterprise-grade design system that excels at displaying dense, structured information while maintaining clarity and professional aesthetics. Material Design provides robust components for tables, calendars, forms, and data visualization essential for healthcare administrative tools.

**Core Design Principles:**
1. **Information Clarity:** Present complex scheduling data with clear visual hierarchy
2. **Professional Trust:** Medical-grade reliability and polish in every interaction
3. **Efficient Workflows:** Minimize clicks and cognitive load for repetitive tasks
4. **Responsive Density:** Adapt information display appropriately for desktop and mobile contexts

---

## Typography System

**Font Family:** 
- Primary: 'Roboto' (via Google Fonts)
- Monospace: 'Roboto Mono' for time displays and numerical data

**Type Scale:**
- **Page Headers:** text-3xl (30px), font-medium, tracking-tight
- **Section Headers:** text-xl (20px), font-semibold
- **Card/Component Titles:** text-base (16px), font-semibold
- **Body Text:** text-sm (14px), font-normal
- **Table Data:** text-sm (14px), font-normal
- **Labels/Captions:** text-xs (12px), font-medium, uppercase tracking-wide
- **Time Displays:** text-sm, 'Roboto Mono', font-medium

**Hierarchy Notes:**
- Use font-weight differentiation more than size for data-dense tables
- Status badges and pills use text-xs with font-semibold
- Form labels use text-sm with font-medium

---

## Layout & Spacing System

**Container Strategy:**
- Desktop: max-w-7xl (1280px) for main content areas
- Full-width for schedules/calendars: w-full with controlled internal padding
- Sidebar navigation: w-64 (256px) on desktop, collapsible on tablet/mobile

**Spacing Primitives:**
We will use Tailwind spacing units: **2, 3, 4, 6, 8, 12, 16**

**Application:**
- Component internal padding: p-4 or p-6
- Card padding: p-6
- Section vertical spacing: space-y-6 or space-y-8
- Table cell padding: px-4 py-3
- Form field spacing: space-y-4
- Button padding: px-4 py-2 (medium), px-6 py-3 (large)
- Modal padding: p-8
- Page margins: px-6 py-8 on desktop, px-4 py-6 on mobile

**Grid System:**
- Responsive grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for dashboard cards
- Gap spacing: gap-4 or gap-6 for grid layouts
- Tables use full width with horizontal scroll on mobile

---

## Component Library

### Navigation & Layout

**Top Navigation Bar:**
- Height: h-16 (64px)
- Sticky positioning with shadow-sm
- Contains: Logo (left), primary navigation links (center), user menu + notifications (right)
- Mobile: Hamburger menu icon, logo center, user avatar right

**Sidebar Navigation (Desktop):**
- Collapsible drawer, w-64 expanded, w-16 collapsed (icon-only)
- Navigation items: py-3 px-4 with leading icons (24px)
- Active state: subtle background with border-l-4 accent indicator
- Group sections with text-xs uppercase labels

**Dashboard Cards:**
- Elevation: shadow-md with rounded-lg corners
- Hover state: shadow-lg transition
- Header: flex justify-between items-center with title and action button
- Content padding: p-6

### Scheduling Components

**Calendar View:**
- Traditional month/week grid layout
- Header row: weekday labels, text-xs font-semibold uppercase
- Time cells: border with hover state elevation
- Shift indicators: Compact pill badges with shift type icon + time
- Multi-shift days: Stack vertically with max-h-24 overflow-y-scroll

**Shift Cards/Pills:**
- Compact design: px-3 py-1.5 rounded-full
- Leading icon (16px) + shift name + time range
- Color-coded background (admin configurable per shift type)
- Truncate text with tooltip on hover for full details

**Constraint Violation Indicators:**
- Hard violations: Red border-l-4 on affected shift, warning icon (20px)
- Soft violations: Yellow/amber left border, info icon
- Violation panel: Fixed sidebar or collapsible drawer showing grouped violations
- Each violation: Icon + description + affected user/shift link

**Drag & Drop Interface:**
- Draggable shifts: cursor-move on hover with subtle lift (shadow-lg)
- Drop zones: Dashed border with background on drag-over
- Warning modal: Centered overlay (max-w-md) when hard constraint acknowledged

### Forms & Inputs

**Form Layout:**
- Vertical stacking with space-y-4
- Labels: Above input, text-sm font-medium mb-1.5
- Input fields: h-10 (40px) with px-3, border rounded-md
- Focus state: Ring-2 outline
- Validation errors: text-xs text-red-600 mt-1 below field

**Buttons:**
- Primary: px-6 py-2.5 rounded-md font-medium shadow-sm
- Secondary: Border variant with transparent background
- Icon buttons: Square (w-10 h-10) with centered icon
- Loading state: Spinner + disabled appearance

**Dropdowns/Selects:**
- Height: h-10 matching text inputs
- Multi-select: Chip/badge display of selected items
- Autocomplete: Dropdown menu with search input

### Tables & Data Display

**Data Tables:**
- Striped rows for readability (alternate row backgrounds)
- Header: font-semibold text-xs uppercase sticky top-0
- Cell padding: px-4 py-3
- Row hover: Subtle background change
- Action column: Right-aligned with icon buttons
- Mobile: Horizontal scroll with fixed first column or card-based layout

**Status Badges:**
- Small pills: px-2.5 py-0.5 rounded-full text-xs font-semibold
- Status types: Draft, Submitted, Approved, Rejected, Published
- Icon + text combination for clarity

**Fairness Dashboard Charts:**
- Bar chart comparisons with clear axis labels
- User vs. Peer Average side-by-side bars
- Data labels on hover
- Legend: horizontal below chart

### Modals & Overlays

**Modal Structure:**
- Overlay: Fixed inset with backdrop blur
- Content: Centered, max-w-2xl for forms, max-w-4xl for schedule review
- Header: flex justify-between with title (text-xl font-semibold) + close button
- Content area: p-6 max-h-96 overflow-y-auto
- Footer: flex justify-end gap-3 with action buttons, border-t pt-4

**Toast Notifications:**
- Fixed top-right position
- Max-w-sm with p-4
- Icon (20px) + message + dismiss button
- Auto-dismiss after 5 seconds or manual close
- Types: Success, Error, Warning, Info

### Approval Workflow Components

**Approval Queue List:**
- Card-based list with space-y-3
- Each item: Schedule name, submitter, submission date, status badge
- CTA button: "Review" right-aligned
- Expandable details on click showing constraint violations

**Review Panel:**
- Split view: Schedule preview (left 60%) + Violation summary (right 40%)
- Violation summary: Grouped by type (Hard/Soft) with expandable sections
- Action bar: Sticky bottom with Approve (primary) + Reject (secondary) + reason textarea on reject

---

## Mobile Responsiveness

**Breakpoints:**
- Mobile: < 768px (md)
- Tablet: 768px - 1024px (md to lg)
- Desktop: > 1024px (lg+)

**Mobile Adaptations:**
- Navigation: Hamburger menu with slide-out drawer
- Tables: Transform to card-based lists or horizontal scroll with sticky columns
- Calendar: Switch to list view showing daily schedules
- Forms: Full-width inputs with larger touch targets (h-12)
- Floating action button (FAB) for primary actions on mobile
- Bottom sheet modals instead of centered overlays

---

## Imagery & Icons

**Icon System:** Material Icons (via CDN)
- Navigation icons: 24px
- Table/card icons: 20px
- Button icons: 20px
- Status indicators: 16px

**Images:** This application is data-focused with no hero images or marketing imagery. Visual elements are limited to:
- User avatars: Rounded-full, w-10 h-10 in headers, w-8 h-8 in lists
- Empty state illustrations: Centered, max-w-xs for empty schedules/queues
- Logo: in top navigation, h-8

---

## Animation & Interactions

**Minimal, Purposeful Motion:**
- Page transitions: None (instant navigation for data tools)
- Modal entry/exit: Fade + scale (150ms ease-out)
- Dropdown menus: Slide down (200ms ease-out)
- Loading states: Spinner animation only
- Hover states: Subtle background change (transition-colors duration-150)
- No decorative animations - focus on functional feedback
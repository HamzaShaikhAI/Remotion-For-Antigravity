# Universal Multi-Format Responsive Layout Rules

This rule instructs Antigravity agents on authoring video compositions that fluidly adapt across 16:9 Landscape, 9:16 Vertical, 1:1 Square, and 4:5 Portrait without clipping or layout thrashing.

---

## 1. Universal Aspect Ratio Detection
Always derive layout orientation dynamically via `useVideoConfig()`:

```tsx
import { useVideoConfig } from 'remotion';

const { width, height } = useVideoConfig();
const isVertical = height > width;
const isSquare = Math.abs(width - height) < 100;
const isLandscape = width > height;
```

Or wrap compositions in `UniversalResponsiveContainer`:
```tsx
import { UniversalResponsiveContainer, useResponsive } from '../engines/multiformat';

export const MyResponsiveScene = () => {
  return (
    <UniversalResponsiveContainer>
      <SceneContent />
    </UniversalResponsiveContainer>
  );
};
```

---

## 2. Platform Safe Zones
Different platforms impose harsh UI overlays that obscure video margins:
- **9:16 Vertical (TikTok, YouTube Shorts, Instagram Reels):**
  - Right Margin: Leave at least **150px** clear at `1080×1920` for Like / Comment / Share / Remix buttons.
  - Bottom Margin: Leave at least **320px** (prefer **340px+**) clear at `1080×1920` for channel handles, descriptions, and audio tickers.
  - Top Margin: Leave 120px clear for search bars and live tags.
  - **Full-Width Motion Over Stacked Beat Lists:** Do not squeeze mobile captures next to 5 static beat cards. Animate `430×932` captures full-bleed across the vertical safe zone with subtle camera push-ins and **one** concise top-safe metric/callout chip at a time.
  - **No QR Codes on Vertical Shorts:** Mobile viewers cannot scan a QR code on their own phone screen. Never render QR blocks on `9:16` Shorts; replace with a crisp **`Link in Pinned Comment`** pill inside the safe zone (keep QR cards exclusively for `16:9` desktop/landscape compositions).
  - **Native Mobile Capture (`430×932 @ 2x DPR`):** Never crop or pan a wide desktop browser capture inside a `9:16` phone frame (slices text off edges). Always capture responsive UI/web targets at a native mobile viewport (`430×932`, `deviceScaleFactor: 2`).
  - **Zero Internal Telemetry Chrome:** Strip QA/authoring labels (`BEAT 01`, `BEAT 03 • VAULT`, `5.3s / 18s`, `FRAME 17/24`) from all rendered frames.
- **16:9 Landscape (YouTube, Broadcast TV):**
  - Bottom Margin: Leave 80px clear for scrubber bars and timestamps.
  - Keep primary screen/gameplay recordings anchored at clean `1.0` scale with minimal progress chrome.
  - Prefer full-frame camera push-ins, layered SVG/3D diagrams, and animated split comparisons over cramped corner bezels paired with static side paragraphs.
- **X (`Phoenix`) & LinkedIn (`360Brew`) Native Feeds (`1:1 1080×1080` or `16:9`):**
  - Design for **muted autoplay first**: lead frame `0–60` with instant visual contrast + clear `<= 6`-word visual thesis so scrolling thumbs pause without hearing audio.

---

## 3. Responsive Flex Flow & Typography Scaling
- Switch from `flexDirection: 'row'` on landscape to `flexDirection: 'column'` on vertical.
- Multiply baseline font sizes by `fontScale` provided by `useResponsive()`.
- Constrain headline widths to `maxWidth: '85%'` to prevent horizontal text truncation.

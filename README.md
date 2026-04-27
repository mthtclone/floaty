# preview-links

A lightweight Web Component for rich link previews on hover.

# Install

```bash
npm install @mthtclone/floaty
```

# Usage

Import the component.
```js
import "@mthtclone/floaty"
```

Use in your HTML like this.
```html
<floaty href="https://info.cern.ch/hypertext/WWW/TheProject.html">
    World Wide Web
</floaty>
```

This uses native Web Components (no framework required).

This component fetches HTML from same-origin URLS only. You may use it to fetch remote resources, but most sites will block the request and not let you crawl their HTML. 

It extracts OpenGraph metadata for preview, and displays them as a floating preview popover upon hovering.

# Features

- No dependencies. No framework required.
- Prevents repeated network requests for the same URL during session.
- Automatically adjusts popover position to stay within viewport bounds.
- Fully isolated styles, no CSS conflicts. (Web Component)
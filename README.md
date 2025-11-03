# Research Assistant Pro

A smart Chrome extension that automatically tracks, organizes, and manages everything you read online - turning chaotic research into structured, citable knowledge.

## Features

### 🎯 Auto-Source Tracking
- Automatically saves every research page you visit
- Captures full citation details: author, date, title, URL, access date
- Takes snapshots of key quotes you highlight
- One-click citation generation in any format (MLA, APA, Chicago, Harvard, IEEE)

### 📚 Smart Research Library
- All sources organized in one searchable dashboard
- Tag and categorize sources by project or topic
- Add personal notes to each source
- Export your bibliography instantly for papers or reports

### ⚠️ AI-Powered Conflict Detector
- Flags when different sources contradict each other
- Shows you side-by-side what's conflicting
- Helps identify bias or outdated information
- Marks questionable sources (no author, suspicious domain, old date)

### 📅 Research Timeline
- Visual timeline showing when you discovered each source
- See how your research evolved over days/weeks
- Never lose that "one article from Tuesday" again
- Tracks which sources you spent the most time reading

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Google Chrome browser

### Setup

1. **Clone or download this repository**

2. **Install dependencies**
   ```bash
   cd research-assistant-extension
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```
   This will create a `dist` folder with the compiled extension.

4. **Generate icons (required before first use)**
   You need to create PNG icons from the SVG. You can use any SVG to PNG converter or use this online tool:
   - Visit: https://cloudconvert.com/svg-to-png
   - Upload `public/icons/icon.svg`
   - Convert to 16x16, 48x48, and 128x128 PNG
   - Save as `icon16.png`, `icon48.png`, `icon128.png` in `dist/icons/`

   Or use ImageMagick if you have it installed:
   ```bash
   convert -background none -resize 16x16 public/icons/icon.svg dist/icons/icon16.png
   convert -background none -resize 48x48 public/icons/icon.svg dist/icons/icon48.png
   convert -background none -resize 128x128 public/icons/icon.svg dist/icons/icon128.png
   ```

5. **Load the extension in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project
   - The extension should now appear in your extensions list!

### Development Mode

For development with auto-rebuild on file changes:

```bash
npm run dev
```

Then reload the extension in Chrome after each change.

## Usage

### Basic Usage

1. **Auto-tracking**: Just browse the web normally! The extension automatically tracks research pages you visit.

2. **Manual save**: Right-click on any page → "Save to Research Library"

3. **Highlight text**: Select any text on a page, click the highlight button that appears

4. **View your library**: Click the extension icon → "Open Full Library" or click "Library" in the popup

5. **Generate citations**:
   - In the popup: Select a citation style and click to generate
   - In the library: Each source card has citation options

6. **Export bibliography**: In the library view, select sources and click "Export Bibliography"

### Settings

Access settings through the extension popup:
- **Auto-track sources**: Toggle automatic source saving
- **Conflict detection**: Enable/disable AI-powered conflict detection
- **Excluded domains**: Add domains you don't want to track (e.g., social media, email)

### Understanding Conflicts

When the extension detects conflicting information:
- A badge appears on the extension icon showing the number of conflicts
- View conflicts in the popup or library dashboard
- Each conflict shows:
  - What's conflicting
  - The two sources involved
  - Severity level (high, medium, low)
  - Explanation of the contradiction

### Exporting Data

**Export Bibliography**
- Supports multiple citation styles
- Exports selected sources or all filtered sources
- Downloads as a text file ready to paste into your paper

**Export JSON**
- Full data export including all metadata, notes, and highlights
- Can be imported later or used with other tools
- Includes timestamps, tags, and visit counts

## AI Features

This extension uses Chrome's built-in AI capabilities (Gemini Nano) for:
- Detecting conflicts between sources
- Analyzing content for contradictions
- Summarizing sources
- Extracting key claims

**Note**: Chrome's built-in AI is experimental and requires:
- Chrome version 128+ (Canary, Dev, or Beta channel recommended)
- Enabling the `chrome://flags/#optimization-guide-on-device-model` flag
- The AI model may not be available in all regions

If AI is not available, the extension falls back to rule-based analysis.

## Project Structure

```
research-assistant-extension/
├── public/
│   └── icons/          # Extension icons
├── src/
│   ├── background/     # Background service worker
│   ├── content/        # Content scripts
│   ├── popup/          # Extension popup UI
│   ├── dashboard/      # Full library dashboard
│   ├── components/     # React components
│   ├── utils/          # Utility functions
│   │   ├── storage.js       # Chrome storage management
│   │   ├── citations.js     # Citation formatting
│   │   ├── metadata-extractor.js  # Web page metadata extraction
│   │   └── ai-analyzer.js   # AI-powered analysis
│   └── styles/         # CSS files
├── dist/               # Built extension (generated)
├── manifest.json       # Extension manifest
├── package.json
└── vite.config.js      # Build configuration
```

## Technologies Used

- **React 18**: UI framework
- **Vite**: Build tool and bundler
- **Chrome Extension Manifest V3**: Latest extension format
- **Chrome Storage API**: Local data persistence
- **Chrome AI (Gemini Nano)**: On-device AI analysis
- **date-fns**: Date formatting and manipulation

## Privacy

- **All data stays local**: Everything is stored in Chrome's local storage
- **No external servers**: No data is sent to external servers
- **No tracking**: The extension doesn't track your behavior
- **AI processing**: When available, AI runs entirely on-device using Chrome's built-in model

## Troubleshooting

### Extension not loading
- Make sure you ran `npm run build`
- Check that icon files exist in `dist/icons/`
- Try disabling and re-enabling the extension

### Sources not auto-tracking
- Check that "Auto-track sources" is enabled in settings
- The domain might be in your excluded list
- Try manually saving with right-click → "Save to Research Library"

### Conflict detection not working
- AI may not be available on your Chrome version
- Check `chrome://components/` for "Optimization Guide On Device Model"
- Extension falls back to basic rule-based detection

### Highlights not saving
- Make sure you're selecting text on a tracked page
- Try manually tracking the page first
- Check browser console for errors

## Contributing

This is an open-source project. Contributions are welcome!

## Future Enhancements

- [ ] Cloud sync for cross-device access
- [ ] Browser extension for Firefox and Edge
- [ ] Advanced search with filters
- [ ] Source quality scoring
- [ ] Automatic topic clustering
- [ ] Integration with reference managers (Zotero, Mendeley)
- [ ] PDF annotation support
- [ ] Collaboration features

## License

MIT License - feel free to use and modify as needed!

## Support

For issues, questions, or feature requests, please open an issue on the GitHub repository.

---

Built with ❤️ for researchers, students, and curious minds everywhere.

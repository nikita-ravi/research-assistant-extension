# Quick Start Guide

Get your Research Assistant Pro extension up and running in 5 minutes!

## Step 1: Install Dependencies

```bash
cd research-assistant-extension
npm install
```

## Step 2: Generate Icons

1. Open `generate-icons.html` in your browser (double-click the file)
2. Click "Download All" button
3. Save the three PNG files to `public/icons/` folder:
   - `icon16.png`
   - `icon48.png`
   - `icon128.png`

## Step 3: Build the Extension

```bash
npm run build
```

This creates a `dist` folder with your compiled extension.

## Step 4: Load in Chrome

1. Open Chrome
2. Go to `chrome://extensions/`
3. Toggle "Developer mode" ON (top right)
4. Click "Load unpacked"
5. Select the `dist` folder
6. Done! 🎉

## Step 5: Start Using It

### First Time Setup
- Click the extension icon in your toolbar
- The extension will open a welcome page
- Auto-tracking is enabled by default

### Basic Workflow

1. **Browse normally** - Sources are automatically tracked as you research

2. **Highlight important quotes**:
   - Select text on any page
   - Click the blue "Highlight" button that appears
   - Your highlight is saved!

3. **View your library**:
   - Click the extension icon
   - Click "Open Full Library"
   - See all your sources, timeline, and conflicts

4. **Generate citations**:
   - In the popup or library, select a citation style (APA, MLA, etc.)
   - Click "Show Citation" or "Copy Citation"
   - Paste into your paper!

5. **Export bibliography**:
   - In the library, select sources (or export all)
   - Click "Export Bibliography"
   - Choose your citation style
   - Download and use!

## Development Tips

### Live Reload During Development

```bash
npm run dev
```

After making changes:
1. Go to `chrome://extensions/`
2. Click the reload icon on your extension
3. Refresh any pages you're testing on

### Debugging

- **Extension popup**: Right-click the extension icon → "Inspect popup"
- **Background worker**: Go to `chrome://extensions/` → Click "service worker" link
- **Content script**: Open DevTools on any webpage (F12)
- **Dashboard**: Right-click on dashboard page → "Inspect"

### Common Commands

- `npm run build` - Production build
- `npm run dev` - Development build with watch mode
- `npm run preview` - Preview production build

## Features At A Glance

| Feature | How to Use |
|---------|-----------|
| Auto-track sources | Just browse - it's automatic! |
| Save manually | Right-click → "Save to Research Library" |
| Highlight text | Select text → Click highlight button |
| Generate citation | Extension popup → Choose style → Generate |
| View conflicts | Look for red badge → Click for details |
| Search library | Dashboard → Search box at top |
| Timeline view | Dashboard → "Timeline" tab |
| Export data | Dashboard → "Export Bibliography" or "Export JSON" |
| Settings | Extension popup → "Settings" tab |

## Enabling AI Features (Optional)

For the AI conflict detector to work best:

1. Use Chrome Canary, Dev, or Beta channel
2. Go to `chrome://flags/#optimization-guide-on-device-model`
3. Set to "Enabled"
4. Restart Chrome
5. Visit `chrome://components/`
6. Find "Optimization Guide On Device Model" and click "Check for update"

**Note**: AI features are experimental and may not work in all regions. The extension works great even without AI!

## Troubleshooting

### Extension won't load
- Did you run `npm run build`?
- Are icon files in `dist/icons/`?
- Try reloading: `chrome://extensions/` → Reload button

### Sources not saving
- Check settings: Auto-track enabled?
- Domain might be excluded
- Try manual save: Right-click → "Save to Research Library"

### Can't see highlights
- Highlights are saved but not permanently visible on page
- View saved highlights in the library dashboard

### Conflicts not detecting
- AI may not be available (extension still works!)
- Check Chrome version and flags
- Basic rule-based detection always works

## Tips for Best Results

1. **Use tags**: Organize sources by project in the library
2. **Add notes**: Click any source card to add research notes
3. **Regular exports**: Export your bibliography regularly as backup
4. **Review timeline**: Use timeline to track research progress
5. **Check conflicts**: Review flagged conflicts to strengthen your arguments

## Need Help?

- Check the full [README.md](README.md) for detailed documentation
- Look for error messages in the Chrome DevTools console
- Make sure you're using a recent version of Chrome (v120+)

---

Happy researching! 📚✨

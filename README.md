# WinCC OA Part Number Scanner

## Features

✅ Tesseract.js v4  
✅ Simple OCR (numbers and letters)  
✅ WebSocket communication  
✅ WinCC OA integration via dpSet()

## Requirements

- WinCC OA 3.17+
- Node.js 16+
- Camera/webcam

## Quick Start

### 1. Install Dependencies

```bash
cd partnumber-scanner
npm install
```

### 2. Create Data Point in WinCC OA

```ctrl
// In GEDI or via CTRL script
dpCreate("PartNumber", "_TextVar");
```

### 3. Start Application

```bash
npm start
```

### 4. Open Browser

Navigate to: `http://localhost:3009`

## Configuration

Edit `index.js` to change settings:

```javascript
const CONFIG = {
  webPort: 3000,                    // Web server port
  dataPoint: 'System1:PN1.VALUE', // WinCC OA data point
  reconnectInterval: 5000           // Reconnect delay (ms)
};
```

## Usage

1. Click "Start Camera"
2. Allow camera access
3. Position part number in green box
4. Scanner automatically detects and sends to WinCC OA
5. Check console for confirmation

## Supported Formats

- Pure numbers: `123456789`
- Alphanumeric: `ABC123DEF`
- With dashes: `PART-123-456`
- With underscores: `ABC_123`
- With slashes: `123/456/789`

## Tips for Best Results

- **Good lighting** - bright, even
- **High contrast** - dark text on light background
- **Distance** - 15-25cm from camera
- **Stability** - hold steady for 2 seconds
- **Font size** - minimum 14pt

## Troubleshooting

### Camera won't start
- Check browser permissions
- Use HTTPS or localhost
- Try different browser (Chrome recommended)

### Not recognizing text
- Improve lighting
- Increase font size
- Use higher contrast
- Clean camera lens

### Not writing to WinCC OA
- Check data point exists: `dpExists("System1:PN1.VALUE")`
- Verify Manager running: Check Node.js logs
- Test manually: `dpSet("System1:PN1.VALUE:_original.._value", "TEST")`

## Architecture

```
Camera → Tesseract.js OCR → WebSocket → Node.js → dpSet() → WinCC OA
```

## Files

- `index.js` - Node.js server with WinCC OA integration
- `package.json` - Dependencies
- `public/index.html` - Web interface with OCR

## License

MIT

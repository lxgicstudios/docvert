# docvert

Convert documents between formats. PDF, DOCX, HTML, Markdown, TXT. Zero-config CLI tool.

## Installation

```bash
npm install -g @lxgicstudios/docvert
```

Or use directly with npx:

```bash
npx @lxgicstudios/docvert document.docx
```

## Usage

```bash
# Basic conversion (auto-detects output format)
docvert document.docx              # → document.md

# Specify output format
docvert report.pdf -t html         # → report.html
docvert page.html -t md            # → page.md

# Custom output path
docvert input.docx -o output.md

# Batch conversion
docvert *.docx -t md
```

## Supported Formats

| Input | Output |
|-------|--------|
| .docx | .md, .html, .txt |
| .pdf  | .md, .html, .txt |
| .html | .md, .txt |
| .md   | .html, .txt |
| .txt  | .md, .html |

## Options

| Option | Description |
|--------|-------------|
| `-o, --output <file>` | Output file path |
| `-t, --to <format>` | Target format: md, html, txt |
| `-v, --verbose` | Show detailed output |
| `-h, --help` | Show help |

## Programmatic Usage

```javascript
const { convert } = require('@lxgicstudios/docvert');

// Convert DOCX to Markdown
const markdown = await convert('document.docx', 'md');

// Convert PDF to HTML
const html = await convert('report.pdf', 'html');
```

## Examples

### Convert a Word document to Markdown

```bash
docvert meeting-notes.docx
# Output: meeting-notes.md
```

### Convert PDF report to HTML

```bash
docvert quarterly-report.pdf -t html -o report.html
```

### Batch convert all DOCX files in a folder

```bash
docvert docs/*.docx -t md
```

## Why docvert?

- **Zero config** - Works out of the box
- **Fast** - Lazy-loads dependencies
- **Clean output** - Produces readable, well-formatted documents
- **Batch processing** - Convert multiple files at once

---

**Built by [LXGIC Studios](https://lxgicstudios.com)**

🔗 [GitHub](https://github.com/lxgicstudios/docvert) · [Twitter](https://x.com/lxgicstudios)

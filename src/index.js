const fs = require('fs');
const path = require('path');

// Lazy load dependencies for faster startup
let mammoth, TurndownService, marked, pdfParse, htmlToText;

function loadDeps() {
  if (!mammoth) mammoth = require('mammoth');
  if (!TurndownService) TurndownService = require('turndown');
  if (!marked) marked = require('marked');
  if (!pdfParse) pdfParse = require('pdf-parse');
  if (!htmlToText) htmlToText = require('html-to-text');
}

const CONVERTERS = {
  // DOCX converters
  async docxToMd(buffer) {
    loadDeps();
    const result = await mammoth.convertToHtml({ buffer });
    const turndown = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced'
    });
    return turndown.turndown(result.value);
  },

  async docxToHtml(buffer) {
    loadDeps();
    const result = await mammoth.convertToHtml({ buffer });
    return wrapHtml(result.value);
  },

  async docxToTxt(buffer) {
    loadDeps();
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  },

  // PDF converters
  async pdfToMd(buffer) {
    loadDeps();
    const data = await pdfParse(buffer);
    // Basic structure preservation
    return data.text
      .split('\n\n')
      .map(p => p.trim())
      .filter(Boolean)
      .join('\n\n');
  },

  async pdfToHtml(buffer) {
    loadDeps();
    const data = await pdfParse(buffer);
    const paragraphs = data.text
      .split('\n\n')
      .filter(p => p.trim())
      .map(p => `<p>${escapeHtml(p.trim())}</p>`)
      .join('\n');
    return wrapHtml(paragraphs);
  },

  async pdfToTxt(buffer) {
    loadDeps();
    const data = await pdfParse(buffer);
    return data.text;
  },

  // HTML converters
  async htmlToMd(buffer) {
    loadDeps();
    const html = buffer.toString('utf-8');
    const turndown = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced'
    });
    return turndown.turndown(html);
  },

  async htmlToTxt(buffer) {
    loadDeps();
    const html = buffer.toString('utf-8');
    return htmlToText.convert(html, {
      wordwrap: 80,
      preserveNewlines: true
    });
  },

  // Markdown converters
  async mdToHtml(buffer) {
    loadDeps();
    const md = buffer.toString('utf-8');
    const html = marked.parse(md);
    return wrapHtml(html);
  },

  async mdToTxt(buffer) {
    loadDeps();
    const md = buffer.toString('utf-8');
    const html = marked.parse(md);
    return htmlToText.convert(html, { wordwrap: 80 });
  },

  // TXT converters (passthrough mostly)
  async txtToMd(buffer) {
    return buffer.toString('utf-8');
  },

  async txtToHtml(buffer) {
    const text = buffer.toString('utf-8');
    const paragraphs = text
      .split('\n\n')
      .filter(p => p.trim())
      .map(p => `<p>${escapeHtml(p.trim())}</p>`)
      .join('\n');
    return wrapHtml(paragraphs);
  }
};

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapHtml(content) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Converted Document</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; }
    h1, h2, h3 { margin-top: 1.5rem; }
    pre { background: #f4f4f4; padding: 1rem; overflow-x: auto; }
    code { background: #f4f4f4; padding: 0.2rem 0.4rem; border-radius: 3px; }
  </style>
</head>
<body>
${content}
</body>
</html>`;
}

function getExtension(filePath) {
  return path.extname(filePath).toLowerCase().slice(1);
}

function getConverterKey(fromExt, toExt) {
  const fromMap = { htm: 'html', markdown: 'md', text: 'txt' };
  const from = fromMap[fromExt] || fromExt;
  const to = fromMap[toExt] || toExt;
  return `${from}To${to.charAt(0).toUpperCase() + to.slice(1)}`;
}

async function convert(inputPath, targetFormat) {
  const fromExt = getExtension(inputPath);
  const toExt = targetFormat.toLowerCase();

  if (fromExt === toExt) {
    return fs.readFileSync(inputPath);
  }

  const converterKey = getConverterKey(fromExt, toExt);
  const converter = CONVERTERS[converterKey];

  if (!converter) {
    throw new Error(`Conversion not supported: ${fromExt} → ${toExt}`);
  }

  const buffer = fs.readFileSync(inputPath);
  return converter(buffer);
}

function getSupportedFormats() {
  return {
    input: ['docx', 'pdf', 'html', 'htm', 'md', 'txt'],
    output: ['md', 'html', 'txt']
  };
}

module.exports = { convert, getSupportedFormats };

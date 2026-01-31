#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { convert } = require('../src/index');

const args = process.argv.slice(2);

const HELP = `
docvert - Document Format Converter

USAGE
  docvert <input> [options]
  docvert <input> -o <output>
  docvert <input> --to <format>

OPTIONS
  -o, --output <file>   Output file path
  -t, --to <format>     Target format: md, html, txt, json
  -p, --preserve        Preserve original file
  -v, --verbose         Show detailed output
  -h, --help            Show this help

SUPPORTED FORMATS
  Input:  .docx, .pdf, .html, .htm, .md, .txt
  Output: .md, .html, .txt, .json

EXAMPLES
  docvert document.docx                    # Auto-detect, output as markdown
  docvert report.pdf -t html               # PDF to HTML
  docvert page.html -o clean.md            # HTML to Markdown
  docvert *.docx -t md                     # Batch convert all DOCX files

LXGIC Studios | https://lxgicstudios.com
`;

async function main() {
  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    console.log(HELP);
    process.exit(0);
  }

  const options = {
    output: null,
    format: 'md',
    preserve: false,
    verbose: false
  };

  const inputs = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '-o' || arg === '--output') {
      options.output = args[++i];
    } else if (arg === '-t' || arg === '--to') {
      options.format = args[++i];
    } else if (arg === '-p' || arg === '--preserve') {
      options.preserve = true;
    } else if (arg === '-v' || arg === '--verbose') {
      options.verbose = true;
    } else if (!arg.startsWith('-')) {
      inputs.push(arg);
    }
  }

  if (inputs.length === 0) {
    console.error('Error: No input file specified');
    process.exit(1);
  }

  for (const input of inputs) {
    try {
      if (!fs.existsSync(input)) {
        console.error(`Error: File not found: ${input}`);
        continue;
      }

      const outputPath = options.output || 
        input.replace(/\.[^.]+$/, `.${options.format}`);

      if (options.verbose) {
        console.log(`Converting: ${input} → ${outputPath}`);
      }

      const result = await convert(input, options.format);
      
      fs.writeFileSync(outputPath, result);
      console.log(`✓ ${path.basename(input)} → ${path.basename(outputPath)}`);

    } catch (err) {
      console.error(`✗ ${input}: ${err.message}`);
      if (options.verbose) {
        console.error(err.stack);
      }
    }
  }
}

main().catch(err => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});

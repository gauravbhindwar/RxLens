import fs from 'fs';
import path from 'path';
import readline from 'readline';

const transcriptPath = 'C:\\Users\\Gaurav\\.gemini\\antigravity-ide\\brain\\8362d75f-6801-4350-a056-0d838bde0974\\.system_generated\\logs\\transcript_full.jsonl';
const targetDir = 'd:\\workspace\\RxLens\\src';

async function recover() {
  const fileStream = fs.createReadStream(transcriptPath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  // Track latest content for each file to ensure we get the final state
  const fileContents = new Map();

  for await (const line of rl) {
    if (!line.trim()) continue;
    try {
      const step = JSON.parse(line);
      if (step.tool_calls && Array.isArray(step.tool_calls)) {
        for (const tc of step.tool_calls) {
          if (tc.name === 'write_to_file' || tc.name === 'replace_file_content') {
            const args = tc.args;
            if (!args || !args.TargetFile || !args.TargetFile.includes('\\app\\')) continue;
            
            const target = args.TargetFile.replace('\\app\\', '\\src\\app\\');
            if (tc.name === 'write_to_file' && args.CodeContent) {
              const dir = path.dirname(target);
              if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
              // Store latest version
              fileContents.set(target, args.CodeContent);
              console.log(`Recovered write_to_file: ${target}`);
            } else if (tc.name === 'replace_file_content') {
              console.log(`Needs replace: ${target} - Manual check required or apply patch`);
            }
          }
        }
      }
    } catch (e) {
      // ignore parse errors
    }
  }
  
  for (const [file, content] of fileContents.entries()) {
    const dir = path.dirname(file);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, content);
    console.log(`WROTE: ${file}`);
  }
}

recover().catch(console.error);

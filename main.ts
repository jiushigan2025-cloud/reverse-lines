// First to pass: reverse the lines of a file (make.fun)
// Node 22 program: argv[2] = input file path; result -> stdout.
// Lines are separated by U+000A. Every other byte (incl. CR) is preserved
// exactly by operating on the raw Buffer instead of decoded text.
import { readFileSync } from "node:fs";

// Exit quietly when the reader closes the pipe early (e.g. `| head`).
process.stdout.on("error", (err) => {
  if (err.code === "EPIPE") process.exit(0);
  throw err;
});
if (!process.argv[2]) {
  process.stderr.write("usage: node main.ts <input-file>\n");
  process.exit(2);
}
const data = readFileSync(process.argv[2]);

if (data.length > 0) {
  // Collect [start, end) byte ranges for each line (excluding the \n).
  const lines = [];
  let start = 0;
  for (let i = data.indexOf(0x0a); i !== -1; i = data.indexOf(0x0a, start)) {
    lines.push([start, i]);
    start = i + 1;
  }
  // A trailing newline terminates the last line; it does not add an
  // extra empty line. Without a trailing newline, the tail is a line.
  if (start < data.length) lines.push([start, data.length]);

  // Build the output in one pre-sized buffer: reversed lines, each
  // followed by a single newline (so the output ends with a newline).
  const out = Buffer.allocUnsafe(data.length + (data[data.length - 1] === 0x0a ? 0 : 1));
  let pos = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    const [s, e] = lines[i];
    data.copy(out, pos, s, e);
    pos += e - s;
    out[pos++] = 0x0a;
  }
  process.stdout.write(out.subarray(0, pos));
}
// Empty input produces empty output (nothing written).

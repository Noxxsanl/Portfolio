/**
 * A deliberately small C highlighter for the hero's code window — enough for firmware snippets:
 * preprocessor lines, keywords and types, strings, numbers, function calls and comments.
 */

export type TokenKind = "pp" | "kw" | "fn" | "str" | "num" | "com" | "plain";
export type Token = { kind: TokenKind; text: string };

const KEYWORDS = new Set(
  (
    "void float double int char long short unsigned signed bool const static volatile extern struct " +
    "union enum typedef for while do if else switch case default break continue return goto sizeof " +
    "uint8_t uint16_t uint32_t uint64_t int8_t int16_t int32_t int64_t size_t"
  ).split(" "),
);

// Order matters: comment, preprocessor, string/<header>, number, identifier, anything else.
const RULES: [TokenKind | "ident", RegExp][] = [
  ["com", /\/\/.*/y],
  ["pp", /#\s*[a-z]+/y],
  ["str", /"(?:[^"\\]|\\.)*"?|<[\w./]+>/y],
  ["num", /\b(?:0x[\da-f]+|\d+(?:\.\d+)?)[ful]*\b/iy],
  ["ident", /[A-Za-z_]\w*/y],
  ["plain", /\s+|./y],
];

function tokenizeLine(line: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < line.length) {
    for (const [kind, re] of RULES) {
      re.lastIndex = i;
      const m = re.exec(line);
      if (!m || !m[0]) continue;
      let text = m[0];
      let k: TokenKind;
      if (kind === "ident") {
        const callsNext = /^\s*\(/.test(line.slice(i + text.length));
        k = KEYWORDS.has(text) ? "kw" : callsNext ? "fn" : "plain";
      } else if (kind === "str" && text.startsWith("<") && !out.some((t) => t.kind === "pp")) {
        k = "plain"; // a "<" that isn't an #include path is just an operator
        text = "<";
      } else {
        k = kind;
      }
      const last = out[out.length - 1];
      if (last && last.kind === k && k === "plain") last.text += text;
      else out.push({ kind: k, text });
      i += text.length;
      break;
    }
  }
  return out;
}

/** One array of tokens per line of `code`. */
export function highlight(code: string): Token[][] {
  return code.split("\n").map(tokenizeLine);
}

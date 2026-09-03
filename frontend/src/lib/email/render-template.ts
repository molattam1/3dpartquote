// Tiny Mustache subset used by every transactional template.
// Supports: {{var}} (escaped), {{{var}}} or {{&var}} (raw),
// {{#section}}…{{/section}} (loops for arrays, conditional for truthy),
// {{^section}}…{{/section}} (inverted), and dotted paths like {{a.b.c}}.

type Node =
  | { type: "text"; value: string }
  | { type: "var"; name: string; raw: boolean }
  | { type: "section"; name: string; inverted: boolean; children: Node[] };

const TAG_RE = /\{\{(#|\^|\/|&|\{)?\s*([\w.]+|\.)\s*\}?\}\}/g;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isTruthy(v: unknown): boolean {
  if (Array.isArray(v)) return v.length > 0;
  return v != null && v !== false && v !== "" && v !== 0;
}

function lookup(ctx: unknown, stack: unknown[], path: string): unknown {
  if (path === ".") return ctx;
  const parts = path.split(".");
  const head = parts[0];

  let val: unknown;
  let found = false;
  for (const c of [ctx, ...stack]) {
    if (c != null && typeof c === "object" && head in (c as Record<string, unknown>)) {
      val = (c as Record<string, unknown>)[head];
      found = true;
      break;
    }
  }
  if (!found) return undefined;

  for (let i = 1; i < parts.length; i++) {
    if (val == null || typeof val !== "object") return undefined;
    val = (val as Record<string, unknown>)[parts[i]];
  }
  return val;
}

function parse(template: string): Node[] {
  const root: Node[] = [];
  const stack: Node[][] = [root];
  const sections: string[] = [];
  let last = 0;
  let m: RegExpExecArray | null;

  TAG_RE.lastIndex = 0;
  while ((m = TAG_RE.exec(template)) !== null) {
    const before = template.slice(last, m.index);
    if (before) stack[stack.length - 1].push({ type: "text", value: before });

    const sigil = m[1];
    const name = m[2];

    if (sigil === "#" || sigil === "^") {
      const node: Node = { type: "section", name, inverted: sigil === "^", children: [] };
      stack[stack.length - 1].push(node);
      stack.push(node.children);
      sections.push(name);
    } else if (sigil === "/") {
      const expected = sections.pop();
      if (expected !== name) {
        throw new Error(`Mustache: mismatched close {{/${name}}} (expected {{/${expected ?? "?"}}})`);
      }
      stack.pop();
    } else if (sigil === "{" || sigil === "&") {
      stack[stack.length - 1].push({ type: "var", name, raw: true });
    } else {
      stack[stack.length - 1].push({ type: "var", name, raw: false });
    }
    last = TAG_RE.lastIndex;
  }
  const tail = template.slice(last);
  if (tail) stack[stack.length - 1].push({ type: "text", value: tail });
  if (sections.length) {
    throw new Error(`Mustache: unclosed section {{#${sections[sections.length - 1]}}}`);
  }
  return root;
}

function render(nodes: Node[], ctx: unknown, stack: unknown[]): string {
  let out = "";
  for (const node of nodes) {
    if (node.type === "text") {
      out += node.value;
      continue;
    }
    if (node.type === "var") {
      const v = lookup(ctx, stack, node.name);
      const s = v == null ? "" : String(v);
      out += node.raw ? s : escapeHtml(s);
      continue;
    }
    const v = lookup(ctx, stack, node.name);
    if (node.inverted) {
      if (!isTruthy(v)) out += render(node.children, ctx, stack);
    } else if (Array.isArray(v)) {
      for (const item of v) out += render(node.children, item, [ctx, ...stack]);
    } else if (isTruthy(v)) {
      const next = typeof v === "object" && v !== null ? v : ctx;
      out += render(node.children, next, [ctx, ...stack]);
    }
  }
  return out;
}

export function renderMustache(template: string, data: unknown): string {
  return render(parse(template), data, []);
}

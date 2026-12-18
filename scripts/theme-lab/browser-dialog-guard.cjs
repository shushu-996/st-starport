const ts = require('typescript');
const methods = new Set(['alert', 'confirm', 'prompt']);
const globals = new Set(['window', 'self', 'top', 'parent', 'globalThis']);

function unwrap(n) {
  while (ts.isParenthesizedExpression(n) || ts.isNonNullExpression(n) || ts.isAsExpression(n) ||
         ts.isTypeAssertionExpression(n) || ts.isSatisfiesExpression(n)) n = n.expression;
  return n;
}
function keyOf(n) {
  if (ts.isPropertyAccessExpression(n)) return n.name.text;
  if (ts.isElementAccessExpression(n) && ts.isStringLiteralLike(n.argumentExpression)) return n.argumentExpression.text;
  if (ts.isBindingElement(n)) {
    const key = n.propertyName || n.name;
    return ts.isComputedPropertyName(key) ? (ts.isStringLiteralLike(key.expression) ? key.expression.text : undefined) : key.text;
  }
}

// Reuse the inventory's syntax tree. Bind names lazily only for files with a
// possible violation. No import traversal and no DOM lib are needed here.
function browserDialogGuard(ast) {
  let checker;
  function declaration(id) {
    if (!checker) {
      const options = { allowJs: true, noResolve: true, noLib: true, types: [], target: ts.ScriptTarget.Latest };
      const host = ts.createCompilerHost(options);
      host.getSourceFile = () => ast;
      checker = ts.createProgram([ast.fileName], options, host).getTypeChecker();
    }
    const sym = checker.getSymbolAtLocation(id);
    return sym?.valueDeclaration || sym?.declarations?.[0];
  }
  function globalObject(expression, seen = new Set()) {
    const n = unwrap(expression);
    if (ts.isIdentifier(n)) {
      const def = declaration(n);
      if (!def) return globals.has(n.text);
      if (!ts.isVariableDeclaration(def) || !def.initializer || seen.has(def)) return false;
      seen.add(def);
      return globalObject(def.initializer, seen);
    }
    if (ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) {
      const key = keyOf(n), owner = unwrap(n.expression);
      if (key === 'defaultView' && ts.isIdentifier(owner) && owner.text === 'document' && !declaration(owner)) return true;
      return globals.has(key) && globalObject(owner, seen);
    }
    return false;
  }
  return function inspect(n) {
    if (ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) {
      const key = keyOf(n);
      if (methods.has(key) && globalObject(n.expression)) return key;
    } else if (ts.isBindingElement(n) && ts.isObjectBindingPattern(n.parent)) {
      const init = n.parent.parent.initializer, key = keyOf(n);
      if (init && methods.has(key) && globalObject(init)) return key;
    } else if (ts.isCallExpression(n) && n.arguments.length >= 2 && keyOf(n.expression) === 'get') {
      const [owner, key] = n.arguments, reflect = unwrap(n.expression.expression);
      if (ts.isStringLiteralLike(key) && methods.has(key.text) && ts.isIdentifier(reflect) &&
          reflect.text === 'Reflect' && !declaration(reflect) && globalObject(owner)) return key.text;
    } else if (ts.isIdentifier(n) && methods.has(n.text)) {
      let ref = n;
      while (ts.isParenthesizedExpression(ref.parent) || ts.isNonNullExpression(ref.parent) ||
             ts.isAsExpression(ref.parent) || ts.isSatisfiesExpression(ref.parent)) ref = ref.parent;
      const parent = ref.parent;
      const use = (ts.isCallExpression(parent) && (parent.expression === ref || parent.arguments.includes(ref))) ||
        (ts.isVariableDeclaration(parent) && parent.initializer === ref) ||
        (ts.isBinaryExpression(parent) && parent.right === ref) ||
        (ts.isPropertyAssignment(parent) && parent.initializer === ref) ||
        (ts.isPropertyAccessExpression(parent) && parent.expression === ref && /^(call|apply|bind)$/.test(parent.name.text));
      if (use && !declaration(n)) return n.text;
    }
  };
}
module.exports = { browserDialogGuard };

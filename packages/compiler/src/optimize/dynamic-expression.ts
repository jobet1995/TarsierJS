// Conservative static/dynamic expression classification.
import ts from 'typescript';

function unwrap(node: ts.Node): ts.Node {
  let current = node;
  while (
    ts.isParenthesizedExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isTypeAssertionExpression(current) ||
    ts.isNonNullExpression(current) ||
    ts.isSatisfiesExpression(current)
  ) {
    current = current.expression;
  }
  return current;
}

function isStaticNode(node: ts.Node): boolean {
  const current = unwrap(node);

  if (
    ts.isStringLiteral(current) ||
    ts.isNumericLiteral(current) ||
    ts.isNoSubstitutionTemplateLiteral(current) ||
    ts.isBigIntLiteral(current) ||
    current.kind === ts.SyntaxKind.TrueKeyword ||
    current.kind === ts.SyntaxKind.FalseKeyword ||
    current.kind === ts.SyntaxKind.NullKeyword
  ) {
    return true;
  }

  if (ts.isIdentifier(current)) {
    return current.text === 'undefined';
  }

  if (ts.isPrefixUnaryExpression(current)) {
    const operator = current.operator;
    if (
      operator === ts.SyntaxKind.MinusToken ||
      operator === ts.SyntaxKind.PlusToken ||
      operator === ts.SyntaxKind.TildeToken ||
      operator === ts.SyntaxKind.ExclamationToken
    ) {
      return isStaticNode(current.operand);
    }
    return false;
  }

  if (ts.isBinaryExpression(current)) {
    return isStaticNode(current.left) && isStaticNode(current.right);
  }

  if (ts.isConditionalExpression(current)) {
    return (
      isStaticNode(current.condition) &&
      isStaticNode(current.whenTrue) &&
      isStaticNode(current.whenFalse)
    );
  }

  if (ts.isArrayLiteralExpression(current)) {
    return current.elements.every((element) =>
      ts.isSpreadElement(element) ? isStaticNode(element.expression) : isStaticNode(element),
    );
  }

  if (ts.isObjectLiteralExpression(current)) {
    return current.properties.every((property) => {
      if (ts.isPropertyAssignment(property)) return isStaticNode(property.initializer);
      if (ts.isSpreadAssignment(property)) return isStaticNode(property.expression);
      if (ts.isShorthandPropertyAssignment(property)) return isStaticNode(property.name);
      return false;
    });
  }

  if (ts.isTemplateExpression(current)) {
    return current.templateSpans.every((span) => isStaticNode(span.expression));
  }

  return false;
}

/**
 * Returns whether `node` is a dynamic expression that must stay reactive.
 * Static literals, literal-only arrays/objects/templates, and literal-only
 * operators return `false`; calls, member access, conditionals depending on
 * runtime values, and unknown nodes stay conservatively dynamic (`true`).
 */
export function isDynamicExpression(node: ts.Node): boolean {
  return !isStaticNode(node);
}

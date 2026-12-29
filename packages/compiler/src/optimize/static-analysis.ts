// Static JSX subtree analysis.
import ts from 'typescript';
import { isDynamicExpression } from './dynamic-expression.js';

/** Summary produced by static analysis of a source file. */
export interface StaticAnalysisResult {
  /** Number of JSX nodes that can be hoisted as static templates. */
  readonly staticNodeCount: number;
  /** Number of JSX nodes that depend on dynamic expressions. */
  readonly dynamicNodeCount: number;
}

function isIntrinsicTagName(tagName: ts.JsxTagNameExpression): boolean {
  if (ts.isIdentifier(tagName)) {
    return /^[a-z]/.test(tagName.text);
  }
  if (ts.isJsxNamespacedName(tagName)) {
    return /^[a-z]/.test(tagName.namespace.text);
  }
  return false;
}

function isStaticAttribute(attribute: ts.JsxAttributeLike): boolean {
  if (ts.isJsxSpreadAttribute(attribute)) return false;
  const initializer = attribute.initializer;
  if (initializer === undefined) return true;
  if (ts.isStringLiteral(initializer)) return true;
  if (ts.isJsxExpression(initializer)) {
    const expression = initializer.expression;
    if (expression === undefined) return true;
    if (
      ts.isJsxElement(expression) ||
      ts.isJsxSelfClosingElement(expression) ||
      ts.isJsxFragment(expression)
    ) {
      return isStaticJsxNode(expression);
    }
    return !isDynamicExpression(expression);
  }
  return false;
}

function isStaticChildren(children: readonly ts.JsxChild[]): boolean {
  for (const child of children) {
    if (ts.isJsxText(child)) continue;
    if (ts.isJsxExpression(child)) {
      const expression = child.expression;
      if (expression === undefined) continue;
      if (
        ts.isJsxElement(expression) ||
        ts.isJsxSelfClosingElement(expression) ||
        ts.isJsxFragment(expression)
      ) {
        if (!isStaticJsxNode(expression)) return false;
      } else if (isDynamicExpression(expression)) {
        return false;
      }
      continue;
    }
    if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child) || ts.isJsxFragment(child)) {
      if (!isStaticJsxNode(child)) return false;
      continue;
    }
    return false;
  }
  return true;
}

function isStaticJsxNode(node: ts.JsxElement | ts.JsxSelfClosingElement | ts.JsxFragment): boolean {
  if (ts.isJsxFragment(node)) {
    return isStaticChildren(node.children);
  }
  if (ts.isJsxSelfClosingElement(node)) {
    return isIntrinsicTagName(node.tagName) && node.attributes.properties.every(isStaticAttribute);
  }
  return (
    isIntrinsicTagName(node.openingElement.tagName) &&
    node.openingElement.attributes.properties.every(isStaticAttribute) &&
    isStaticChildren(node.children)
  );
}

/** Analyses JSX subtrees in `sourceFile` for static/dynamic regions. */
export function analyzeStaticJsx(sourceFile: ts.SourceFile): StaticAnalysisResult {
  let staticNodeCount = 0;
  let dynamicNodeCount = 0;

  const visit = (node: ts.Node): void => {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) {
      if (isStaticJsxNode(node)) staticNodeCount += 1;
      else dynamicNodeCount += 1;
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return { staticNodeCount, dynamicNodeCount };
}

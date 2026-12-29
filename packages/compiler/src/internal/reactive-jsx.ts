// Fine-grained reactive JSX transform.
//
// Dynamic expressions inside intrinsic JSX are wrapped in thunks so the DOM
// renderer can bind each attribute/child to its own reactive effect instead of
// re-running the whole component function (which would recreate local state).
import ts from 'typescript';
import { isDynamicExpression } from '../optimize/dynamic-expression.js';

function isIntrinsicTagName(tagName: ts.JsxTagNameExpression): boolean {
  if (ts.isIdentifier(tagName)) return /^[a-z]/.test(tagName.text);
  if (ts.isJsxNamespacedName(tagName)) return /^[a-z]/.test(tagName.namespace.text);
  return false;
}

function isDynamicAttribute(name: ts.JsxAttributeName): boolean {
  if (!ts.isIdentifier(name)) return true;
  const text = name.text;
  if (text === 'ref' || text === 'key') return false;
  if (text.length > 2 && text.startsWith('on')) {
    const code = text.charCodeAt(2);
    if (code >= 65 && code <= 90) return false;
  }
  return true;
}

function isJsxExpressionValue(
  node: ts.Node,
): node is ts.JsxElement | ts.JsxSelfClosingElement | ts.JsxFragment {
  return ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node);
}

export function createReactiveJsxTransformer(): ts.TransformerFactory<ts.SourceFile> {
  return (context) => {
    const { factory } = context;

    const makeThunk = (expression: ts.Expression): ts.ArrowFunction =>
      factory.createArrowFunction(
        undefined,
        undefined,
        [],
        undefined,
        factory.createToken(ts.SyntaxKind.EqualsGreaterThanToken),
        expression,
      );

    const transformAttributes = (
      attributes: ts.JsxAttributes,
      wrapDynamic: boolean,
    ): ts.JsxAttributes => {
      const properties = attributes.properties.map((property) => {
        if (ts.isJsxSpreadAttribute(property)) {
          return factory.updateJsxSpreadAttribute(
            property,
            ts.visitNode(property.expression, visit) as ts.Expression,
          );
        }

        const initializer = property.initializer;
        if (initializer === undefined) return property;

        if (ts.isJsxExpression(initializer)) {
          const expression = initializer.expression;
          if (expression === undefined) return property;
          const visited = ts.visitNode(expression, visit) as ts.Expression;
          const shouldWrap =
            wrapDynamic &&
            isDynamicAttribute(property.name) &&
            !isJsxExpressionValue(expression) &&
            isDynamicExpression(expression);
          return factory.updateJsxAttribute(
            property,
            property.name,
            factory.updateJsxExpression(initializer, shouldWrap ? makeThunk(visited) : visited),
          );
        }

        return factory.updateJsxAttribute(
          property,
          property.name,
          ts.visitNode(initializer, visit) as ts.JsxAttributeValue,
        );
      });
      return factory.createJsxAttributes(properties);
    };

    const transformChildren = (
      children: readonly ts.JsxChild[],
      wrapDynamic: boolean,
    ): ts.NodeArray<ts.JsxChild> => {
      const next = children.map((child) => {
        if (ts.isJsxText(child)) return child;
        if (ts.isJsxExpression(child)) {
          const expression = child.expression;
          if (expression === undefined) return child;
          const visited = ts.visitNode(expression, visit) as ts.Expression;
          const shouldWrap =
            wrapDynamic && !isJsxExpressionValue(expression) && isDynamicExpression(expression);
          return factory.updateJsxExpression(child, shouldWrap ? makeThunk(visited) : visited);
        }
        if (isJsxExpressionValue(child)) {
          return ts.visitNode(child, visit) as ts.JsxChild;
        }
        return ts.visitNode(child, visit) as ts.JsxChild;
      });
      return factory.createNodeArray(next);
    };

    const visit: ts.Visitor = (node) => {
      if (ts.isJsxElement(node)) {
        const intrinsic = isIntrinsicTagName(node.openingElement.tagName);
        const opening = factory.updateJsxOpeningElement(
          node.openingElement,
          node.openingElement.tagName,
          node.openingElement.typeArguments,
          transformAttributes(node.openingElement.attributes, intrinsic),
        );
        const children = transformChildren(node.children, intrinsic);
        const closing = factory.updateJsxClosingElement(
          node.closingElement,
          node.closingElement.tagName,
        );
        return factory.updateJsxElement(node, opening, children, closing);
      }

      if (ts.isJsxSelfClosingElement(node)) {
        const intrinsic = isIntrinsicTagName(node.tagName);
        return factory.updateJsxSelfClosingElement(
          node,
          node.tagName,
          node.typeArguments,
          transformAttributes(node.attributes, intrinsic),
        );
      }

      if (ts.isJsxFragment(node)) {
        return factory.updateJsxFragment(
          node,
          node.openingFragment,
          transformChildren(node.children, true),
          node.closingFragment,
        );
      }

      return ts.visitEachChild(node, visit, context);
    };

    return (sourceFile) => ts.visitNode(sourceFile, visit) as ts.SourceFile;
  };
}

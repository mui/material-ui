/**
 * Wraps an expression in an object literal so that properties can be added to it.
 * Object literals are returned as they are.
 *
 * @param {import('jscodeshift')} j
 * @param {import('ast-types/gen/kinds').ExpressionKind} expression
 *
 * @example slotProps => { ...slotProps }
 */
export default function toObjectExpression(j, expression) {
  return expression.type === 'ObjectExpression'
    ? expression
    : j.objectExpression([j.spreadElement(expression)]);
}

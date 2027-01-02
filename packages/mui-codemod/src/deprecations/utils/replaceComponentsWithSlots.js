import findComponentJSX from '../../util/findComponentJSX';
import findComponentDefaultProps from '../../util/findComponentDefaultProps';
import assignObject from '../../util/assignObject';
import appendAttribute from '../../util/appendAttribute';

function componentsKeyToSlotsKey(str) {
  return str[0].toLowerCase() + str.slice(1);
}

/**
 * Name of a property like `root` or `'root'`, and `undefined` for any other key or a spread.
 */
function getKeyName({ key, computed }) {
  const name = key?.type === 'Identifier' ? key.name : key?.value;
  return !computed && /^[a-z_$][\w$]*$/i.test(name) ? name : undefined;
}

/**
 * Whether all keys of an object are known, so that it can be merged key by key.
 */
function hasKnownKeys(node) {
  return (
    node.type === 'ObjectExpression' &&
    node.properties.every((prop) => getKeyName(prop) !== undefined)
  );
}

/**
 * Merges two expressions into one object. Like in the components, the second one has priority.
 * With `mergeValues`, the values of keys in both objects are merged as well.
 */
function mergeObjects(j, first, second, mergeValues) {
  const getProperties = (node) =>
    node.type === 'ObjectExpression' ? node.properties : [j.spreadElement(node)];
  const firstProperties = getProperties(first);
  const secondProperties = getProperties(second);
  const findKey = (properties, prop) => {
    const name = getKeyName(prop);
    return name !== undefined && properties.find((other) => getKeyName(other) === name);
  };

  return j.objectExpression([
    ...firstProperties.filter((prop) => !findKey(secondProperties, prop)),
    ...secondProperties.map((prop) => {
      const firstProp = mergeValues && findKey(firstProperties, prop);
      return firstProp
        ? j.objectProperty(
            prop.key,
            j.objectExpression([j.spreadElement(firstProp.value), j.spreadElement(prop.value)]),
          )
        : prop;
    }),
  ]);
}

function componentsToSlots(j, components) {
  return j.objectExpression(
    components.properties.map((prop) =>
      j.objectProperty(j.identifier(componentsKeyToSlotsKey(getKeyName(prop))), prop.value),
    ),
  );
}

function replaceJsxComponentsProp(j, elementPath) {
  const element = elementPath.node;
  const index = element.openingElement.attributes.findIndex(
    (attr) => attr.type === 'JSXAttribute' && attr.name.name === 'components',
  );
  // the keys change from PascalCase to camelCase, so they must be known
  if (index !== -1 && hasKnownKeys(element.openingElement.attributes[index].value.expression)) {
    const removed = element.openingElement.attributes.splice(index, 1);
    const camelCaseComponents = removed[0].value.expression.properties.reduce((acc, prop) => {
      return { ...acc, [componentsKeyToSlotsKey(getKeyName(prop))]: prop.value };
    }, {});
    let hasNode = false;
    element.openingElement.attributes.forEach((attr) => {
      if (attr.name?.name === 'slots') {
        hasNode = true;
        if (!hasKnownKeys(attr.value.expression)) {
          attr.value.expression = mergeObjects(
            j,
            componentsToSlots(j, removed[0].value.expression),
            attr.value.expression,
          );
          return;
        }
        const slots = attr.value.expression.properties.reduce((acc, prop) => {
          return { ...acc, [getKeyName(prop)]: prop.value };
        }, {});
        Object.entries(camelCaseComponents).forEach(([slot, value]) => {
          if (!slots[slot]) {
            assignObject(j, {
              target: attr,
              key: slot,
              expression: value,
            });
          }
        });
      }
    });
    if (!hasNode) {
      appendAttribute(j, {
        target: element,
        attributeName: 'slots',
        expression: j.objectExpression(
          Object.entries(camelCaseComponents).map(([slot, value]) => {
            return j.objectProperty(j.identifier(slot), value);
          }),
        ),
      });
    }
  }
}

function replaceJsxComponentsPropsProp(j, element) {
  const index = element.openingElement.attributes.findIndex(
    (attr) => attr.type === 'JSXAttribute' && attr.name.name === 'componentsProps',
  );
  if (index !== -1) {
    const removed = element.openingElement.attributes.splice(index, 1);
    let hasNode = false;
    element.openingElement.attributes.forEach((attr) => {
      if (attr.name?.name === 'slotProps') {
        hasNode = true;
        if (!hasKnownKeys(removed[0].value.expression) || !hasKnownKeys(attr.value.expression)) {
          attr.value.expression = mergeObjects(
            j,
            removed[0].value.expression,
            attr.value.expression,
            true,
          );
          return;
        }
        const slotProps = attr.value.expression.properties.reduce((acc, prop) => {
          return { ...acc, [getKeyName(prop)]: prop.value };
        }, {});
        removed[0].value.expression.properties.forEach((prop) => {
          if (!slotProps[getKeyName(prop)]) {
            assignObject(j, {
              target: attr,
              key: getKeyName(prop),
              expression: prop.value,
            });
          } else {
            attr.value.expression.properties = attr.value.expression.properties.filter(
              (p) => getKeyName(p) !== getKeyName(prop),
            );

            assignObject(j, {
              target: attr,
              key: getKeyName(prop),
              expression: j.objectExpression([
                j.spreadElement(prop.value),
                j.spreadElement(slotProps[getKeyName(prop)]),
              ]),
            });
          }
        });
      }
    });
    if (!hasNode) {
      appendAttribute(j, {
        target: element,
        attributeName: 'slotProps',
        expression: removed[0].value.expression,
      });
    }
  }
}

function replaceDefaultPropsComponentsProp(j, defaultPropsPathCollection) {
  defaultPropsPathCollection
    .find(j.ObjectProperty, { key: { name: 'components' } })
    .filter((path) => hasKnownKeys(path.value.value))
    .forEach((path) => {
      const { properties: defaultPropsProperties } = path.parent.value;

      const components = path.value.value.properties.reduce((acc, prop) => {
        return { ...acc, [componentsKeyToSlotsKey(getKeyName(prop))]: prop.value };
      }, {});

      const existingSlots = defaultPropsProperties.find((prop) => prop.key?.name === 'slots');
      if (existingSlots && !hasKnownKeys(existingSlots.value)) {
        existingSlots.value = mergeObjects(
          j,
          componentsToSlots(j, path.value.value),
          existingSlots.value,
        );
        path.prune();
        return;
      }

      const slots = existingSlots
        ? existingSlots.value.properties.reduce((acc, prop) => {
            return { ...acc, [getKeyName(prop)]: prop.value };
          }, {})
        : {};

      const updatedSlots = j.objectExpression(
        Object.entries({ ...components, ...slots }).map(([slot, value]) => {
          return j.objectProperty(j.identifier(slot), value);
        }),
      );

      if (existingSlots) {
        existingSlots.value = updatedSlots;
      } else {
        defaultPropsProperties.push(j.property('init', j.identifier('slots'), updatedSlots));
      }

      path.prune();
    });
}

function replaceDefaultPropsComponentsPropsProp(j, defaultPropsPathCollection) {
  defaultPropsPathCollection
    .find(j.ObjectProperty, { key: { name: 'componentsProps' } })
    .forEach((path) => {
      const { properties: defaultPropsProperties } = path.parent.value;

      const existingSlots = defaultPropsProperties.find((prop) => prop.key?.name === 'slotProps');
      if (
        !hasKnownKeys(path.value.value) ||
        (existingSlots && !hasKnownKeys(existingSlots.value))
      ) {
        if (existingSlots) {
          existingSlots.value = mergeObjects(j, path.value.value, existingSlots.value, true);
          path.prune();
        } else {
          path.value.key = j.identifier('slotProps');
        }
        return;
      }

      const components = path.value.value.properties.reduce((acc, prop) => {
        return { ...acc, [getKeyName(prop)]: prop.value };
      }, {});

      const slots = existingSlots
        ? existingSlots.value.properties.reduce((acc, prop) => {
            return {
              ...acc,
              [getKeyName(prop)]: components[getKeyName(prop)]
                ? j.objectExpression([
                    j.spreadElement(components[getKeyName(prop)]),
                    j.spreadElement(prop.value),
                  ])
                : prop.value,
            };
          }, {})
        : {};

      const updatedSlots = j.objectExpression(
        Object.entries({ ...components, ...slots }).map(([slot, value]) => {
          return j.objectProperty(j.identifier(slot), value);
        }),
      );

      if (existingSlots) {
        existingSlots.value = updatedSlots;
      } else {
        defaultPropsProperties.push(j.property('init', j.identifier('slotProps'), updatedSlots));
      }

      path.prune();
    });
}

/**
 * Replaces components and componentsProps props with slots and slotProps.
 * Handles local object and variable declaration.
 * If the slots prop exists, it will add the components to the slots.
 * If there are duplicated values, the slots values will be used.
 *
 * @param {import('jscodeshift')} j
 * @param {{ element: import('jscodeshift').JSXElement, packageName?: string }} options
 *
 * @example <Component componentsProps={{ root: { 'testid': 'root-id'} }} /> => <Component slotProps={{ root: { 'testid': 'root-id'} }} />
 */
export default function replaceComponentsWithSlots(j, options) {
  findComponentJSX(j, options, (elementPath) => {
    replaceJsxComponentsProp(j, elementPath);
    replaceJsxComponentsPropsProp(j, elementPath.node);
  });

  const defaultPropsPathCollection = findComponentDefaultProps(j, options);

  replaceDefaultPropsComponentsProp(j, defaultPropsPathCollection);
  replaceDefaultPropsComponentsPropsProp(j, defaultPropsPathCollection);
}

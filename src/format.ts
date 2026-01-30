import type { MessageEntity } from 'typegram';
import { DEFAULT_OPTIONS } from './constants';
import { Options } from './types';
import { renderNode } from './renderNode';

type Node = {
  entity: MessageEntity;
  children: Node[];
};

export const format = (
  text: string,
  entities: MessageEntity[] = [],
  options: Options = DEFAULT_OPTIONS,
) => {
  if (!entities?.length) {
    return { text, entities };
  }

  const formatters = {
    ...DEFAULT_OPTIONS.formatters,
    ...options.formatters,
  };

  const startFrom = options.startFrom ?? DEFAULT_OPTIONS.startFrom ?? 0;
  const prefix = text.substring(0, startFrom);
  const partialText = text.substring(startFrom);
  const unchangedEntities: MessageEntity[] = [];
  const roots: Node[] = [];
  const stack: Node[] = [];

  for (const entity of entities) {
    if (entity.offset < startFrom) {
      unchangedEntities.push(entity);
      continue;
    }

    const node: Node = {
      entity: {
        ...entity,
        offset: entity.offset - startFrom,
      },
      children: [],
    };

    while (stack.length > 0) {
      const top = stack[stack.length - 1];

      if (!top) {
        break;
      }

      if (top.entity.offset + top.entity.length > node.entity.offset) {
        break;
      }

      stack.pop();
    }
    if (stack.length > 0) {
      const stackitem = stack[stack.length - 1];

      if (stackitem) {
        stackitem.children.push(node);
      }
    } else {
      roots.push(node);
    }

    stack.push(node);
  }

  const parts: string[] = [prefix];
  let currentPosition = prefix.length;
  const updatedEntities: MessageEntity[] = [];
  let sourcePosition = 0;

  if (roots.length > 0) {
    roots.sort((a, b) => a.entity.offset - b.entity.offset);

    for (const root of roots) {
      const plain = partialText.substring(sourcePosition, root.entity.offset);

      parts.push(plain);
      currentPosition += plain.length;

      const nodeResult = renderNode({
        node: root,
        parts,
        formatters,
        partialText,
        currentPosition,
        text,
        entries: updatedEntities,
      });

      currentPosition = nodeResult.currentPosition;
      sourcePosition = root.entity.offset + root.entity.length;
    }

    const lastPlain = partialText.substring(sourcePosition);

    parts.push(lastPlain);
    currentPosition += lastPlain.length;
  } else {
    parts.push(partialText);
  }

  const newEntities = [...unchangedEntities, ...updatedEntities];

  newEntities.sort((a, b) => a.offset - b.offset);

  return {
    text: parts.join(''),
    entities: newEntities,
  };
};

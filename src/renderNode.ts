import { MessageEntity } from 'typegram';
import { FormatterFn, FormattersDict, Node } from './types';
import { defaultFormatter } from './formatters';

export const renderNode = ({
  node,
  parts,
  formatters,
  partialText,
  currentPosition,
  text,
  entries,
}: {
  node: Node;
  parts: string[];
  formatters: FormattersDict;
  partialText: string;
  currentPosition: number;
  text: string;
  entries: MessageEntity[];
}) => {
  const formatter = (formatters[node.entity.type] ||
    defaultFormatter) as FormatterFn<MessageEntity>;
  const originalOffset = node.entity.offset;
  const originalLength = originalOffset + node.entity.length;
  const rawText = partialText.substring(originalOffset, originalLength);
  const formatted = formatter(rawText, node.entity, text);

  parts.push(formatted.before);
  currentPosition += formatted.before.length;

  const nodeOffset = currentPosition;
  let nodeLength = 0;

  const sortedChildren = node.children
    .slice()
    .sort((a, b) => a.entity.offset - b.entity.offset);

  let substringOffset = originalOffset;

  for (const child of sortedChildren) {
    const plain = partialText.substring(substringOffset, child.entity.offset);
    parts.push(plain);
    currentPosition += plain.length;
    nodeLength += plain.length;

    const nodeResult = renderNode({
      node: child,
      parts,
      formatters,
      partialText,
      currentPosition,
      text,
      entries,
    });

    nodeLength += nodeResult.length;
    currentPosition = nodeResult.currentPosition;
    substringOffset = child.entity.offset + child.entity.length;
  }

  const trailing = partialText.substring(substringOffset, originalLength);

  if (node.children.length === 0) {
    parts.push(formatted.text);
    currentPosition += formatted.text.length;
    nodeLength = formatted.text.length;
  } else {
    parts.push(trailing);
    currentPosition += trailing.length;
    nodeLength += trailing.length;

    if (formatted.text.length !== rawText.length) {
      console.warn(
        `Formatter for ${node.entity.type} changed text length but has children. Change ignored`,
      );
    }
  }

  parts.push(formatted.after);
  currentPosition += formatted.after.length;
  entries.push({
    ...node.entity,
    offset: nodeOffset,
    length: nodeLength,
  });

  return {
    entity: node.entity,
    length: nodeLength,
    offset: nodeOffset,
    currentPosition,
  };
};

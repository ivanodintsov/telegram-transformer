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
  const nodeOffset = currentPosition;
  let nodeLength = 0;

  currentPosition += formatted.before.length;

  parts.push(formatted.before);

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

  if (node.children.length === 0) {
    parts.push(formatted.text);

    currentPosition += formatted.text.length;
    nodeLength =
      formatted.before.length + formatted.text.length + formatted.after.length;
  } else {
    const trailing = partialText.substring(substringOffset, originalLength);

    parts.push(trailing);

    currentPosition += trailing.length;
    nodeLength +=
      formatted.before.length + trailing.length + formatted.after.length;

    // if (formatted.text.length !== rawText.length) {
    //   console.warn(
    //     `Formatter for ${node.entity.type} changed text length but has children. Change ignored`,
    //   );
    // }
  }

  currentPosition += formatted.after.length;

  parts.push(formatted.after);
  entries.push({
    ...node.entity,
    offset: nodeOffset,
    length: nodeLength,
  });

  return {
    entity: {
      ...node.entity,
      offset: nodeOffset,
      length: nodeLength,
    },
    length: nodeLength,
    offset: nodeOffset,
    currentPosition,
  };
};

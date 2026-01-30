import type { MessageEntity } from 'typegram';

export type FormatterFn<
  T extends MessageEntity.AbstractMessageEntity = MessageEntity,
> = (
  entityText: string,
  entity: T,
  text: string,
) => { text: string; before: string; after: string };

type EntityByType = {
  [T in MessageEntity as T['type']]: T;
};

export type FormattersDict = {
  [T in keyof EntityByType]: FormatterFn<EntityByType[T]>;
};

export type Options = { formatters?: FormattersDict; startFrom?: number };

export type Node = {
  entity: MessageEntity;
  children: Node[];
};

import { MessageEntity } from 'typegram';

export const sortEntities = (entities: MessageEntity[]) => {
  return entities
    .slice()
    .sort((a, b) => a.offset - b.offset || b.length - a.length);
};

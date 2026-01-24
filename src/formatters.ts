import type { MessageEntity } from 'typegram';
import { FormatterFn, FormattersDict } from './types';

export const abstractDefaultFormatter: FormatterFn<
  MessageEntity.AbstractMessageEntity
> = (entityText, entity, text) => {
  const before = '';
  const after = '';

  return {
    before,
    after,
    text: entityText,
  };
};

export const defaultFormatter: FormatterFn<
  MessageEntity.CommonMessageEntity
> = (entityText, entity, text) => {
  return abstractDefaultFormatter(entityText, entity, text);
};

export const defaultTextMentaionFormatter: FormatterFn<
  MessageEntity.TextMentionMessageEntity
> = (entityText, entity, text) => {
  const lastName = entity.user.last_name ? ` ${entity.user.last_name}` : '';

  return abstractDefaultFormatter(
    `${entity.user.first_name}${lastName}`,
    entity,
    text,
  );
};

export const defaultTextLinkFormatter: FormatterFn<
  MessageEntity.TextLinkMessageEntity
> = (entityText, entity, text) => {
  return abstractDefaultFormatter(entityText, entity, text);
};

export const defaultPreFormatter: FormatterFn<
  MessageEntity.PreMessageEntity
> = (entityText, entity, text) => {
  return abstractDefaultFormatter(entityText, entity, text);
};

export const defaultCustomEmojiFormatter: FormatterFn<
  MessageEntity.CustomEmojiMessageEntity
> = (entityText, entity, text) => {
  return abstractDefaultFormatter(entityText, entity, text);
};

export const formatters: FormattersDict = {
  mention: defaultFormatter,
  hashtag: defaultFormatter,
  cashtag: defaultFormatter,
  bot_command: defaultFormatter,
  url: defaultFormatter,
  email: defaultFormatter,
  phone_number: defaultFormatter,
  bold: defaultFormatter,
  italic: defaultFormatter,
  underline: defaultFormatter,
  strikethrough: defaultFormatter,
  spoiler: defaultFormatter,
  code: defaultFormatter,
  pre: defaultPreFormatter,
  text_link: defaultTextLinkFormatter,
  text_mention: defaultTextMentaionFormatter,
  custom_emoji: defaultCustomEmojiFormatter,
};

export const htmlFormatters: FormattersDict = {
  ...formatters,
  mention: (entityText, entity, text) => {
    const before = `<a href='https://t.me/${entityText.substring(1)}'>`;
    const after = '</a>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  hashtag: (entityText, entity, text) => {
    const before = `<a href='${entityText}'>`;
    const after = '</a>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  url: (entityText, entity, text) => {
    const url = entityText.startsWith('http')
      ? entityText
      : `http://${entityText}`;

    const before = `<a href='${url}'>`;
    const after = '</a>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  email: (entityText, entity, text) => {
    const before = `<a href='mailto:${entityText}'>`;
    const after = '</a>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  phone_number: (entityText, entity, text) => {
    const before = `<a href='tel:${entityText}'>`;
    const after = '</a>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  spoiler: (entityText, entity, text) => {
    const before = `<span class='spoiler-hover'>`;
    const after = '</span>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  text_link: (entityText, entity, text) => {
    const before = `<a href='${entity.url}'>`;
    const after = '</a>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  bold: (entityText, entity, text) => {
    const before = `<strong>`;
    const after = '</strong>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  italic: (entityText, entity, text) => {
    const before = `<i>`;
    const after = '</i>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  underline: (entityText, entity, text) => {
    const before = `<u>`;
    const after = '</u>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  strikethrough: (entityText, entity, text) => {
    const before = `<strike>`;
    const after = '</strike>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  pre: (entityText, entity, text) => {
    const before = `<pre>`;
    const after = '</pre>';

    return {
      before,
      after,
      text: entityText,
    };
  },
  text_mention: (entityText, entity, text) => {
    const lastName = entity.user.last_name ? ` ${entity.user.last_name}` : '';
    const before = `<span>`;
    const after = '</span>';

    return {
      before,
      after,
      text: `${entityText}: ${entity.user.first_name}${lastName} | <b>ID:${entity.user.id}</b>`,
    };
  },
  custom_emoji: (entityText, entity, text) => {
    const before = `<span>`;
    const after = '</span>';

    return {
      before,
      after,
      text: `${entityText} | <b>EMOJI ID:${entity.custom_emoji_id}</b>`,
    };
  },
};

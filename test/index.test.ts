import { describe, it, expect } from 'vitest';
import { format, htmlFormatters, FormattersDict, formatters } from '../src';
import type { MessageEntity } from 'typegram';

const testFormatters: FormattersDict = {
  ...htmlFormatters,
  bold: (entityText: string) => ({
    before: '<strong>',
    text: entityText,
    after: '</strong>',
  }),
  underline: (entityText: string) => ({
    before: '<u>',
    text: entityText,
    after: '</u>',
  }),
  custom_emoji: (entityText: string, entity: MessageEntity) => ({
    before: '<emoji>',
    text: `😀${(entity as any).custom_emoji_id || ''}`,
    after: '</emoji>',
  }),
  spoiler: (entityText: string) => ({
    before: '<spoiler>',
    text: 'SPOILED',
    after: '</spoiler>',
  }),
};

describe('format function', () => {
  it('returns original text and entities when no entities', () => {
    const text = 'Hello world';
    const result = format(text);
    expect(result.text).toBe(text);
    expect(result.entities).toEqual([]);
  });

  it('formats simple bold without nesting', () => {
    const text = 'Hello bold world';
    const entities: MessageEntity[] = [{ offset: 6, length: 4, type: 'bold' }];
    const result = format(text, entities, { formatters: testFormatters });

    expect(result.text).toBe('Hello <strong>bold</strong> world');
    expect(result.entities).toEqual([{ offset: 6, length: 21, type: 'bold' }]);
  });

  it('correctly handles nesting (bold inside underline)', () => {
    const text = 'Hello bold and underlined bold text';
    // positions: 0-5 'Hello ', 6-9 'bold', 10-14 ' and ', 15-34 'underlined bold text'
    const entities: MessageEntity[] = [
      { offset: 6, length: 4, type: 'bold' }, // outer bold
      { offset: 15, length: 20, type: 'underline' }, // contains inner bold
      { offset: 26, length: 4, type: 'bold' }, // inner bold
    ];

    const result = format(text, entities, { formatters: testFormatters });

    expect(result.text).toBe(
      'Hello <strong>bold</strong> and <u>underlined <strong>bold</strong> text</u>',
    );
    expect(result.entities).toEqual([
      { offset: 6, length: 21, type: 'bold' }, // outer bold content
      { offset: 32, length: 44, type: 'underline' }, // underline content
      { offset: 46, length: 21, type: 'bold' }, // inner bold content
    ]);
  });

  it('supports text length change in leaf entity', () => {
    const text = 'Hello emoji here';
    const entities: MessageEntity[] = [
      { offset: 6, length: 5, type: 'custom_emoji', custom_emoji_id: '123' },
    ];

    const result = format(text, entities, { formatters: testFormatters });

    expect(result.text).toBe('Hello <emoji>😀123</emoji> here');
    expect(result.entities).toEqual([
      { offset: 6, length: 20, type: 'custom_emoji', custom_emoji_id: '123' },
    ]);
  });

  it('ignores text change in non-leaf entity', () => {
    const text = 'outer inner text';
    const entities: MessageEntity[] = [
      { offset: 0, length: 16, type: 'spoiler' },
      { offset: 6, length: 5, type: 'bold' },
    ];

    const result = format(text, entities, { formatters: testFormatters });

    expect(result.text).toBe(
      '<spoiler>outer <strong>inner</strong> text</spoiler>',
    );

    expect(result.entities).toEqual([
      { offset: 0, length: 52, type: 'spoiler' },
      { offset: 15, length: 22, type: 'bold' },
    ]);
  });

  it('correctly handles startFrom option', () => {
    const text = 'Ignore this bold part';
    const entities: MessageEntity[] = [
      { offset: 7, length: 4, type: 'bold' },
      { offset: 12, length: 4, type: 'bold' },
    ];

    const result = format(text, entities, {
      formatters: testFormatters,
      startFrom: 12,
    });

    expect(result.text).toBe('Ignore this <strong>bold</strong> part');
    expect(result.entities).toEqual([
      { offset: 7, length: 4, type: 'bold' },
      { offset: 12, length: 21, type: 'bold' },
    ]);
  });

  it('correctly handles large message', () => {
    const text =
      'Hello @username #awesome_hashtag $USD /start@jobs_bot https://telegram.org do-not-reply@telegram.org +1-212-555-0123 bold text italic text underlined text strikethrough text spoiler message monowidth string monowidth block text_link custom_emoji text_mention';
    const entities: MessageEntity[] = [
      { offset: 6, length: 9, type: 'mention' },
      { offset: 16, length: 16, type: 'hashtag' },
      { offset: 25, length: 7, type: 'bold' },
      { offset: 33, length: 4, type: 'cashtag' },
      { offset: 38, length: 15, type: 'bot_command' },
      { offset: 54, length: 20, type: 'url' },
      { offset: 75, length: 25, type: 'email' },
      { offset: 101, length: 15, type: 'phone_number' },
      { offset: 117, length: 9, type: 'bold' },
      { offset: 127, length: 11, type: 'italic' },
      { offset: 139, length: 5, type: 'underline' },
      { offset: 144, length: 10, type: 'underline' },
      { offset: 144, length: 5, type: 'bold' },
      { offset: 155, length: 18, type: 'strikethrough' },
      { offset: 174, length: 15, type: 'spoiler' },
      {
        offset: 223,
        length: 9,
        type: 'text_link',
        url: 'https://telegram.org/',
      },
      {
        offset: 233,
        length: 12,
        type: 'custom_emoji',
        custom_emoji_id: '12345',
      },
      {
        offset: 246,
        length: 12,
        type: 'text_mention',
        user: {
          id: 9876543210,
          is_bot: false,
          first_name: 'First Name',
        },
      },
    ];

    const result = format(text, entities, {
      formatters: htmlFormatters,
    });

    expect(result.text).toBe(
      `Hello <a href='https://t.me/username'>@username</a> <a href='#awesome_hashtag'>#awesome_<strong>hashtag</strong></a> $USD /start@jobs_bot <a href='https://telegram.org'>https://telegram.org</a> <a href='mailto:do-not-reply@telegram.org'>do-not-reply@telegram.org</a> <a href='tel:+1-212-555-0123'>+1-212-555-0123</a> <strong>bold text</strong> <i>italic text</i> <u>under</u><u><strong>lined</strong> text</u> <strike>strikethrough text</strike> <span class='spoiler-hover'>spoiler message</span> monowidth string monowidth block <a href='https://telegram.org/'>text_link</a> <span>custom_emoji | <b>EMOJI ID:12345</b></span> <span>text_mention: First Name | <b>ID:9876543210</b></span>`,
    );
    expect(result.entities).toEqual([
      { offset: 6, length: 45, type: 'mention' },
      { offset: 52, length: 64, type: 'hashtag' },
      { offset: 88, length: 24, type: 'bold' },
      { offset: 117, length: 4, type: 'cashtag' },
      { offset: 122, length: 15, type: 'bot_command' },
      { offset: 138, length: 55, type: 'url' },
      { offset: 194, length: 72, type: 'email' },
      { offset: 267, length: 49, type: 'phone_number' },
      { offset: 317, length: 26, type: 'bold' },
      { offset: 344, length: 18, type: 'italic' },
      { offset: 363, length: 12, type: 'underline' },
      { offset: 375, length: 34, type: 'underline' },
      { offset: 378, length: 22, type: 'bold' },
      { offset: 410, length: 35, type: 'strikethrough' },
      { offset: 446, length: 50, type: 'spoiler' },
      {
        offset: 530,
        length: 45,
        type: 'text_link',
        url: 'https://telegram.org/',
      },
      {
        offset: 576,
        length: 49,
        type: 'custom_emoji',
        custom_emoji_id: '12345',
      },
      {
        offset: 626,
        length: 60,
        type: 'text_mention',
        user: {
          id: 9876543210,
          is_bot: false,
          first_name: 'First Name',
        },
      },
    ]);
  });

  it('correctly handles custom formatters', () => {
    const text = 'Hello @username #awesome_hashtag';
    const entities: MessageEntity[] = [
      { offset: 6, length: 9, type: 'mention' },
      { offset: 16, length: 16, type: 'hashtag' },
    ];

    const customFormatters = {
      ...formatters,
      mention: (entityText: string, entity: MessageEntity, text: string) => ({
        before: '<awesome-mention>',
        after: '</awesome-mention>',
        text: entityText,
      }),
      hashtag: (entityText: string, entity: MessageEntity, text: string) => ({
        before: '<span class="hashtag">',
        after: '</span>',
        text: entityText,
      }),
    };

    const result = format(text, entities, {
      formatters: customFormatters,
    });

    expect(result.text).toBe(
      `Hello <awesome-mention>@username</awesome-mention> <span class="hashtag">#awesome_hashtag</span>`,
    );
    expect(result.entities).toEqual([
      { offset: 6, length: 44, type: 'mention' },
      { offset: 51, length: 45, type: 'hashtag' },
    ]);
  });
});

import { parseMarkdown } from './index.js';

describe('parseMarkdown', () => {
  it('dovrebbe parsare correttamente i vari elementi markdown', () => {
    const md = `# Titolo master del documento

## Introduzione

In questo documento parleremo ........

Ecco una [lista](#):
* Item **grassetto**
* *corsivo* e ![img](img.png)

> Una nota
`;

    const expected = [
      {
        type: 'title',
        content: 'Titolo master del documento'
      },
      {
        type: 'title2',
        content: 'Introduzione'
      },
      {
        type: 'paragraph',
        content: 'In questo documento parleremo ........'
      },
      {
        type: 'paragraph',
        content: [
          { type: 'text', content: 'Ecco una ' },
          { type: 'link', content: 'lista', href: '#' },
          { type: 'text', content: ':' }
        ]
      },
      {
        type: 'ul',
        content: [
          {
            type: 'li',
            content: [
              { type: 'text', content: 'Item ' },
              { type: 'bold', content: 'grassetto' }
            ]
          },
          {
            type: 'li',
            content: [
              { type: 'italic', content: 'corsivo' },
              { type: 'text', content: ' e ' },
              { type: 'image', content: 'img', href: 'img.png' }
            ]
          }
        ]
      },
      {
        type: 'blockquote',
        content: [
          {
            type: 'paragraph',
            content: 'Una nota'
          }
        ]
      }
    ];

    const result = parseMarkdown(md);
    expect(result).toEqual(expected);
  });

  it('dovrebbe sollevare un errore se l\'argomento non è una stringa', () => {
    expect(() => {
      parseMarkdown(123);
    }).toThrow('Invalid argument: mdString must be a string');

    try {
      parseMarkdown(123);
    } catch (e) {
      expect(e.code).toBe('invalidArgument');
    }
  });

  it('dovrebbe parsare una stringa vuota restituendo un array vuoto', () => {
    expect(parseMarkdown('')).toEqual([]);
  });
});

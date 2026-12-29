import { lexer } from 'marked';

/**
 * Mappa un token restituito da marked nel formato oggetto richiesto
 * @param {Object} token - Il token generato da marked
 * @returns {Object|null} Il token mappato o null se deve essere ignorato
 */
function mapToken(token) {
  if (token.type === 'space') {return null;}

  let mappedType = token.type;
  
  if (token.type === 'heading') {
    mappedType = token.depth === 1 ? 'title' : `title${token.depth}`;
  } else if (token.type === 'list') {
    mappedType = token.ordered ? 'ol' : 'ul';
  } else if (token.type === 'list_item') {
    mappedType = 'li';
  } else if (token.type === 'strong') {
    mappedType = 'bold';
  } else if (token.type === 'em') {
    mappedType = 'italic';
  } else if (token.type === 'codespan') {
    mappedType = 'code';
  }

  let content = token.text || token.raw || '';

  const childrenSource = token.tokens || token.items;
  if (childrenSource && childrenSource.length > 0) {
    const children = childrenSource.map(mapToken).filter(Boolean);
    
    // Se c'è un solo figlio di tipo text, estrai direttamente il suo contenuto
    if (children.length === 1 && children[0].type === 'text') {
      content = children[0].content;
    } 
    // Se tutti i figli sono text, concatenali
    else if (children.length > 0 && children.every(c => c.type === 'text')) {
      content = children.map(c => c.content).join('');
    } else {
      content = children;
    }
  }

  const result = {
    type: mappedType,
    content: content
  };

  if (token.type === 'link') {
    result.href = token.href;
    if (token.title) {result.title = token.title;}
  } else if (token.type === 'image') {
    result.href = token.href;
    if (token.title) {result.title = token.title;}
  } else if (token.type === 'code') { 
    result.language = token.lang || null;
  }

  return result;
}

/**
 * @description doclets.index.parseMarkdown
 * @param {string} mdString - La stringa in formato Markdown da parsare
 * @returns {Array<Object>} Array di oggetti che rappresentano gli elementi del documento
 */
export function parseMarkdown(mdString) {
  if (typeof mdString !== 'string') {
    const error = new Error('Invalid argument: mdString must be a string');
    error.code = 'invalidArgument';
    throw error;
  }

  const tokens = lexer(mdString);
  return tokens.map(mapToken).filter(Boolean);
}

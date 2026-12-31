import { lexer } from 'marked';

function getMappedType(token) {
  if (token.type === 'heading') {
    return token.depth === 1 ? 'title' : `title${token.depth}`;
  }
  if (token.type === 'list') {
    return token.ordered ? 'ol' : 'ul';
  }
  if (token.type === 'list_item') {
    return 'li';
  }
  if (token.type === 'strong') {
    return 'bold';
  }
  if (token.type === 'em') {
    return 'italic';
  }
  if (token.type === 'codespan') {
    return 'code';
  }
  return token.type;
}

function extractContent(token) {
  let content = token.text || token.raw || '';
  const childrenSource = token.tokens || token.items;
  
  if (childrenSource && childrenSource.length > 0) {
    const children = childrenSource.map(mapToken).filter(Boolean);
    
    if (children.length === 1 && children[0].type === 'text') {
      content = children[0].content;
    } else if (children.length > 0 && children.every(c => c.type === 'text')) {
      content = children.map(c => c.content).join('');
    } else {
      content = children;
    }
  }
  return content;
}

function applyAdditionalProps(result, token) {
  if (token.type === 'link' || token.type === 'image') {
    result.href = token.href;
    if (token.title) {result.title = token.title;}
  } else if (token.type === 'code') { 
    result.language = token.lang || null;
  }
}

/**
 * Mappa un token restituito da marked nel formato oggetto richiesto
 * @param {Object} token - Il token generato da marked
 * @returns {Object|null} Il token mappato o null se deve essere ignorato
 */
function mapToken(token) {
  if (token.type === 'space') {return null;}

  const result = {
    type: getMappedType(token),
    content: extractContent(token)
  };

  applyAdditionalProps(result, token);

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

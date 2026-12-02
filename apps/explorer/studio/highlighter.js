(() => {
  "use strict";

  const patterns = {
    html: /<!--[\s\S]*?-->|<\/?[\w:-]+|"(?:[^"]*)"|'(?:[^']*)'|[\w:-]+(?=\s*=)|\/?>/g,

    css: /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[0-9a-fA-F]{3,8}\b|@[\w-]+|--[\w-]+|[\w-]+(?=\s*:)|\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|ms|s|%)?|\.[\w-]+/g,

    javascript: /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|return|if|else|new|class|async|await|try|catch|throw|import|export|default|for|while|switch|case|break|continue|typeof|instanceof)\b|\b(?:true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*(?=\s*\()/g
  };

  function classify(token, language) {

    if (/^(\/\/|\/\*|<!--)/.test(token)) {
      return "comment";
    }

    if (/^["'`]/.test(token)) {
      return "string";
    }

    if (/^\d/.test(token)) {
      return "number";
    }

    if (language === "html") {
      return /^<|>$/.test(token) ? "tag" : "attribute";
    }

    if (language === "css") {

      if (token.startsWith("#")) return "number";
      if (token.startsWith("@")) return "keyword";
      if (token.startsWith(".")) return "selector";

      return "property";
    }

    if (/^(true|false|null|undefined)$/.test(token)) {
      return "literal";
    }

    if (/^(const|let|var|function|return|if|else|new|class|async|await|try|catch|throw|import|export|default|for|while|switch|case|break|continue|typeof|instanceof)$/.test(token)) {
      return "keyword";
    }

    return "function";
  }

  function tokenize(source, language) {

    const pattern = patterns[language];

    if (!pattern) {
      return [{ text: source, type: "" }];
    }

    const regex = new RegExp(
      pattern.source,
      pattern.flags
    );

    const tokens = [];
    let cursor = 0;

    for (const match of source.matchAll(regex)) {

      if (match.index > cursor) {
        tokens.push({
          text: source.slice(cursor, match.index),
          type: ""
        });
      }

      tokens.push({
        text: match[0],
        type: classify(match[0], language)
      });

      cursor = match.index + match[0].length;
    }

    if (cursor < source.length) {
      tokens.push({
        text: source.slice(cursor),
        type: ""
      });
    }

    return tokens;
  }

  function render(element, source, language) {

    const fragment = document.createDocumentFragment();

    for (const token of tokenize(source, language)) {

      if (!token.type) {

        fragment.append(
          document.createTextNode(token.text)
        );

        continue;
      }

      const span = document.createElement("span");

      span.className = "vx-token-" + token.type;
      span.textContent = token.text;

      fragment.append(span);
    }

    element.replaceChildren(fragment);
  }

  window.VectrixHighlighter = Object.freeze({
    tokenize,
    render
  });

})();

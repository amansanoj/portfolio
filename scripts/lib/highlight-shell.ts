// Marked has already escaped the code. Keep those entities and all whitespace
// intact so selecting or copying a shell example returns the original command.
export function highlightShell(html: string) {
  return html.replace(/(<pre><code class="language-(?:bash|sh|shell)">)([^<]*)(<\/code><\/pre>)/g,
    (_, start: string, body: string, end: string) => {
      const marked = body.replace(/(^[ \t]*|[ \t]+)(\S+)/gm, (token, space: string, word: string, index: number) => {
        const kind = index === 0 || body[index - 1] === '\n' ? 'command'
          : /^--?[\w]/.test(word) ? 'option'
          : /^(?:https?:\/\/|&quot;|&#39;)/.test(word) ? 'string' : '';
        return kind ? space + '<span class="shell-' + kind + '">' + word + '</span>' : token;
      });
      return start + marked + end;
    });
}

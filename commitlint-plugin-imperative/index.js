/**
 * Publishable Commitlint plugin.
 * npm publish from this directory after adjusting name/version if desired.
 */

module.exports = {
  rules: {
    'imperative-subject': (parsed) => {
      const subject = (parsed.subject || '').trim();
      if (!subject) return [false, 'subject is empty'];

      const allowed = /^(add|fix|update|remove|delete|create|implement|refactor|improve|align|rename|bump|set|enable|disable|support|drop|migrate|extract|simplify|optimize|document|test|build)\b/i;
      return [
        allowed.test(subject),
        'subject must start with an allowed imperative verb (add, fix, update, remove, align, rename, ...)',
      ];
    },

    'require-issue-ref': (parsed) => {
      const text = `${parsed.body || ''}\n${parsed.footer || ''}`;
      const hasRef = /(closes|fixes|resolves|refs|see)\s+#\d+/i.test(text) || /#\d+/.test(text);
      return [
        hasRef,
        'consider including an issue reference (e.g. "Fixes #123" or "#123") in the body or footer',
      ];
    },

    'scope-required-for-feat-fix': (parsed) => {
      if (['feat', 'fix'].includes(parsed.type) && !parsed.scope) {
        return [
          false,
          'feat and fix commits must include a scope (e.g. feat(workflows): ... or fix(api): ...)',
        ];
      }
      return [true];
    },
  },
};

/**
 * Commitlint configuration with conventional commits + custom rules.
 *
 * Install:
 *   npm install --save-dev @commitlint/cli @commitlint/config-conventional
 *
 * Optional local hook (with husky):
 *   npx husky init
 *   echo 'npx --no -- commitlint --edit "$1"' > .husky/commit-msg
 */

export default {
  extends: ['@commitlint/config-conventional'],

  plugins: [
    {
      rules: {
        /**
         * Stricter custom rule: subject must start with a known imperative verb.
         */
        'imperative-subject': (parsed) => {
          const subject = (parsed.subject || '').trim();

          if (!subject) {
            return [false, 'subject is empty'];
          }

          const allowed = /^(add|fix|update|remove|delete|create|implement|refactor|improve|align|rename|bump|set|enable|disable|support|drop|migrate|extract|simplify|optimize|document|test|build)\b/i;

          return [
            allowed.test(subject),
            'subject must start with an allowed imperative verb (add, fix, update, remove, align, rename, ...)',
          ];
        },

        /**
         * Custom rule: encourage an issue/PR reference in body or footer.
         * Set to warning (level 1) so it does not block commits.
         */
        'require-issue-ref': (parsed) => {
          const text = `${parsed.body || ''}\n${parsed.footer || ''}`;
          const hasRef =
            /(closes|fixes|resolves|refs|see)\s+#\d+/i.test(text) ||
            /#\d+/.test(text);

          return [
            hasRef,
            'consider including an issue reference (e.g. "Fixes #123" or "#123") in the body or footer',
          ];
        },

        /**
         * Custom rule: require a scope for feat and fix commits.
         */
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
    },
  ],

  rules: {
    // Custom rules
    'imperative-subject': [2, 'always'],              // error
    'require-issue-ref': [1, 'always'],               // warning only
    'scope-required-for-feat-fix': [2, 'always'],     // error

    // Length
    'header-max-length': [2, 'always', 100],
    'body-max-line-length': [1, 'always', 100],

    // Subject style
    'subject-case': [2, 'never', ['sentence-case', 'start-case', 'pascal-case', 'upper-case']],
    'subject-full-stop': [2, 'never', '.'],
    'subject-empty': [2, 'never'],

    // Types (includes 'release' for release-please)
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
        'release',
      ],
    ],
    'type-case': [2, 'always', 'lower-case'],
    'scope-case': [2, 'always', 'lower-case'],

    // Body / footer
    'body-leading-blank': [1, 'always'], // warning
    'footer-leading-blank': [1, 'always'],
  },
};

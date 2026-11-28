/**
 * Commitlint configuration with conventional commits + custom rule.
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
         * Custom rule: subject must start with an imperative verb.
         * Rejects common past-tense or weak phrasing.
         */
        'imperative-subject': (parsed) => {
          const subject = (parsed.subject || '').trim();

          if (!subject) {
            return [false, 'subject is empty'];
          }

          const badStarters = [
            /^(added|fixed|changed|updated|removed|deleted|created|implemented|refactored|improved|renamed)\b/i,
            /^(was|were|is|are|has|have|had)\b/i,
            /^(i |we |you |this |that )\b/i,
          ];

          const isBad = badStarters.some((regex) => regex.test(subject));

          return [
            !isBad,
            'subject must start with an imperative verb (e.g. "add", "fix", "update", "align"). Avoid past tense ("added", "fixed") or weak phrasing.',
          ];
        },
      },
    },
  ],

  rules: {
    // Custom rule as error
    'imperative-subject': [2, 'always'],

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

/**
 * Commitlint configuration with conventional commits + custom rules.
 *
 * Rules live in ./commitlint/plugin.js
 *
 * Install:
 *   npm install --save-dev @commitlint/cli @commitlint/config-conventional
 *
 * Optional local hook (with husky):
 *   npx husky init
 *   echo 'npx --no -- commitlint --edit "$1"' > .husky/commit-msg
 */

import localPlugin from './commitlint/plugin.js';

export default {
  extends: ['@commitlint/config-conventional'],

  plugins: [localPlugin],

  rules: {
    // Custom rules (defined in commitlint/plugin.js)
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

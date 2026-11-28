# commitlint-plugin-imperative

Custom rules for Commitlint:

- `imperative-subject` — subject must start with an allowed imperative verb
- `require-issue-ref` — encourage an issue reference (warning)
- `scope-required-for-feat-fix` — require scope on `feat` and `fix` commits

## Usage

```bash
npm install --save-dev commitlint-plugin-imperative
```

```js
// commitlint.config.js
export default {
  extends: ['@commitlint/config-conventional'],
  plugins: ['commitlint-plugin-imperative'],
  rules: {
    'imperative-subject': [2, 'always'],
    'require-issue-ref': [1, 'always'],
    'scope-required-for-feat-fix': [2, 'always'],
  },
};
```

## Publishing

From this directory:

```bash
npm publish --access public
```

(Adjust package name if you prefer a scoped package.)

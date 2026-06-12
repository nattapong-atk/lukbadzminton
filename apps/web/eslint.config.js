import vue from '@repo/eslint-config/vue'

export default [
  {
    ignores: [
      'index.html',
      'vite.config.ts',
      'vitest.config.ts',
      'postcss.config.js',
      'tailwind.config.js',
      'dist/**/*',
      '.agents/**/*',
      '.claude/**/*'
    ]
  },
  ...vue,
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: {
        project: './tsconfig.app.json',
        tsconfigRootDir: import.meta.dirname
      }
    }
  }
]

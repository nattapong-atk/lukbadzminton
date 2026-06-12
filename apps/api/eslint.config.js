import base from '@repo/eslint-config/base'

export default [
  {
    ignores: ['dist/**/*', '.agents/**/*', '.claude/**/*']
  },
  ...base
]

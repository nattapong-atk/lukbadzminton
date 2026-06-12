import base from '@repo/eslint-config/base'

export default [
  {
    ignores: [
      '**/*.vue',
      'dist/**/*',
      'src/volt/utils.ts'
    ]
  },
  ...base
]

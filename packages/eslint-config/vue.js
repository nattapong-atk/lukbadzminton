import tsEslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import base from './base.js'

/**
 * Vue 3 ESLint config — extends base, adds eslint-plugin-vue + Vue-strict TS rules.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export default [
  ...base,
  {
    rules: {
      '@typescript-eslint/explicit-function-return-type': ['error', {
        allowTypedFunctionExpressions: false
      }],
      '@typescript-eslint/explicit-module-boundary-types': ['error', {
        allowArgumentsExplicitlyTypedAsAny: true
      }],
      '@typescript-eslint/typedef': [
        'error',
        {
          arrowParameter: true,
          variableDeclaration: false,
          parameter: true,
          objectDestructuring: false,
          memberVariableDeclaration: true,
          propertyDeclaration: true,
          variableDeclarationIgnoreFunction: true
        }
      ]
    }
  },
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: {
        parser: tsEslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module'
      }
    }
  },
  {
    rules: {
      'vue/attributes-order': ['error', {
        order: [
          'DEFINITION',
          'LIST_RENDERING',
          'CONDITIONALS',
          'RENDER_MODIFIERS',
          'GLOBAL',
          ['UNIQUE', 'SLOT'],
          'TWO_WAY_BINDING',
          'OTHER_DIRECTIVES',
          'ATTR_DYNAMIC',
          'ATTR_STATIC',
          'ATTR_SHORTHAND_BOOL',
          'EVENTS',
          'CONTENT'
        ],
        alphabetical: true
      }],
      'vue/block-order': ['error', {
        order: ['template', 'script', 'style']
      }],
      'vue/define-emits-declaration': ['error', 'type-based'],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/multi-word-component-names': 'off',
      'vue/html-closing-bracket-newline': [
        'error',
        {
          singleline: 'never',
          multiline: 'never',
          selfClosingTag: {
            singleline: 'never',
            multiline: 'never'
          }
        }
      ],
      'vue/max-len': ['error', {
        code: 150,
        tabWidth: 2,
        ignoreUrls: true,
        ignoreRegExpLiterals: true,
        ignoreComments: true,
        ignoreTrailingComments: true,
        ignoreStrings: true,
        ignoreHTMLTextContents: true,
        ignoreHTMLAttributeValues: true
      }],
      'vue/v-bind-style': ['error', 'shorthand', {
        sameNameShorthand: 'never'
      }],
      'vue/v-on-handler-style': [
        'error',
        'inline',
        { ignoreIncludesComment: false }
      ]
    }
  }
]

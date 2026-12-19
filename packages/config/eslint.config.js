// @escrow-pigeon/config - Shared ESLint Flat Config (ESLint v9)
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  // Global ignores
  { ignores: ['node_modules/**', 'dist/**', '**/*.config.*', '**/generated/**', '**/*.d.ts'] },

  // Base recommended configs
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // TypeScript + React rules
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { react, 'react-hooks': reactHooks },
    settings: { react: { version: '18.3' } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off', // TypeScript handles this
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../modules/*/index'],
              message: 'Import from module public API only, not internal index.ts'
            }
          ]
        }
      ]
    }
  },

  // Config files (allow any)
  {
    files: ['**/*.config.{js,ts}', '**/*.config.*'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off'
    }
  },

  // Test files (relaxed rules)
  {
    files: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off'
    }
  }
);
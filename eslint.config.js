import js from '@eslint/js';
import * as ts from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import tsParser from '@typescript-eslint/parser';
import unusedImports from 'eslint-plugin-unused-imports';
import ord from './eslint-rules/ord/index.js';

export default [
	{
		ignores: [
			'node_modules/',
			'.svelte-kit/',
			'build/',
			'dist/',
			'coverage/',
			'.vercel/',
			'src/lib/paraglide/',
			'storybook-static/',
			'e2e/playwright-report/',
			'e2e/test-results/'
		]
	},
	js.configs.recommended,
	...ts.configs.strict,
	...svelte.configs['flat/recommended'],
	...svelte.configs['flat/prettier'],
	{
		files: ['kit.config.js'],
		languageOptions: {
			globals: {
				process: 'readonly',
				URL: 'readonly'
			}
		}
	},
	{
		files: ['scripts/**/*.mjs'],
		languageOptions: {
			globals: {
				console: 'readonly',
				process: 'readonly',
				URL: 'readonly'
			}
		}
	},
	{
		files: ['eslint-rules/**/*.js'],
		languageOptions: {
			globals: {
				process: 'readonly'
			}
		}
	},
	{
		files: ['**/*.cjs'],
		languageOptions: {
			globals: {
				module: 'writable',
				require: 'readonly',
				exports: 'writable',
				__dirname: 'readonly',
				__filename: 'readonly',
				process: 'readonly'
			}
		}
	},
	{
		files: ['**/*.stories.svelte', '**/*.stories.ts'],
		rules: {
			'@typescript-eslint/no-explicit-any': 'off'
		}
	},
	{
		files: ['**/*.svelte'],
		languageOptions: {
			parser: svelte.parser,
			parserOptions: {
				parser: ts.parser
			},
			globals: {
				console: 'readonly',
				localStorage: 'readonly',
				document: 'readonly',
				window: 'readonly',
				MouseEvent: 'readonly',
				HTMLButtonElement: 'readonly',
				HTMLDivElement: 'readonly',
				HTMLImageElement: 'readonly',
				HTMLInputElement: 'readonly',
				HTMLTextAreaElement: 'readonly',
				HTMLElement: 'readonly',
				EventTarget: 'readonly',
				crypto: 'readonly',
				Event: 'readonly',
				KeyboardEvent: 'readonly',
				ClipboardEvent: 'readonly',
				FocusEvent: 'readonly',
				setTimeout: 'readonly',
				clearTimeout: 'readonly',
				alert: 'readonly',
				LucideIcon: 'readonly',
				TailwindColor: 'readonly',
				Percentage: 'readonly',
				TimeInMs: 'readonly'
			}
		},
		rules: {
			'svelte/no-navigation-without-resolve': 'off',
			'padding-line-between-statements': [
				'error',
				{
					blankLine: 'always',
					prev: '*',
					next: 'return'
				}
			]
		}
	},
	{
		files: ['**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parser: tsParser,
			parserOptions: {
				ecmaVersion: 'latest',
				sourceType: 'module',
				project: './tsconfig.json'
			}
		},
		plugins: {
			svelte: svelte
		},
		rules: {
			// Disable Svelte-specific rules for .svelte.ts files
			'svelte/no-at-html-tags': 'off',
			'svelte/valid-compile': 'off',
			'padding-line-between-statements': [
				'error',
				{
					blankLine: 'always',
					prev: '*',
					next: 'return'
				}
			]
		}
	},
	{
		files: ['**/*.ts', '**/*.js'],
		languageOptions: {
			globals: {
				console: 'readonly'
			}
		},
		rules: {
			'svelte/no-navigation-without-resolve': 'off',
			'padding-line-between-statements': [
				'error',
				{
					blankLine: 'always',
					prev: '*',
					next: 'return'
				}
			]
		}
	},
	{
		files: ['**/*.svelte', '**/*.ts', '**/*.js'],
		rules: {
			'@typescript-eslint/no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: ['$lib/features/**'],
							message:
								'Use feature aliases ($auth, $conversations, $appLayouts, $words, $aiExplainer, $games) instead of $lib/features/* paths.'
						},
						{
							group: ['./**/features/**', '../**/features/**'],
							message:
								'Do not use relative paths into src/lib/features; use $auth, $conversations, $appLayouts, $words, $aiExplainer, or $games.'
						},
						{
							regex: '^(\\.\\./)+(auth|conversations|app-layouts|words|ai-explainer|games)(/|$)',
							message:
								'Do not relative-import another feature; use $auth, $conversations, $appLayouts, $words, $aiExplainer, or $games.'
						}
					]
				}
			]
		}
	},
	{
		files: ['src/**/*.{test,spec}.{js,ts}'],
		plugins: {
			ord
		},
		rules: {
			'ord/vitest-test-file-naming': 'error'
		}
	},
	{
		files: ['**/*.svelte', '**/*.ts', '**/*.js'],
		plugins: {
			'unused-imports': unusedImports
		},
		rules: {
			'@typescript-eslint/no-unused-vars': 'off',
			'unused-imports/no-unused-imports': 'error',
			'unused-imports/no-unused-vars': [
				'error',
				{
					varsIgnorePattern: '^_',
					argsIgnorePattern: '^_',
					destructuredArrayIgnorePattern: '^_',
					caughtErrorsIgnorePattern: '^_'
				}
			]
		}
	}
];

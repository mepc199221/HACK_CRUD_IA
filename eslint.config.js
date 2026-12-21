import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['node_modules', '.vercel', 'coverage', 'public'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      // Regla del proyecto: nunca borrado fisico de usuarios.
      'no-restricted-syntax': [
        'error',
        { selector: "CallExpression[callee.property.name='delete']", message: 'Prohibido .delete(): usa soft delete (eliminado_en).' },
      ],
    },
  },
  { files: ['tests/**'], rules: { 'no-restricted-syntax': 'off' } },
);

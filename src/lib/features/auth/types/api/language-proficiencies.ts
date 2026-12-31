import type { paths } from '@kacper-ksiazek/ord-api-types';

export type UserLanguageProficienciesMap =
	paths['/api/v1/language-proficiencies']['get']['responses']['200']['content']['*/*'];

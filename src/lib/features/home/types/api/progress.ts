import type { components, paths } from '@kacper-ksiazek/ord-api-types';

export type ProgressOverview = components['schemas']['ProgressOverviewResponse'];
export type XpOverview = components['schemas']['XpOverview'];
export type StreakOverview = components['schemas']['StreakOverview'];
export type StreakDay = components['schemas']['StreakDay'];
export type MasteryOverview = components['schemas']['MasteryOverview'];
export type AchievementProgress = components['schemas']['AchievementProgress'];
export type ActivityEvent = components['schemas']['ActivityEventResponse'];
export type ActivityEventsResponse =
	components['schemas']['PaginatedDataResponseActivityEventResponse'];

export type GetProgressEventsParams = NonNullable<
	paths['/api/v1/progress/events']['get']['parameters']['query']
>;

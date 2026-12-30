import { api } from '$lib/api-client/axios';
import type { LanguageName } from '$lib/types/core/domain/languages';

export type HttpPostRequestTtsAudioParams = {
	text: string;
	language?: LanguageName;
	signal?: AbortSignal;
};

export async function httpPostRequestTtsAudio({
	text,
	language,
	signal
}: HttpPostRequestTtsAudioParams): Promise<Blob> {
	const response = await api.post<Blob>(
		'/api/v1/tts/speak',
		language ? { text, language } : { text },
		{ responseType: 'blob', signal }
	);

	return response.data;
}

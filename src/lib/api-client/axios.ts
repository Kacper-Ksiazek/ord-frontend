import axios from 'axios';
import { browser } from '$app/env';
import { PUBLIC_API_URL } from '$app/env/public';
import { reportApiError } from '$lib/sentry/report-error';

export const api = axios.create({
	baseURL: browser ? PUBLIC_API_URL : PUBLIC_API_URL,
	withCredentials: true,
	headers: {
		'Content-Type': 'application/json'
	}
});

api.interceptors.response.use(
	(response) => response,
	(error) => {
		const status = error.response?.status;

		if (error.response) {
			switch (status) {
				case 401:
					console.error('Unauthorized access - please login');
					break;
				case 400:
					console.error('Bad request:', error.response.data);
					break;
				case 500:
					console.error('Server error');
					break;
			}
		} else if (error.request) {
			console.error('Network error - no response from server');
		}

		reportApiError(error, {
			source: 'axios',
			status,
			method: error.config?.method,
			url: error.config?.url
		});

		return Promise.reject(error);
	}
);

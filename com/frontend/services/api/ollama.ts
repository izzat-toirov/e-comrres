import { apiService } from './index';

export interface ChatRequest {
    message: string;
}

export interface SearchRequest {
    query: string;
}

export interface GenerateDescriptionRequest {
    title: string;
    category?: string;
    features?: string;
}

export const ollamaApi = {
    chat: (data: ChatRequest) => apiService.post('/ollama/chat', data),
    smartSearch: (data: SearchRequest) => apiService.post('/ollama/search', data),
    getRecommendations: (productId: string) => apiService.get(`/ollama/recommend/${productId}`),
    generateDescription: (data: GenerateDescriptionRequest) => apiService.post('/ollama/generate-description', data),
    checkHealth: () => apiService.get('/ollama/health'),
};

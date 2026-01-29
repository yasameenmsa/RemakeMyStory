export interface SavedStory {
    id: string;
    originalText: string;
    reshapedText: string;
    language: 'ar' | 'en';
    timestamp: number;
}

const STORAGE_KEY = 'storyshift_history';

export function saveStoryToLocalStorage(
    originalText: string,
    reshapedText: string,
    language: 'ar' | 'en'
): void {
    try {
        const stories = getStoriesFromLocalStorage();
        const newStory: SavedStory = {
            id: `story_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            originalText,
            reshapedText,
            language,
            timestamp: Date.now(),
        };

        stories.unshift(newStory); // Add to beginning of array

        // Keep only the last 50 stories to prevent storage overflow
        const limitedStories = stories.slice(0, 50);

        localStorage.setItem(STORAGE_KEY, JSON.stringify(limitedStories));
    } catch (error) {
        console.error('Failed to save story to localStorage:', error);
    }
}

export function getStoriesFromLocalStorage(): SavedStory[] {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return [];

        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error('Failed to retrieve stories from localStorage:', error);
        return [];
    }
}

export function clearLocalStorageHistory(): void {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Failed to clear localStorage:', error);
    }
}

export function deleteStoryFromLocalStorage(id: string): void {
    try {
        const stories = getStoriesFromLocalStorage();
        const filtered = stories.filter(story => story.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch (error) {
        console.error('Failed to delete story from localStorage:', error);
    }
}

import { useState } from '#app';
import { watch } from 'vue';

export const useProfile = () => {
  const profile = useState('user-profile', () => ({
    name: 'John Doe',
    email: 'john.doe@example.com',
    avatarUrl: ''
  }));

  // Sync with local storage only on the client side
  if (import.meta.client) {
    const saved = localStorage.getItem('user_profile_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        profile.value = { ...profile.value, ...parsed };
      } catch (e) {
        console.error('Failed to parse profile from local storage', e);
      }
    }

    // Watch for changes and save to local storage
    watch(profile, (newValue) => {
      try {
        localStorage.setItem('user_profile_data', JSON.stringify(newValue));
      } catch (e) {
        // Handle QuotaExceededError and similar
        console.error('Failed to save profile to local storage. File might be too large.', e);
      }
    }, { deep: true });
  }

  return profile;
};

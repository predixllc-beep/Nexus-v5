import { usePersistentStore } from '../state/persistentStore';

// Note: This service syncs client-side persistent storage to Backend for cross-device persistence.

export async function syncSettingsToCloud() {
  const state = usePersistentStore.getState();
  
  try {
    const response = await fetch('/api/settings/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: state.mode,
        active_exchange: state.activeExchange,
        agents_config: state.agents,
        updated_at: new Date().toISOString()
      })
    });
      
    if (!response.ok) {
      console.error('Failed to sync settings to cloud:', await response.text());
    }
  } catch (err) {
    console.error('Error syncing:', err);
  }
}

export async function loadSettingsFromCloud() {
  try {
    const response = await fetch('/api/settings/load');
    if (!response.ok) return;

    const data = await response.json();
      
    if (data) {
      const store = usePersistentStore.getState();
      if (data.mode) store.setMode(data.mode);
      if (data.active_exchange) store.setActiveExchange(data.active_exchange);
      if (data.agents_config) {
        // Hydrate agents
        data.agents_config.forEach((agent: any) => {
          store.updateAgent(agent.id, agent);
        });
      }
    }
  } catch (err) {
    console.error('Error loading settings:', err);
  }
}

import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import useAuthenticationStore from '@/stores/authentication';

describe('authentication store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('is unauthenticated by default', () => {
    expect(useAuthenticationStore().authenticated).toBe(false);
  });

  it('sets the authenticated state', () => {
    const store = useAuthenticationStore();
    store.setAuthenticated(true);
    expect(store.authenticated).toBe(true);
    store.setAuthenticated(false);
    expect(store.authenticated).toBe(false);
  });

  it('does not persist the authenticated state', () => {
    useAuthenticationStore().setAuthenticated(true);
    expect(localStorage.getItem('isAuthenticated')).toBeNull();
  });
});

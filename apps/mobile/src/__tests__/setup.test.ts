describe('Test Setup', () => {
  it('should run basic tests', () => {
    expect(1 + 1).toBe(2);
  });

  it('should have mocked expo-secure-store', () => {
    const SecureStore = require('expo-secure-store');
    expect(SecureStore.getItemAsync).toBeDefined();
    expect(SecureStore.setItemAsync).toBeDefined();
    expect(SecureStore.deleteItemAsync).toBeDefined();
  });
});
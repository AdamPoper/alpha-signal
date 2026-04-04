export const createEntity = <T>(data: Omit<T, 'id' | 'created_at'>): T => {
    const timestamp = Math.floor(Date.now() / 1000); // current time in seconds
    return {
        ...data,
        id: 0, // Placeholder, should be set by the database
        created_at: timestamp,
    } as T;
}
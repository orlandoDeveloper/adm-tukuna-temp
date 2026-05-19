const inMemoryStorageManager = () => {
    const inMemoryStorage = {};

    const getItem = (key) => inMemoryStorage[key];

    const setItem = (key, value) => {
        inMemoryStorage[key] = value;
        return true;
    };

    const deleteItem = (key) => {
        delete inMemoryStorage[key];
        return true;
    };

    return {
        deleteItem,
        getItem,
        setItem,
    };
};

export default inMemoryStorageManager();

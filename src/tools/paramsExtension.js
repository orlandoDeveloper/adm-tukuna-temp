const paramsExtension = (path, params) => {
    const keys = Object.keys(params);
    keys.forEach((key, index) => {
        const value = key.concat('=').concat(encodeURIComponent(JSON.stringify(params[key])));
        path += index === 0 ? '?'.concat(value) : '&'.concat(value);
    });
    return path;
};

export default paramsExtension;

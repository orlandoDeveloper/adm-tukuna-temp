export const FileStatus = Object.freeze({
    validated: 'validated',
    invalid: 'invalid',
    processed: 'processed',
    errorProcessed: 'errorProcessed',
    unSelected: 'unSelected',
    selected: 'selected',
});

export const SendStatus = Object.freeze({
    uploading: true,
    noUploading: false,
});

export const FileExtensions = ['.txt'];

export const ResponseStatus = Object.freeze({
    INFO: 'INFO',
    ERROR: 'ERROR',
});

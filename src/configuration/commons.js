// Web Socket

export const API_URL = process.env.NODE_ENV === 'production'
    ? `${process.env.REACT_APP_BACKEND_HOST}${process.env.REACT_APP_API_URL}`
    : process.env.REACT_APP_API_URL;

export const API_URL_WS = `${process.env.REACT_APP_BACKEND_HOST}${process.env.REACT_APP_API_URL}`;

// Web Socket
export const URL_WEB_SOCKET = `${API_URL_WS}/ws`;
export const TOPIC_NOTIFY_FILE = '/queue/file/notify';

// Vital Card
const accountStatus = `${API_URL}/archivoEstcta`;
export const URL_CAB_ACCOUNT_STATUS = `${accountStatus}/prcCabeceraindemp`;
export const URL_DET_ACCOUNT_STATUS = `${accountStatus}/prcDetalleindemp`;

export const accountStatusActions = {
    CAB_ACCOUNT_STATUS: 'CAB_ACCOUNT_STATUS',
    DET_ACCOUNT_STATUS: 'DET_ACCOUNT_STATUS',
};

export const levelErrors = {
    INFO: 'INFO',
    WARN: 'WARN',
    ERROR: 'ERROR',
};

export const notifyLevel = {
    [levelErrors.INFO]: 'info',
    [levelErrors.WARN]: 'warning',
    [levelErrors.ERROR]: 'error',
};

export const MONTHS = [
    { id: '1', name: 'ENERO' },
    { id: '2', name: 'FEBRERO' },
    { id: '3', name: 'MARZO' },
    { id: '4', name: 'ABRIL' },
    { id: '5', name: 'MAYO' },
    { id: '6', name: 'JUNIO' },
    { id: '7', name: 'JULIO' },
    { id: '8', name: 'AGOSTO' },
    { id: '9', name: 'SEPTIEMBRE' },
    { id: '10', name: 'OCTUBRE' },
    { id: '11', name: 'NOVIEMBRE' },
    { id: '12', name: 'DICIEMBRE' },
];

export const EXTENSIONS = {
    TXT: 'txt',
    ZIP: 'zip',
    XLS: 'xls',
    XLS2: 'xls',
};

export const MIME_TYPES = {
    [EXTENSIONS.TXT]: 'text/plain',
    [EXTENSIONS.ZIP]: 'application/zip',
    [EXTENSIONS.XLS]: 'application/vnd.ms-excel',
    [EXTENSIONS.XLS2]: 'application/vnd.ms-excel',
};

export const CHART_SET = 'ISO-8859-1';

export const getPayLoadFromJWT = () => {
    const userData = localStorage.getItem('user');
    if (!userData) {
        return undefined;
    }
    const userSession = JSON.parse(userData);
    const base64Url = userSession.token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`).join(''));
    return JSON.parse(jsonPayload);
};

export const getPayLoad = (jwt) => {
    const base64Url = jwt.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`).join(''));
    return JSON.parse(jsonPayload);
};

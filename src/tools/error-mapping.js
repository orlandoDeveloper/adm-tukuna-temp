import i18nProvider from '../providers/i18nProvider';

const errorMapping = () => {
    const errors = {
        401: 'unauthorized',
        403: 'forbidden',
    };
    const getMessage = (code) => i18nProvider.translate(errors[code]);
    return {
        getMessage,
    };
};

export default errorMapping();

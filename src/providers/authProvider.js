import uuid from 'react-uuid';
import { useNotify } from 'react-admin';
import AuthService from '../services/auth-service';
// eslint-disable-next-line import/named
import { getPayLoad } from '../configuration/commons';

export default {

    login: async ({ username, password, claims }) => {
        const response = await AuthService.login(username, password, claims);
        if (response.token) {
            localStorage.setItem('user', JSON.stringify(response));
            localStorage.setItem('uuid', uuid());
            // localStorage.setItem('supplier', 'e7b3c9bb4da6effc513b159b4343742a');
            localStorage.setItem(
                'avatar',
                'data:image/png;base64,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',
            );
            const payload = getPayLoad(response.token);
            // const stateUser = undefined;
            let auxStateUser;
            try {
                auxStateUser = await AuthService.fetchUser(username, response.token); // .then((data) => { console.log('data', data); }).catch((error) => console.log('error', error));
            } catch (e) {
                return Promise.reject(new Error('NOT_FOUND_USER'));
            }
            const state = auxStateUser.users[0].enable;
            if (state) { await AuthService.fetchUserPermissions(payload.sub, response.token); return Promise.resolve(); } return Promise.reject(new Error('INACTIVE_USER'));
        }
        // Manejo seguro de errores cuando el login falla
        if (!response || !response.error || !response.error.response) {
            localStorage.removeItem('uuid');
            return Promise.reject(new Error('CONNECTION_ERROR'));
        }

        let typerror;
        try {
            typerror = JSON.parse(response.error.response);
        } catch (e) {
            localStorage.removeItem('uuid');
            return Promise.reject(new Error('CONNECTION_ERROR'));
        }

        localStorage.removeItem('uuid');
        return Promise.reject(new Error(typerror.userStatus));
    },

    logout: () => {
        localStorage.removeItem('uuid');
        localStorage.removeItem('user');
        localStorage.removeItem('avatar');
        localStorage.removeItem('supplier');
        localStorage.removeItem('menu');
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
        return Promise.resolve();
    },

    checkError: ({ status }) => (status === 402 || status === 403
        ? Promise.reject()
        : Promise.resolve()),

    checkAuth: () => (localStorage.getItem('uuid')
        ? Promise.resolve()
        : Promise.reject()),

    getPermissions: () => {
        const role = localStorage.getItem('uuid');
        return Promise.resolve(role);
    },

    getIdentity: () => {
        const user = JSON.parse(localStorage.getItem('user'));
        return {
            id: localStorage.getItem('uuid'),
            fullName: user.fullName,
            avatar: localStorage.getItem('avatar'),
        };
    },
};

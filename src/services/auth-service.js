import axios from 'axios';
import { LOGIN_API, VITAL_CARD_ADMIN_PAGES, VITAL_CARD_ADMIN_USER } from '../api-router/api-router';
// import { getPayLoadFromJWT, notifyLevel } from '../configuration/commons';

class AuthService {
    async login(username, password, claims) {
        return axios
            .post(LOGIN_API, {
                username,
                password,
                claims,
            })
            .then((response) => response.data)
            .catch((reason) => {
                // Error HTTP con respuesta del backend (por ejemplo 4xx / 5xx)
                if (reason.response && reason.response.data) {
                    return {
                        error: {
                            response: JSON.stringify(reason.response.data),
                        },
                    };
                }

                // Error de red, timeout u otro problema donde no hay response.data
                return {
                    error: {
                        response: JSON.stringify({ userStatus: 'CONNECTION_ERROR' }),
                    },
                };
            });
    }

    fetchUser(username, token) {
        return new Promise((resolve, reject) => {
            fetch(`${VITAL_CARD_ADMIN_USER}/state/${username}`, {
                headers: { authorization: `Bearer ${token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    resolve(json);
                })
                .catch((error) => {
                    reject(error);
                });
        });
    }

    logout() {
        localStorage.removeItem('uuid');
        localStorage.removeItem('user');
        localStorage.removeItem('avatar');
    }

    fetchUserPermissions(username, token) {
        fetch(`${VITAL_CARD_ADMIN_PAGES}/byUsername/${username}`, {
            headers: { authorization: `Bearer ${token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                // const permissions = json.menuOptions.filter((permission) => permission.enable === true);
                const permissions = json.menuOptions;
                const allowedPages = permissions.map((item) => item.url);

                localStorage.setItem('menu', allowedPages.toString());
                localStorage.setItem('menu-data', JSON.stringify(permissions));
            })
            .catch((error) => {
                windows.console.log('Error al cargar permisos de usuario', error);
            });
    }

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('user'));
    }
}

export default new AuthService();

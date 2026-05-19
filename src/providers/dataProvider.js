import { fetchEnd, fetchUtils } from 'react-admin';
import { stringify } from 'query-string';

import apiRouter from '../api-router/api-router';
import simplePost from '../services/simplePost';

const apiUrl = '';
const sizeHeader = 'size';
// const httpClient = fetchUtils.fetchJson;
export const httpClient = (url, options = {}) => {
    let data;
    try {
        if (!options.headers) {
            // eslint-disable-next-line no-param-reassign
            options.headers = new Headers({ Accept: 'application/json' });
        }
        const token = localStorage.getItem('token');
        options.headers.set('Authorization', `Bearer ${token}`);
        data = fetchUtils.fetchJson(url, options);
    } catch (e) {
        console.log('Error HttpClient', e);
    }
    return data;
};

export const getUser = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const supplier = localStorage.getItem('supplier');
    const headers = new Headers({
        Accept: 'application/json',
        supplier,
    });
    return {
        user: {
            token: `Bearer ${user.token}`,
            authenticated: true,
        },
        headers,
    };
};

export default {

    getList: (resource, params) => {
        const route = apiRouter.getRoute(resource);
        const responseKey = apiRouter.getResponse(resource);
        const user = getUser();
        const {
            page,
            perPage,
        } = params.pagination;
        const {
            field,
            order,
        } = params.sort;
        const query = {
            sort: JSON.stringify([field, order]),
            page: page - 1,
            size: perPage,
            filter: JSON.stringify(params.filter),
        };
        const url = `${route}?${stringify(query)}`;
        return httpClient(url, user)
            .then((result) => {
                // const count = +result.headers.get(sizeHeader) ? +result.headers.get(sizeHeader) : result.json[responseKey].length;
                // eslint-disable-next-line no-nested-ternary,max-len
                const count = +result.headers.get(sizeHeader) ? +result.headers.get(sizeHeader) : (result.json.length ? result.json.length : result.json[responseKey].length);
                return ({
                    data: result.json[responseKey],
                    total: count,
                });
            })
            .catch((e) => Promise.reject(e));
    },

    getOne: (resource, params) => {
        const route = apiRouter.getRoute(resource);
        const responseKey = apiRouter.getResponse(resource);
        const user = getUser();

        return httpClient(`${route}/${params.id}`, user)
            .then((result) => ({
                data: Array.isArray(result.json[responseKey]) ? result.json[responseKey][0] : result.json[responseKey],
                // data: result.json[responseKey], //
            }))
            .catch((e) => Promise.reject(e));
    },

    getMany: (resource, params) => {
        const route = apiRouter.getRoute(resource);
        const responseKey = apiRouter.getResponse(resource);
        const user = getUser();
        const query = {
            filter: JSON.stringify({ id: params.ids }),
        };
        const url = `${route}?${stringify(query)}`;
        return httpClient(url, user)
            .then(({ json }) => ({ data: json[responseKey] }))
            .catch((e) => {
                console.log(e);
                return Promise.reject(e);
            });
    },

    getManyReference: (resource, params) => {
        const route = apiRouter.getRoute(resource);
        const responseKey = apiRouter.getResponse(resource);
        const user = getUser();
        const {
            page,
            perPage,
        } = params.pagination;
        const {
            field,
            order,
        } = params.sort;
        const query = {
            sort: JSON.stringify([field, order]),
            page: page - 1,
            size: perPage,
            filter: JSON.stringify(params.filter),
        };
        const url = `${route}/${params.id}?${stringify(query)}`;
        return httpClient(url, user)
            .then((result) => {
                const count = result.headers.get(sizeHeader) ? result.headers.get(sizeHeader) : result.json[responseKey].length;
                return ({
                    data: result.json[responseKey],
                    total: count,
                });
            })
            .catch((e) => {
                console.log(e);
                return Promise.reject(e);
            });
    },

    // update: (resource, params) => httpClient(`${resource}/${params.id}`, {
    //     method: 'PUT',
    //     body: JSON.stringify(params.data),
    // })
    //     .then(({ json }) => ({ data: json })),
    // Se modifica porque el ra obtiene el path de los resources, pero las endpoints estan definidos en el api-route
    update: (resource, params) => {
        const route = apiRouter.getRoute(resource);
        const responseKey = apiRouter.getResponse(resource);
        const data = {};
        data[responseKey] = params.data;
        return httpClient(`${route}`, {
            method: 'PUT',
            body: JSON.stringify(data),
            user: getUser().user,
            headers: getUser().headers,
        })
            .then(({ json }) => ({ data: json }))
            .catch((e) => {
                console.log(e);
                return Promise.reject(e);
            });
    },

    updateCustom: (resource, params) => {
        const route = apiRouter.getRoute(resource);
        const responseKey = apiRouter.getResponse(resource);
        const data = {};
        data[responseKey] = params.data;
        return httpClient(`${route}`, {
            method: 'PUT',
            body: JSON.stringify(data),
            user: getUser().user,
            headers: getUser().headers,
        })
            .then((json) => json)
            .catch((e) => {
                console.log(e);
                return Promise.reject(e);
            });
    },

    updateMany: (resource, params) => {
        const query = {
            filter: JSON.stringify({ id: params.ids }),
        };
        return httpClient(`${resource}?${stringify(query)}`, {
            method: 'PUT',
            body: JSON.stringify(params.data),
        })
            .then(({ json }) => ({ data: json }))
            .catch((e) => {
                console.log(e);
                return Promise.reject(e);
            });
    },

    // create: (resource, params) => httpClient(`${resource}`, {
    //     method: 'POST',
    //     body: JSON.stringify(params.data),
    // })
    //     .then(({ json }) => ({
    //         data: {
    //             ...params.data,
    //             id: json.id,
    //         },
    //     })),
    // Se modifica porque el ra obtiene el path de los resources, pero las endpoints estan definidos en el api-route
    // se debe coloca el return para manejar el evento desde la UI
    create: (resource, params) => {
        const route = apiRouter.getRoute(resource);
        const responseKey = apiRouter.getResponse(resource);
        const data = {};
        data[responseKey] = params.data;
        return httpClient(`${route}`, {
            method: 'POST',
            body: JSON.stringify(data),
            user: getUser().user,
            headers: getUser().headers,
        })
            .then((json) => json)
            .catch((e) => { console.log('ERROR', e.message, e.status); return Promise.reject(e); });
    },

    simplePost: (path, body) => httpClient(`${path}`, {
        method: 'POST',
        body: JSON.stringify(body),
        user: getUser().user,
        headers: getUser().headers,
    })
        .then((json) => json)
        .catch((e) => Promise.reject(e)),

    delete: (resource, params) => httpClient(`${resource}/${params.id}`, {
        method: 'DELETE',
    })
        .then(({ json }) => ({ data: json }))
        .catch((e) => {
            console.log(e);
            return Promise.reject(e);
        }),

    deleteMany: (resource, params) => {
        const query = {
            filter: JSON.stringify({ id: params.ids }),
        };
        return httpClient(`${resource}?${stringify(query)}`, {
            method: 'DELETE',
            body: JSON.stringify(params.data),
        })
            .then(({ json }) => ({ data: json }))
            .catch((e) => {
                console.log(e);
                return Promise.reject(e);
            });
    },

};

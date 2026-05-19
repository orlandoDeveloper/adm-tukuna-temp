import { getUser, httpClient } from '../providers/dataProvider';
import apiRouter from '../api-router/api-router';

// const user = JSON.parse(localStorage.getItem('user'));

/**
 * @param path Ejecutar Llamada al endpoint puede contener contener parametros
 * ej: http://<dominio>/recurso
 * ej: http://<dominio>/recurso?filtro=1?filtro=2
 * @returns {Promise<any>} Datos obtenidos desde el endpoint
 * ej: recurso: [datas] => datos = {clave: valor}
 */
const simpleGet = (path) => {
    // Se cambia por problemas con el token de usuario
    // const usettoken = getUser();
    // return fetch(`${path}`, {
    //     headers: usettoken.headers,
    //     user: usettoken.user,
    //     authorization: `Bearer ${usettoken.user.token}`,
    //     method: 'GET',
    // }).then((response) => response.json().then((data) => data)).catch((err) => err);

    // const route = apiRouter.getRoute(resource);
    // const responseKey = apiRouter.getResponse(resource);
    const user = getUser();
    user.headers.set('method', 'GET');
    return httpClient(path, user)
        .then((response) => response.json).catch((err) => err);
};
export default simpleGet;

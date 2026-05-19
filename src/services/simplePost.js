/**
 *
 * @param path URL endpoint para realizar la peticion POST
 * @param body Cuerpo de la peticion
 * @returns {Promise<any>} resultado de peticion
 */
const simplePost = (path, body) => fetch(`${path}`, {
    headers: {
        authorization: `Bearer ${JSON.parse(localStorage.getItem('user'))?.token}`,
        Accept: 'application/json, text/plain',
        'Content-Type': 'application/json;charset=UTF-8',
    },
    method: 'POST',
    body: JSON.stringify(body),
}).then((response) => response.json().then((data) => data)).catch((err) => err);

export default simplePost;

// Proxy
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
    // eslint-disable-next-line no-debugger
    debugger;
    app.use(
        process.env.REACT_APP_API_URL,
        createProxyMiddleware({
            target: process.env.REACT_APP_BACKEND_HOST,
            changeOrigin: true,
        }),
    );
};

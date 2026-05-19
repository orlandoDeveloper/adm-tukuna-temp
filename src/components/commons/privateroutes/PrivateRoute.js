import React from 'react';
import { Route, Redirect } from 'react-router-dom';
import { useSelector } from 'react-redux';

// eslint-disable-next-line import/prefer-default-export
export const PrivateRoute = ({
    render: Component, path, exact, requiredRoles, ...rest
}) => {
    const isAuthenticated = !!localStorage.getItem('user');
    // const allowedPages = useSelector((store) => store.menu.allowedPages);
    const allowedPages = isAuthenticated ? localStorage.getItem('menu').split(',') : [];
    const hasRequiredPath = allowedPages.includes(path);
    const commonPaths = ['/configuration', '/asyncProcess'];
    const menuData = localStorage.getItem('menu-data') !== undefined ? JSON.parse(localStorage.getItem('menu-data')) : [];
    const isEnabledPath = (path) => menuData.find((menu) => menu.url === path && menu.enable === true);

    return (
        <Route
            exact={exact}
            path={path}
            render={(props) => (
                ((isAuthenticated && hasRequiredPath && isEnabledPath(path)) || commonPaths.includes(path))
                    ? < Component {...props} />
                    : <Redirect to={{
                        pathname: isAuthenticated ? '/unauthorized' : '/login',
                        state: { from: props.location },
                    }} />
            )}
        />
    );
};
// export default PrivateRoute;

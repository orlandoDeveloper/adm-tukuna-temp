import React from 'react';
import List from '@material-ui/core/List';
import { ListItem, ListItemText } from '@material-ui/core';
import { useTranslate } from 'react-admin';

const ListHelper = (props) => {
    const { record } = props;
    const translate = useTranslate();
    return (
        <>
            <p>`${translate('recapsQuery.tpoDescripcion')} ${record.tpoDescripcion}` </p>
            <p> `${translate('recapsQuery.cmoDescripcion')} ${record.cmoDescripcion}` </p>
            <p>`${translate('recapsQuery.tdoDescripcion')} ${record.tdoDescripcion}` </p>
            <p>`${translate('recapsQuery.tfaDescripcion')} ${record.tfaDescripcion}` </p>
        </>
    );
};

export const ListHelper2 = (props) => {
    const { record } = props;
    const translate = useTranslate();
    return (
        <List component="nav" aria-label="secondary mailbox folders">
            <ListItem>
                <ListItemText primary={`${translate('recapsQuery.venta')} ${record.venta}`} />
            </ListItem>
            <ListItem>
                <ListItemText primary={`${translate('recapsQuery.iva')} ${record.iva}`} />
            </ListItem>
            <ListItem>
                <ListItemText primary={`${translate('recapsQuery.descuento')} ${record.descuento}`} />
            </ListItem>
        </List>
    );
};
export default ListHelper;

import * as React from 'react';
import {
    Children, cloneElement, useEffect, useState,
} from 'react';
import {
    ShowButton,
    TextField,
    Datagrid,
    Filter,
    TextInput,
    List, DateField, useListContext,
} from 'react-admin';
import { makeStyles } from '@material-ui/core/styles';
import { useDispatch, useSelector } from 'react-redux';

import { setNumeroTarjetaR, setIdentificacionR, setType } from './ClientShowSlice';

const usePostListActionToolbarStyles = makeStyles({
    toolbar: {
        alignItems: 'center',
        display: 'flex',
        marginTop: -1,
        marginBottom: -1,
    },
});

const useStyles = makeStyles((theme) => ({
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    tableCell: {
        maxWidth: 300,
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
    },
}));

const PostListActionToolbar = ({ children, ...props }) => {
    const classes = usePostListActionToolbarStyles();
    return (
        <div className={classes.toolbar}>
            {Children.map(children, (button) => cloneElement(button, props))}
        </div>
    );
};

const ClientList = (props) => {
    const listContext = useListContext();
    const classes = useStyles();
    const dispatch = useDispatch();

    const numeroTarjeta = useSelector((state) => state.returnItemShow.numeroTarjetaR);
    const identificacion = useSelector((state) => state.returnItemShow.identificacionR);
    const filterValues = {};

    const [inputNumeroTarjeta, setInputNumeroTarjeta] = useState('');
    const [inputIdentificacion, setInputIdentificacion] = useState('');

    useEffect(() => {
        if (numeroTarjeta !== '') {
            filterValues.numeroTarjeta = numeroTarjeta;
        }

        if (identificacion !== '') {
            filterValues.identificacion = identificacion;
        }
        return () => {
            dispatch(setIdentificacionR(''));
            dispatch(setNumeroTarjetaR(''));
        };
    }, []);

    useEffect(() => {
        if (inputNumeroTarjeta !== '') {
            setInputIdentificacion('');
            dispatch(setType('NUMERO_TARJETA'));
            dispatch(setNumeroTarjetaR(inputNumeroTarjeta));
        }

        if (inputIdentificacion !== '') {
            setInputNumeroTarjeta('');
            dispatch(setType('IDENTIFICACION'));
            dispatch(setIdentificacionR(inputIdentificacion));
        }
        return () => {
            dispatch(setIdentificacionR(''));
            dispatch(setNumeroTarjetaR(''));
        };
    }, [inputNumeroTarjeta, inputIdentificacion]);

    const ClientFilter = (props) => (
        <Filter {...props}>
            <TextInput source="numeroTarjeta" alwaysOn onBlur={(e) => setInputNumeroTarjeta(e.target.value)} />
            <TextInput source="identificacion" alwaysOn onBlur={(e) => setInputIdentificacion(e.target.value)}/>
        </Filter>
    );

    return <>
        <List {...props} hasCreate={false} hasShow={false} hasList={false} hasEdit={false} exporter={false}
            filterDefaultValues={filterValues}
            bulkActionButtons={false} empty={false} filters={<ClientFilter />} basePath="/clients" resource="clients"
            perPage={10} sort={{ field: 'identificacion', order: 'DESC' }} >
            <Datagrid rowClick="show" >
                <TextField source="numeroTarjeta" headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                <TextField source="identificacion" headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                <TextField source="primerApellido" headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                <TextField source="primerNombre" headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                <TextField source="convenio" headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                {/* <TextField source="tarjetaOrigen" headerClassName={classes.tableHeader} cellClassName={classes.tableCell}/> */}
                <DateField source="fechaCaducidadPlastico" options={{ timeZone: 'UTC' }} headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                <TextField source="productoVitalcard" headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                <PostListActionToolbar>
                    <ShowButton onClick={() => {
                    }}/>
                </PostListActionToolbar>
            </Datagrid>
        </List>
    </>;
};
export default ClientList;

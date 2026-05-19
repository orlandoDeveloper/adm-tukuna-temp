import * as React from 'react';
import {
    Datagrid, ListContextProvider, Pagination, ShowButton, TextField, Title, useNotify, useTranslate,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import { useEffect, useState } from 'react';
import { Card, CardContent, Grid } from '@material-ui/core';
import { useDispatch, useSelector } from 'react-redux';
import { makeStyles } from '@material-ui/core/styles';
import SearchProcess from './SearchProcess';
import { VITAL_CARD_PRC_CLIENTE_GENERICO } from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';
import { setIdentificacionR, setNumeroTarjetaR, setType } from './ProcessShowSlice';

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

const ProcessList = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();
    const [data, setData] = useState([]);

    const numeroTarjeta = useSelector((state) => state.returnParamShow.numeroTarjetaR);
    const identificacion = useSelector((state) => state.returnParamShow.identificacionR);
    const filterValues = {};

    const [inputNumeroTarjeta, setInputNumeroTarjeta] = useState('');
    const [inputIdentificacion, setInputIdentificacion] = useState('');

    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        if (numeroTarjeta !== '') {
            filterValues.numeroTarjeta = inputNumeroTarjeta;
        }
        if (identificacion !== '') {
            filterValues.identificacion = inputIdentificacion;
        }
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
    }, [numeroTarjeta, inputIdentificacion]);

    useEffect(() => {
        handleSearchData(inputIdentificacion, inputNumeroTarjeta, '', '', '', '');
    }, [page, perPage]);

    const handleSearchData = (id, cardNumber, uniqueNumber, surname, secondSurname, firstname) => {
        if (!id && !cardNumber && !uniqueNumber && !surname && !secondSurname && !firstname) {
            return;
        }
        setInputNumeroTarjeta(cardNumber);
        setInputIdentificacion(id);
        // dispatch(setNumeroTarjetaR(inputNumeroTarjeta));
        // dispatch(setIdentificacionR(inputIdentificacion));
        const filterString = JSON.stringify({
            identificacion: id,
            numeroTarjeta: cardNumber,
            numeroUnico: uniqueNumber,
            primerApellido: surname,
            segundoApellido: secondSurname,
            primerNombre: firstname,
        });
        const params = new URLSearchParams({
            filter: filterString,
            page: page - 1,
            size: perPage,
        });

        fetch(`${VITAL_CARD_PRC_CLIENTE_GENERICO}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setData(json.tarjetas);
                // if (data.length > 0) );
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    return <>
        <Title title={translate('process.name')}/>
        <SearchProcess onSearch={handleSearchData} defaultFilter={filterValues}/>
        <br/>
        <Card>
            <CardContent>
                <br/>
                {data.length > 0
                    ? <ListContextProvider value={{
                        data: keyBy(data, 'id'),
                        ids: data.map(({ id }) => id),
                        currentSort: { field: 'id', order: 'ASC' },
                        basePath: '/process',
                        selectedIds: [],
                    }}>
                        <Datagrid >
                            <TextField source="identificacion" label={translate('process.fields.id')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                            <TextField source="numeroTarjeta" label={translate('process.fields.cardNumber')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                            <TextField source="convenio" label={translate('process.fields.convenio')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                            <TextField source="nombreConvenio" label={translate('process.fields.nombreConvenio')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                            <TextField source="primerApellido" label={translate('process.fields.surname')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                            <TextField source="segundoApellido" label={translate('process.fields.secondSurname')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                            <TextField source="primerNombre" label={translate('process.fields.firstname')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                            <TextField source="productoVitalcard" label={translate('process.fields.productVi')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell} sortable={false}/>
                            <ShowButton />
                        </Datagrid>
                        <Pagination
                            page={page}
                            perPage={perPage}
                            setPage={setPage}
                            setPerPage={setPerPage}
                            total={total}
                        />
                    </ListContextProvider >
                    : null}
            </CardContent>
        </Card>
    </>;
};

export default ProcessList;

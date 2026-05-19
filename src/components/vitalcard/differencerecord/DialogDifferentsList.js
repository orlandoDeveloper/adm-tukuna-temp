import React, { useEffect, useState } from 'react';
import keyBy from 'lodash/keyBy';
import {
    Datagrid, DateField, ListContextProvider, NumberField, Pagination, TextField, useNotify, useTranslate,
} from 'react-admin';
import { useDispatch } from 'react-redux';
import { makeStyles } from '@material-ui/core/styles';
import {
    FilledInput, FormControl, Grid, InputAdornment, Typography,
} from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';
import Alert from '@material-ui/lab/Alert';
import { VITAL_CARD_SHOW_DIFFERENT } from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';
import { setIsLoadingButton } from '../../commons/branchcompany/DialogBranchCompanySlice';

const currencyStyle = { style: 'currency', currency: 'USD' };
const useStyles = makeStyles((theme) => ({
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
}));
const DialogDifferentsList = ({ parameter }) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const classes = useStyles();
    const translate = useTranslate();
    const [dataDifferents, setDataDifferents] = useState([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(1000);
    const [perPage, setPerPage] = useState(5);

    const [nombreEmpleado, setNombreEmpleado] = useState('');

    useEffect(() => {
        const filter = { ...parameter };

        if (nombreEmpleado !== '') filter.nombre = nombreEmpleado;

        const params = new URLSearchParams({
            filter: JSON.stringify(filter),
            page: page - 1,
            size: perPage,
        });

        fetch(`${VITAL_CARD_SHOW_DIFFERENT}?${params.toString()}`, {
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
                setDataDifferents(json.diferencias);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    }, [parameter, page, perPage, nombreEmpleado]);

    return <>
        <div>
            <Grid container spacing={2}>
                <Grid item xs={6}>
                    <FormControl variant="filled" hiddenLabel>
                        <FilledInput
                            onChange={(event) => {
                                setNombreEmpleado(event.target.value);
                            }}
                            inputProps={{ style: { textTransform: 'uppercase' } }}
                            // style={{ textTransform: 'none' }}
                            value={nombreEmpleado}
                            id="reference-many-search"
                            endAdornment={
                                <InputAdornment position="end">
                                    <SearchIcon color="disabled" />
                                </InputAdornment>}
                            placeholder={translate('ra.action.search')}
                            margin="dense"
                        />
                    </FormControl>
                </Grid>
            </Grid>
        </div>
        <ListContextProvider value={{
            data: keyBy(dataDifferents, 'id'),
            ids: dataDifferents.map(({ id }) => id),
            currentSort: { field: 'id', order: 'DESC' },
            basePath: '/employees',
            selectedIds: [],
        }}>
            <Datagrid hasBulkActions={false}>
                <TextField source="nempleado" label="Empleado" headerClassName={classes.tableHeader}/>
                <DateField source="fecha" options={{ timeZone: 'UTC' }} headerClassName={classes.tableHeader}/>
                <NumberField source="faltante" options={currencyStyle} headerClassName={classes.tableHeader}/>
                <NumberField source="sobrante" options={currencyStyle} headerClassName={classes.tableHeader}/>
                <DateField source="fechaRegistro" options={{ timeZone: 'UTC' }} showTime={true} headerClassName={classes.tableHeader}/>
                <TextField source="usuario" headerClassName={classes.tableHeader} />
            </Datagrid>
            <Pagination
                page={page}
                perPage={perPage}
                setPage={setPage}
                setPerPage={setPerPage}
                total={total}
            />
        </ListContextProvider >

    </>;
};
export default DialogDifferentsList;

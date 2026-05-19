import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Datagrid,
    ListContextProvider,
    TextField,
    Pagination, useTranslate, useNotify, Loading,
} from 'react-admin';
import {
    Button, Dialog, DialogContent, DialogTitle, Grid, TextField as TextFieldUi, DialogActions, CircularProgress,
} from '@material-ui/core';

import keyBy from 'lodash/keyBy';
import { makeStyles } from '@material-ui/styles';
import {
    VITAL_CARD_PRC_IN_TF_EMPLEADOS, VITAL_CARD_PRC_IN_TF_NUEVO_DUENIO,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120,
        width: '100%',
        fontSize: 12,
    },
}));

const EmpleadosDialog = ({
    openModal, closeModal, tipoFactura, empresa, sucursal, onSuccess,
}) => {
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));
    const classes = useStyles();

    // Modal empleados - Listado de empleados
    const [empleadoList, setEmpleadoList] = useState([]);
    const [empleadoSelectedID, setEmpleadoSelectedID] = useState([]);
    const [empleadoSelected, setEmpleadoSelected] = useState({});

    // Modal empleados - Buscador
    const [codigo, setCodigo] = useState(null);
    const [nombre, setNombre] = useState(null);

    // Modal empleados - Paginador
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(5);
    const [total, setTotal] = useState(0);

    // Modal empleados - Controles visuales
    const [isEnabledSelect, setIsEnabledSelect] = useState(true);
    const [loading, setLoading] = useState(false);
    const [loadingButton, setLoadingButton] = useState(false);

    useEffect(() => {
        if (openModal) {
            getList();
        }
    }, [page, perPage, codigo, nombre, openModal]);

    const getList = () => {
        const request = {};
        if (codigo) {
            request.codigo = codigo;
        }
        if (nombre) {
            request.nombre = nombre;
        }

        const filterString = JSON.stringify(request);
        const params = new URLSearchParams(
            {
                filter: filterString,
                page: page - 1,
                size: perPage,
            },
        );
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_TF_EMPLEADOS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                setTotal(response.headers.get('size'));
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setEmpleadoList(json.empleados);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const agregarDuenio = () => {
        if (empleadoSelected.id && openModal === true) {
            const duenio = {};
            duenio.tipoFactura = tipoFactura;
            duenio.empleado = empleadoSelected.id;
            duenio.empresa = empresa;
            duenio.activo = 'S';
            duenio.sucursal = sucursal;

            const requestBody = {};
            requestBody.duenio = duenio;

            console.log(requestBody);
            setLoadingButton(true);
            fetch(`${VITAL_CARD_PRC_IN_TF_NUEVO_DUENIO}`, {
                headers: {
                    authorization: `Bearer ${user.token}`,
                    Accept: 'application/json, text/plain',
                    'Content-Type': 'application/json;charset=UTF-8',
                },
                method: 'POST',
                body: JSON.stringify(requestBody),
            })
                .then((response) => {
                    if (!response.ok) {
                        throw Error(response.statusText);
                    }
                    return response.json();
                })
                .then((json) => {
                    if (json.excepcion.nivel === levelErrors.INFO) {
                        const key = json.excepcion.id;
                        const message = translate(`${key}`);
                        notify(message, notifyLevel[json.excepcion.nivel]);
                    } else {
                        const key = json.excepcion.id;
                        const message = translate(`${key}`);
                        notify(message, notifyLevel[json.excepcion.nivel]);
                    }
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                . finally(() => {
                    setLoadingButton(false);
                    onSuccess();
                    closeModal();
                });
        }
    };

    const onToggleItemTable = (id, event) => {
        const isSelected = empleadoSelectedID.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const record = empleadoSelectedID.filter((data) => data !== id);
            setEmpleadoSelectedID(record);
            setIsEnabledSelect(true);
        } else {
            setEmpleadoSelectedID([id]);
            const index = empleadoList.findIndex((data) => data.id === id);
            setEmpleadoSelected(empleadoList[index]);
            setIsEnabledSelect(false);
        }
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'md'} onClose={closeModal}>
            <DialogTitle>{translate('intf.fields.empleados')}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={6}>
                        <TextFieldUi label={translate('intf.fields.codigo')} size="small"
                            value ={codigo} onChange={(e) => setCodigo(e.target.value)} fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi label={translate('intf.fields.nombre')} size="small"
                            value ={nombre} onChange={(e) => setNombre(e.target.value)} fullWidth/>
                    </Grid>
                    <Grid item md={12}>
                        {
                            loading ? <Loading /> : <ListContextProvider value={{
                                data: keyBy(empleadoList, 'id'),
                                ids: empleadoList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/',
                                selectedIds: empleadoSelectedID,
                            }}>
                                <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                    <TextField source="id" label={translate('intf.fields.codigo')}/>
                                    <TextField source="descripcion" label={translate('intf.fields.nombre')}/>
                                </Datagrid>
                                <Pagination
                                    page={page}
                                    perPage={perPage}
                                    setPage={setPage}
                                    total={total}
                                    setPerPage={setPerPage}
                                />
                            </ListContextProvider >}
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button variant="contained"color="primary" disabled={isEnabledSelect} onClick={agregarDuenio}> { loadingButton ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('intf.actions.agregar')}</Button>
                <Button onClick={closeModal} variant="contained">{translate('intf.actions.cancelar')}</Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default EmpleadosDialog;

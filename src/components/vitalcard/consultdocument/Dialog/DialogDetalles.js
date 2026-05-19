import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    useTranslate, useNotify, ListContextProvider, Datagrid, TextField,
} from 'react-admin';
import {
    Button,
    Dialog,
    DialogContent,
    DialogTitle,
    Grid,
    TextField as TextFieldUi,
    DialogActions,
    Checkbox,
    FormControlLabel,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import keyBy from 'lodash/keyBy';
import {
    VITAL_CARD_PRC_IN_DC1_DETALLE_PRODUCTO, VITAL_CARD_PRC_IN_DC1_DETALLE_SERVICIO,
} from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: 10,
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
        width: '100%',
    },
    button: {
        marginTop: '20px',
    },
}));

const DialogDetalles = ({
    openModal, closeModal, factura,
}) => {
    const classes = useStyles();
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));

    const [detalleProductoList, setDetalleProductoList] = useState([]);
    const [detalleServicioList, setDetalleServicioList] = useState([]);

    useEffect(() => {
        getDetalleProducto();
    }, [openModal]);

    const getDetalleProducto = () => {
        const filterStringDfp = JSON.stringify({
            documentoVenta: factura.documentoVenta,
            farmacia: factura.farmacia,
        });
        const paramsDfp = new URLSearchParams(
            {
                filter: filterStringDfp,
                page: 0,
                size: 10000,
            },
        );

        fetch(`${VITAL_CARD_PRC_IN_DC1_DETALLE_PRODUCTO}?${paramsDfp.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setDetalleProductoList(json.detalleProductos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });

        fetch(`${VITAL_CARD_PRC_IN_DC1_DETALLE_SERVICIO}?${paramsDfp.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setDetalleServicioList(json.detalleServicios);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'md'} onClose={closeModal}>
            <DialogTitle>Consulta de documentos individuales</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12}>
                        <div style={ detalleProductoList ? {
                            flex: '1 1 auto',
                            overflowY: 'scroll',
                            overflowX: 'hidden',
                            height: '200px',
                        } : null}>
                            <ListContextProvider value={{
                                data: keyBy(detalleProductoList, 'id'),
                                ids: detalleProductoList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'ASC' },
                                basePath: '/barridoRecaps',
                                selectedIds: [],
                            }}>
                                <Datagrid>
                                    <TextField source="itemPresentacion" label={translate('incd1.fields.producto')}/>
                                    <TextField source="cantidad" label={translate('incd1.fields.cantidad')}/>
                                    <TextField source="venta" label={translate('incd1.fields.venta')}/>
                                    <TextField source="porcentajeIva" label={translate('incd1.fields.porcentajeIva')}/>
                                    <TextField source="secContableNombre" label={translate('incd1.fields.seccionVTA')}/>
                                    <TextField source="secContableNombre" label={translate('incd1.fields.secbodhoy')}/>
                                    <TextField source="descuentoTc" label={translate('incd1.fields.dctoTC')}/>
                                </Datagrid>
                            </ListContextProvider >
                        </div>
                    </Grid>
                    <Grid item md={12}>
                        <div style={ detalleServicioList ? {
                            flex: '1 1 auto',
                            overflowY: 'scroll',
                            overflowX: 'hidden',
                            height: '200px',
                        } : null}>
                            <ListContextProvider value={{
                                data: keyBy(detalleServicioList, 'id'),
                                ids: detalleServicioList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'ASC' },
                                basePath: '/barridoRecaps',
                                selectedIds: [],
                            }}>
                                <Datagrid>
                                    <TextField source="servicio" label={translate('incd1.fields.servicio')}/>
                                    <TextField source="cantidad" label={translate('incd1.fields.cantidad')}/>
                                    <TextField source="venta" label={translate('incd1.fields.venta')}/>
                                    <TextField source="porcentajeIva" label={translate('incd1.fields.porcentajeIva')}/>
                                </Datagrid>
                            </ListContextProvider >
                        </div>
                    </Grid>
                </Grid>

            </DialogContent>
            <DialogActions>
                <Button
                    onClick={closeModal}
                    variant="contained"
                >
                    Salir
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogDetalles;

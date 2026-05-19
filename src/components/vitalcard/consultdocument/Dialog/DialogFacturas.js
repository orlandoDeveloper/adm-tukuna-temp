import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    useTranslate, useNotify, ListContextProvider, Datagrid, TextField, Loading,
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
import { VITAL_CARD_PRC_IN_DC1_DETALLE_FORMA_PAGO } from '../../../../api-router/api-router';
import DialogDetalles from './DialogDetalles';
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
    list: {
        height: '350px',
        overflow: 'auto',
    },
}));

const DialogFactura = ({
    openModal, closeModal, farmacia, facturaList,
}) => {
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));

    const [formaPagoList, setFormaPagoList] = useState([]);

    const [selected, setSelected] = useState({});
    const [selectedId, setSelectedId] = useState([]);

    const [selectedFormaPago, setSelectedFormaPago] = useState({});
    const [selectedFormaPagoId, setSelectedFormaPagoId] = useState([]);

    const [loading, setLoading] = useState(false);

    const canalVenta = [
        { value: 'F', descripcion: 'Farmacias' },
        { value: 'D', descripcion: 'Call Center' },
        { value: 'I', descripcion: 'Internet' },
        { value: 'B', descripcion: 'Bodega' },
        { value: 'W', descripcion: 'Carrito de compras' },
        { value: 'POS', descripcion: 'Farmacias' }, // Se agrega por ser un canal de venta con integracion GEO cambiado por Edwin Leon
        { value: '-', descripcion: 'Sin Canal' },
        { value: '', descripcion: 'Sin Canal' },
        { value: 'WEB', descripcion: 'Web' },
        { value: 'CCT', descripcion: 'Call Center' },
    ];

    useEffect(() => {
        getDetalleFormaPago();
    }, [selected, facturaList]);

    const getDetalleFormaPago = () => {
        const filterStringDfp = JSON.stringify({
            documentoVenta: selected.documentoVenta,
            farmacia: selected.farmacia,
            tipoMovimiento: selected.tipoMovimiento,
            clasificacionMovimiento: selected.clasificacionMovimiento,
        });
        const paramsDfp = new URLSearchParams(
            {
                filter: filterStringDfp,
                page: 0,
                size: 10000,
            },
        );
        setLoading(true);
        setSelectedFormaPagoId([]);
        setSelectedFormaPago(undefined);
        fetch(`${VITAL_CARD_PRC_IN_DC1_DETALLE_FORMA_PAGO}?${paramsDfp.toString()}`, {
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
                setFormaPagoList(json.formasPago);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const [modal, setModal] = useState(false);

    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '340px',
    };
    const divListStylesFP = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '240px',
    };

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const record = selectedId.filter((data) => data !== id);
            setSelectedId(record);
            setSelected({});
        } else {
            setSelectedId([id]);
            const index = facturaList.findIndex((data) => data.id === id);
            setSelected(facturaList[index]);
        }
    };

    const onToggleItemTableFP = (id) => {
        const isSelected = selectedFormaPagoId.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const record = selectedFormaPagoId.filter((data) => data !== id);
            setSelectedFormaPagoId(record);
            setSelectedFormaPago({});
        } else {
            setSelectedFormaPagoId([id]);
            const index = formaPagoList.findIndex((data) => data.id === id);
            setSelectedFormaPago(formaPagoList[index]);
        }
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'md'} onClose={closeModal}>
            <DialogTitle>{`Consulta de documentos individuales ${farmacia?.nombre}`}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={3}>
                        <div style={divListStyles}>
                            <div style={ facturaList.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowY: 'scroll',
                                    overflowX: 'hidden',
                                    height: '345px',
                                } : null}>
                                <ListContextProvider value={{
                                    data: keyBy(facturaList, 'id'),
                                    ids: facturaList.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/employees',
                                    selectedIds: selectedId,
                                }}>
                                    <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                        <TextField source="documentoVenta" label={translate('incd1.fields.doc')}/>
                                    </Datagrid>
                                </ListContextProvider >
                            </div>
                        </div>
                    </Grid>
                    <Grid item md={9}>
                        <Grid container spacing={2}>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.tipoMovimiento')}
                                    value={selected && selected.tipoMovimiento ? (`${selected.tmCodigo} ${selected.tipoMovimiento}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.clasMovimiento')}
                                    value={selected && selected.clasificacionMovimiento ? (`${selected.clasificacionMovimiento}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.numeroSRI')}
                                    value={selected && selected.numeroSri ? (`${selected.numeroSri}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.fecha')}
                                    size={'small'}
                                    value={selected && selected.fecha ? (`${selected.fecha}`) : ''}
                                    disabled={true}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>

                            <Grid item md={3}>
                                <FormControlLabel
                                    control={<Checkbox size={'small'} checked={(selected && selected.tratamientoContinuo === 'S')} name="complete" />}
                                    label={translate('incd1.fields.tContinuo')}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <FormControlLabel
                                    control={<Checkbox size={'small'} checked={(selected && selected.donacion === 'S')} name="complete" />}
                                    label={translate('incd1.fields.donacion')}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <FormControlLabel
                                    control={<Checkbox size={'small'} checked={(selected && selected.cancelada === 'S')} name="complete" />}
                                    label={translate('incd1.fields.cancelada')}
                                />
                            </Grid>
                            <Grid item md={3}></Grid>

                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.ventaTotal')}
                                    value={selected && selected.ventaTotalFactura ? (`${selected.ventaTotalFactura}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.iva')}
                                    value={selected && selected.valorIva ? (`${selected.valorIva}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.canalVenta')}
                                    value={selected && selected.canalVenta
                                        ? canalVenta.find((element) => element.value === selected.canalVenta).descripcion : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.refer')}
                                    value={selected && selected.referencia ? (`${selected.referencia}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>

                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.cobradoPor')}
                                    value={selected && selected.cajera ? (`${selected.cajera}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.aed')}
                                    value={selected && selected.empleadoEntrega ? (`${selected.empleadoEntrega}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>

                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.cancelacion')}
                                    value={selected && selected.cajeroCancela ? (`${selected.cajeroCancela}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel
                                    control={<Checkbox size={'small'} checked={(selected && selected.generoNotaCredito === 'S')} name="complete" />}
                                    label={translate('incd1.fields.generoNC')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.docDevuelto')}
                                    value={selected && selected.documentoVentaPadre ? (`${selected.documentoVentaPadre}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.docDevueltoDetalle') }
                                    value={selected && selected.canjeadapor ? (`${selected.canjeadapor}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>

                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('incd1.fields.devCajero')}
                                    value={selected && selected.devCajero ? (`${selected.devCajero}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('incd1.fields.nroNc')}
                                    value={selected && selected.notascr ? (`${selected.notascr}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('incd1.fields.pagoABF')}
                                    value={selected && selected.pagoAbf ? (`${selected.pagoAbf}`) : ''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>

                        </Grid>
                    </Grid>
                </Grid>
                <br/>
                <Grid container spacing={2}>
                    <Grid item md={3}>
                        <div style={divListStylesFP}>
                            <div style={ formaPagoList.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowY: 'scroll',
                                    overflowX: 'hidden',
                                    height: '235px',
                                } : null}>
                                {
                                    loading ? <Loading/>
                                        : <ListContextProvider value={{
                                            data: keyBy(formaPagoList, 'id'),
                                            ids: formaPagoList.map(({ id }) => id),
                                            currentSort: { field: 'id', order: 'DESC' },
                                            basePath: '/employees',
                                            selectedIds: selectedFormaPagoId,
                                        }}>
                                            <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTableFP}>
                                                <TextField source="fpDescripcion"
                                                    label={translate('incd1.fields.formaPago')}/>
                                            </Datagrid>
                                        </ListContextProvider>
                                }
                            </div>
                        </div>
                    </Grid>
                    <Grid item md={9}>
                        {selectedFormaPago?.mdDescripcion ? <Grid container spacing={2}>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.medioDcto')}
                                    value={selectedFormaPago?.mdDescripcion ? selectedFormaPago.mdDescripcion : null}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.venta')}
                                    value={selectedFormaPago?.ventaFactura ? selectedFormaPago.ventaFactura : null}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.cuenta')}
                                    value={selectedFormaPago && selectedFormaPago.cuenta ? selectedFormaPago.cuenta : null}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.numeroCheque')}
                                    value={selectedFormaPago && selectedFormaPago.numeroCheque ? selectedFormaPago.numeroCheque : null}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.cliente')}
                                    value={selectedFormaPago && selectedFormaPago.cliente ? selectedFormaPago.cliente : null}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.empleadoEmpresa')}
                                    value={selectedFormaPago && selectedFormaPago.nombreCliente ? selectedFormaPago.nombreCliente : null}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={12}>
                                <TextFieldUi
                                    label={translate('incd1.fields.empleado')}
                                    value={selectedFormaPago && selectedFormaPago.nombreEmpleado ? selectedFormaPago.nombreEmpleado : null}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={12}>
                                <TextFieldUi
                                    label={translate('incd1.fields.tarjetaCredito')}
                                    value={selectedFormaPago ? `${selectedFormaPago?.nombreTarjeta ? selectedFormaPago?.nombreTarjeta : ''} / ${selectedFormaPago?.descripcionTarjeta ? selectedFormaPago?.descripcionTarjeta : ''} / ${selectedFormaPago?.tarjetaCredito ? selectedFormaPago?.tarjetaCredito : ''}` : null}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                        </Grid> : <Grid container spacing={2}>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.medioDcto')}
                                    value={''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.venta')}
                                    value={''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.cuenta')}
                                    value={''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.numeroCheque')}
                                    value={''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.cliente')}
                                    value={''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.empleadoEmpresa')}
                                    value={''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={12}>
                                <TextFieldUi
                                    label={translate('incd1.fields.empleado')}
                                    value={''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item md={12}>
                                <TextFieldUi
                                    label={translate('incd1.fields.tarjetaCredito')}
                                    value={''}
                                    disabled={true}
                                    size={'small'}
                                    fullWidth
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        style: {
                                            height: 20,
                                            padding: '0 ',
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                        </Grid>}
                    </Grid>
                </Grid>

            </DialogContent>
            <DialogActions>
                <Button
                    type="button"
                    color='primary'
                    variant="contained"
                    disabled={!selectedId.length}
                    onClick={() => { setModal(true); }}
                    style={{ width: 'auto' }}
                >Consultar detalles</Button>
                <Button
                    onClick={() => {
                        closeModal();
                        setSelectedFormaPagoId([]);
                        setSelectedFormaPago({});
                        setSelectedId([]);
                        setSelected({});
                    }
                    }
                    variant="contained"
                >
                    Salir
                </Button>
            </DialogActions>
        </Dialog>

        <DialogDetalles openModal={modal} closeModal={() => {
            setModal(false);
        }} factura={selected}/>
    </>;
};

export default DialogFactura;

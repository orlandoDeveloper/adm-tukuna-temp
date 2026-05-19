import * as React from 'react';

import {
    Button,
    Dialog,
    DialogContent, DialogActions,
    DialogTitle, Grid, TextField as TextFieldUi, CircularProgress,
} from '@material-ui/core';
import {
    Datagrid,
    ListContextProvider, TextField,
    useNotify,
    useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';
import Checkbox from '@material-ui/core/Checkbox';
import AddIcon from '@material-ui/icons/Add';
import { makeStyles } from '@material-ui/core/styles';
import keyBy from 'lodash/keyBy';
import simpleGet from '../../../../services/simpleGet';
import {
    VITAL_CARD_PRC_INCXCP_CALCULO_PAGO, VITAL_CARD_PRC_INCXCP_MATCH, VITAL_CARD_PRC_INCXCP_VAL_APAGAR_DOC,
    VITAL_CARD_PRC_INCXCP_VAL_MARCA_DOC,
} from '../../../../api-router/api-router';
import simplePost from '../../../../services/simplePost';
import DialogPaymentCalc from './DialogPaymentCalc';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import DialogNuevoValor from './DialogNuevoValor';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: 10,
        backgroundColor: theme.palette.background.paper,
    },
}));

const DialogPaymentRegister = ({
    openModal, closeModal, client, documents, empresa, suc, tipoFactura, grupoCliente, setDocument,
}) => {
    const translate = useTranslate();
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const classes = useStyles();

    const [tipoDocumento, setTipoDocumento] = useState('');
    const [fecha, setFecha] = useState('');
    const [totalDocumento, setTotalDocumento] = useState('');
    const [totalAC, setTotalAC] = useState('');
    const [sucursal, setSucursal] = useState('');
    const [cruzarCon, setCruzarCon] = useState('');

    const [desc, setDesc] = useState(0);

    const [loadingRegistrarPago, setLoadingRegistrarPago] = useState(false);
    const [loadingCheckPago, setLoadingCheckPago] = useState(false);

    const [loadingCheckMarca, setLoadingCheckMarca] = useState(false);

    // Controles para abrir y cerrar modales
    const [modalDetallePago, setModalDetallePago] = useState(false);
    const [modalNuevoValor, setModalNuevoValor] = useState(false);

    // Variable para el detalle del pago
    const [detallePago, setDetallePago] = useState({ });

    useEffect(() => {
        setTipoDocumento('');
        setFecha('');
        setTotalDocumento('');
        setTotalAC('');
        setSucursal('');
        setCruzarCon('');
    }, [openModal]);

    const calcularPago = () => {
        const body = {
            empresa,
            tipoFactura: tipoFactura.id,
            documentos: documents,
            totalACobrar: totalAC,
            cliente: client.id,
            fechaContabilizacion: tipoFactura.fechaContabilizacion,
        };
        setLoadingRegistrarPago(true);
        simplePost(VITAL_CARD_PRC_INCXCP_CALCULO_PAGO, body).then((result) => {
            if (result.excepcion.nivel === levelErrors.INFO) {
                setModalDetallePago(true);
                setDetallePago(result);
            } else {
                const key = result.excepcion.id;
                const message = translate(`${key}`);
                notify(message, notifyLevel[result.excepcion.level]);
            }
        }).finally(() => {
            setLoadingRegistrarPago(false);
        });
    };

    const match = () => {
        const body = {
            documentos: documents,
        };
        setLoadingCheckPago(true);
        simplePost(VITAL_CARD_PRC_INCXCP_MATCH, body).then((result) => {
            // if (result.excepcion?.nivel === levelErrors.INFO) {
            if (result.excepcion && result.excepcion.nivel === levelErrors.INFO) {
                setDesc(result.descuento);
                setTotalAC(result.totalACobrar);
                setDocument(result.documentos);
                // documents = result.documentos;
                const key = result.excepcion.id; // incxcp.name
                const message = translate(`${key}`);
                notify(message, notifyLevel[result.excepcion.level]);
            } else if (result.excepcion !== null) {
                const key = result.excepcion.id;
                const message = translate(`${key}`);
                notify(message, notifyLevel[result.excepcion.level]);
            } else {
                notify('Falta de informacion para procesar', notifyLevel.warning);
            }
        }).finally(() => {
            setLoadingCheckPago(false);
        });
    };

    const CheckMarca = ({ record = {}, source }) => {
        const theRecord = { ...record };

        if (record[source] === 'S') {
            theRecord[source] = true;
        } else {
            theRecord[source] = false;
        }

        function f() {
            console.log(record);
            if (record.marca === 'S') {
                record.marca = 'N';
            } else {
                record.marca = 'S';
            }

            const request = {};
            if (record.asiento) {
                request.asiento = record.asiento;
            }
            request.marca = record.marca;
            request.descuento = desc;
            request.saldo = record.saldo;
            request.suma = record.suma;
            if (record.acobrar) {
                request.aCobrar = record.acobrar;
            }

            if (record.acobrar === 0 || record.acobrar === null) {
                request.aCobrar = 0;
            }

            if (totalAC) {
                request.totalACobrar = totalAC;
            }

            const params = new URLSearchParams(request);
            setLoadingCheckMarca(true);
            simpleGet(`${VITAL_CARD_PRC_INCXCP_VAL_MARCA_DOC}?${params.toString()}`).then((response) => {
                console.log(response);
                if (response && response.excepcion && response.excepcion.nivel === 'INFO') {
                    const index = documents.findIndex((data) => data.id === record.id);
                    documents[index].acobrar = response.acobrar;

                    if (record.marca === 'S') {
                        documents[index].marca = 'S';
                    }

                    setTotalAC(response.totalACobrar);
                    setTipoDocumento(record.tipoDocumento);
                    setFecha(record.fecha);
                    setTotalDocumento(record.saldo);
                    setSucursal(record.nsucursal);
                    setCruzarCon(record.cruzar);
                } else {
                    const key = response.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[response.excepcion.level]);
                }
            }).finally(() => setLoadingCheckMarca(false));
        }

        return <>
            { loadingCheckMarca
                ? <CircularProgress className={classes.circularProgress} color="inherit" />
                : <Checkbox checked={theRecord[source]} onClick={f} color="primary"/>}
        </>;
    };

    const TextACobrar = ({ record = {}, source }) => <>
        <label>{record?.acobrar} <Button startIcon={ <AddIcon/>} onClick={() => {
            setSelected(record);
            setModalNuevoValor(true);
        }}></Button></label>
    </>;

    const [selected, setSelected] = useState('');
    const [valor, setValor] = useState('');

    const checkasd = (newvalor) => {
        const index = documents.findIndex((data) => data.id === selected.id);
        documents[index].marca = 'S';
        const request = {};
        if (documents[index].asiento) {
            request.asiento = documents[index].asiento;
        }
        request.saldo = documents[index].saldo;
        request.suma = documents[index].suma;
        if (documents[index].acobrar) {
            request.aCobrarAnt = documents[index].acobrar;
        }
        request.aCobrar = newvalor;
        if (totalAC) {
            request.totalACobrar = totalAC;
        }
        const params = new URLSearchParams(request);
        simpleGet(`${VITAL_CARD_PRC_INCXCP_VAL_APAGAR_DOC}?${params.toString()}`).then((response) => {
            if (response && response.excepcion && response.excepcion.nivel === 'INFO') {
                documents[index].acobrar = response.acobrar;
                setTotalAC(response.totalACobrar);
                setTipoDocumento(documents[index].tipoDocumento);
                setFecha(documents[index].fecha);
                setTotalDocumento(documents[index].saldo);
                setSucursal(documents[index].nsucursal);
                setCruzarCon(documents[index].cruzar);
            } else {
                const key = response.excepcion.id;
                const message = translate(`${key}`);
                notify(message, notifyLevel[response.excepcion.level]);
            }
        }).finally(() => setModalNuevoValor(false));
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'md'}>
            <DialogTitle>{translate('incxcp.actions.registerPayment')}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 18,
                                padding: '0 ',
                                fontSize: 12,
                            },
                        }} size="small" value={client?.nombreBanco} label={translate('incxcp.fields.client')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={12} xs={12}>
                        {
                            documents.length > 0 ? <div style={ documents.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowY: 'scroll',
                                    overflowX: 'hidden',
                                    height: '250px',
                                } : null}>

                                <ListContextProvider value={{
                                    data: keyBy(documents, 'id'),
                                    ids: documents.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/',
                                    selectedIds: [],
                                }}>
                                    <Datagrid>
                                        <TextField source="documento" label={translate('incxcp.fields.documento')} />
                                        <CheckMarca source="marca" label={translate('incxcp.fields.marca')} />
                                        <TextField source="cuota" label={translate('incxcp.fields.cuota')} />
                                        <TextField source="fechaVencimiento" label={translate('incxcp.fields.vencimiento')} />
                                        <TextField source="valor" label={translate('incxcp.fields.valor')} />
                                        <TextField source="saldo" label={translate('incxcp.fields.saldo')} />
                                        <TextACobrar source="acobrar" label={translate('incxcp.fields.acobrar')} />
                                    </Datagrid>
                                </ListContextProvider >

                            </div>
                                : null
                        }
                    </Grid>

                    <Grid item md={4} xs={4}>
                        <TextFieldUi size="small"
                            inputProps={{
                                style: {
                                    height: 18,
                                    padding: '0 ',
                                    fontSize: 12,
                                },
                            }} value={tipoDocumento} label={translate('incxcp.fields.tipoDocumento')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={4} xs={4}>
                        <TextFieldUi
                            inputProps={{
                                style: {
                                    height: 18,
                                    padding: '0 ',
                                    fontSize: 12,
                                },
                            }} size="small" value={fecha} label={translate('incxcp.fields.fecha')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={4} xs={4}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 18,
                                padding: '0 ',
                                fontSize: 12,
                            },
                        }} size="small" value={totalDocumento} label={translate('incxcp.fields.totalDocumento')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={4} xs={4}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 18,
                                padding: '0 ',
                                fontSize: 12,
                            },
                        }} size="small" value={totalAC} label={translate('incxcp.fields.totalACobrar')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={4} xs={4}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 18,
                                padding: '0 ',
                                fontSize: 12,
                            },
                        }} size="small" value={sucursal} label={translate('incxcp.fields.sucursal')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    {
                        cruzarCon ? <Grid item md={4} xs={4}>
                            <TextFieldUi inputProps={{
                                style: {
                                    height: 18,
                                    padding: '0 ',
                                    fontSize: 12,
                                },
                            }} size="small" value={cruzarCon} label={translate('incxcp.fields.cruzarCon')}
                            InputLabelProps={{ shrink: true }} fullWidth/>
                        </Grid> : null
                    }
                </Grid>

            </DialogContent>
            <DialogActions>

                <Button
                    variant="contained"
                    color="primary"
                    onClick={calcularPago}
                    fullWidth>{ loadingRegistrarPago
                        ? <CircularProgress className={classes.circularProgress} color="inherit" />
                        : translate('incxcp.actions.registerPayment') }
                </Button>

                <Button
                    variant="contained"
                    color="primary"
                    onClick={match}
                    fullWidth>{ loadingCheckPago
                        ? <CircularProgress className={classes.circularProgress} color="inherit" />
                        : translate('incxcp.actions.match') }
                </Button>

                <Button
                    variant="contained"
                    size="small"
                    onClick={closeModal}
                    fullWidth>{translate('incxcp.actions.cancel')}
                </Button>

            </DialogActions>
        </Dialog>
        {detallePago.pago
            ? <DialogPaymentCalc
                openModal={modalDetallePago}
                closeModal={() => { setModalDetallePago(false); closeModal(); }}
                detallePago={detallePago}
                tipoFactura={tipoFactura}
                empresa={empresa}
                sucursal={suc}
                grupoCliente={grupoCliente}
                cliente={client}
                documentos={documents}
                clientePlanC={client.clientesPlanC}
            /> : null}
        <DialogNuevoValor
            openModal={modalNuevoValor}
            closeModal={() => setModalNuevoValor(false)}
            handeValue={checkasd}
        />
    </>;
};

export default DialogPaymentRegister;

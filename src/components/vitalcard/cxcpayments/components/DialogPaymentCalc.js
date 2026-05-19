import * as React from 'react';
import { useNotify, useTranslate } from 'react-admin';
import {
    Button,
    Dialog, DialogContent, DialogTitle, Grid, TextField as TextFieldUi,
} from '@material-ui/core';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';

import { useEffect, useState } from 'react';
import DialogActions from '@material-ui/core/DialogActions';
import OutlinedDiv from '../../../shared/outines/OutlinedDiv';
import simpleGet from '../../../../services/simpleGet';
import {
    VITAL_CARD_PRC_INCXCP_GUARDAR_PAGO,
    VITAL_CARD_PRC_INCXCP_RECIBO_PAGO,
    VITAL_CARD_PRC_VALIDAR_FECHA_PAGO,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import simplePost from '../../../../services/simplePost';
import DialogAsientos from './DialogAsientos';
import PDFViewerBASE64 from '../../../shared/PDFViewer/PDFViewerBASE64';

const DialogPaymentCalc = ({
    openModal, closeModal, detallePago, tipoFactura, empresa, sucursal, grupoCliente, cliente, documentos, clientePlanC,
}) => {
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));
    const { pago } = detallePago;

    const [fechaPago, setFechaPago] = useState(pago.fecha);
    const [valorRecibido, setValorRecibido] = useState('');
    const [valor, setValor] = useState('');
    const [valorRetencion, setValorRetencion] = useState('');
    const [valorRetencionIva, setValorRetencionIva] = useState('');
    const [valorNc, setValorNc] = useState('');
    const [valorIvaComision, setValorIvaComision] = useState('');
    const [noLiquidacion, setNoLiquidacion] = useState(0);

    // Variables para control de pantalla
    const [hayRetencion, setHayRetencion] = useState(false);
    const [retieneIva, setRetieneIva] = useState(true);
    const [generaNC, setgenerarNC] = useState(false);
    const [numeroLiquidacion, setNumeroLiquidacion] = useState(false);

    // Controles para abrir y cerrar modales
    const [modalAsiento, setModalAsiento] = useState(false);

    // Variable para el detalle del pago
    const [asiento, setAsiento] = useState({ });

    const [name, setName] = useState('');
    const [file, setFile] = useState('');
    const [modalPdf, setModalPdf] = useState(false);

    useEffect(() => {
        setFechaPago(pago.fecha);

        if (pago.valorRecibido === null) {
            setValorRecibido('');
        } else {
            setValorRecibido(pago.valorRecibido);
        }

        setValor(pago.valor);
        setValorRetencion(pago.valorRetencion);
        setValorRetencionIva(pago.valorRetencionIva);
        setValorNc(pago.valorNc);
        setValorIvaComision(pago.valorIvaComision);
        if (pago.noLiquidacion) {
            setNoLiquidacion(pago.noLiquidacion);
        } else {
            setNoLiquidacion(0);
        }
        if (pago.retencionFuente === 'S') {
            setHayRetencion(true);
        } else {
            pago.retencionFuente = 'N';
            setHayRetencion(false);
            setValorRetencion(0);
        }
        if (pago.retencionIva === 'S') {
            setRetieneIva(true);
        } else {
            pago.retencionIva = 'N';
            setRetieneIva(true);
            setValorRetencionIva(0);
        }
        if (pago.notaCredito === 'S') {
            setgenerarNC(true);
        } else {
            pago.notaCredito = 'N';
            setgenerarNC(false);
            setValorNc(0);
        }

        if (pago.valorIvaComision === null) {
            setValorIvaComision(0);
        }
    }, [detallePago]);

    const registrarPago = () => {
        pago.valorRecibido = valorRecibido;
        pago.valor = valor;
        pago.valorRetencion = valorRetencion;
        pago.valorRetencionIva = valorRetencionIva;
        pago.valorNc = valorNc;
        pago.valorIvaComision = valorIvaComision;
        pago.noLiquidacion = noLiquidacion;

        if (numeroLiquidacion) {
            pago.liquidacion = 'S';
        } else {
            pago.liquidacion = 'N';
        }

        if (!pago.notaCredito) {
            pago.notaCredito = 'N';
        }

        if (hayRetencion) {
            pago.retencionFuente = 'S';
        } else {
            pago.retencionFuente = 'N';
        }

        if (retieneIva) {
            pago.retencionIva = 'S';
        } else {
            pago.retencionIva = 'N';
        }

        if (generaNC) {
            pago.notaCredito = 'S';
        } else {
            pago.notaCredito = 'N';
        }

        pago.clientePiloto = 0;

        const body = {
            empresa,
            sucursal,
            tipoFactura: tipoFactura.id,
            grupoCliente: grupoCliente.id,
            cliente: cliente.id,
            puntoVenta: tipoFactura.puntoVenta,
            clientePlanC,
            pago,
            documentos,
            clienteTercero: cliente.tercero,
        };

        if (pago.liquidacion === 'S' && pago.noLiquidacion === 0) {
            notify('Ingrese el número de Liquidación o Caso contrario quite el check de No. de Liquidación', notifyLevel.INFO);
            return;
        }

        simplePost(VITAL_CARD_PRC_INCXCP_GUARDAR_PAGO, body).then((result) => {
            if (result.excepcion?.id === 'incxcp.calPay.ok') {
                setAsiento(result);
                const npago = result.asiento.pago;
                window.alert(translate('incxcp.fields.prepare') + npago);

                const params = new URLSearchParams({
                    empresa,
                    documento: result.pago.documento,
                });

                fetch(`${VITAL_CARD_PRC_INCXCP_RECIBO_PAGO}?${params.toString()}`, {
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
                        if (json.alert.level === levelErrors.INFO) {
                            setName(json.name);
                            setFile(json.file.content);
                            setModalPdf(true);
                        } else {
                            setModalAsiento(true);
                            closeModal();
                            notify('Error al generar recibo', notifyLevel.ERROR);
                        }
                    })
                    .catch((error) => {
                        notify('Error inesperado en el servidor', notifyLevel.ERROR);
                    })
                    .finally(() => {

                    });

                setModalAsiento(true);
                closeModal();
            } else {
                const key = result.excepcion?.id;
                const message = translate(`${key}`);
                notify(message, notifyLevel[result.excepcion.level]);
            }
        }).finally(() => {
            setValorRetencion('');
            setValorRetencionIva('');
            setValorNc('');
            setValorIvaComision('');
            setNoLiquidacion('');
        });
    };

    const validarFecha = (e) => {
        setFechaPago(e.target.value);
        const params = new URLSearchParams({
            fecha: fechaPago, fechaContabilizacion: tipoFactura.fechaContabilizacion, descripcionPago: pago.descripcionPago,
        });
        simpleGet(`${VITAL_CARD_PRC_VALIDAR_FECHA_PAGO}?${params.toString()}`).then((response) => {
            const key = response.excepcion.id;
            const message = translate(`${key}`);
            if (response.excepcion.id === 'incxcp.datePay.ok') {
                pago.descripcionPago = response.descripcionPago;
                pago.descripcionPago1 = response.descripcionPagoAd;
                notify(message, notifyLevel[response.excepcion.nivel]);
            } else {
                const key = response.excepcion.id;
                const message = translate(`${key}`);
                notify(message, notifyLevel[response.excepcion.nivel]);
            }
        });
    };

    console.log('retieneIva', retieneIva);

    return <>
        <Dialog open={openModal} maxWidth={'sm'}>
            <DialogTitle>{translate('incxcp.fields.detalleDePagos')}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={4}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 24,
                                padding: '0 ',
                                fontSize: 16,
                            },
                        }}
                        value={fechaPago} onChange={(e) => validarFecha(e)} type="date" label={translate('incxcp.fields.fecha')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={4}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 24,
                                padding: '0 ',
                                fontSize: 16,
                            },
                        }} value={valorRecibido} onChange={(e) => setValorRecibido(e.target.value)} label={translate('incxcp.fields.totalCancelado')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={4}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 24,
                                padding: '0 ',
                                fontSize: 16,
                            },
                        }} value={valor} label={translate('incxcp.fields.valor')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={hayRetencion}
                                    name="hayRetencion"
                                    color="primary"
                                    size="small"
                                    onChange={() => {
                                        if (hayRetencion) {
                                            setHayRetencion(false);
                                        } else {
                                            setHayRetencion(true);
                                        }
                                    }}
                                />
                            }
                            label={translate('incxcp.fields.hayRetencion')}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 24,
                                padding: '0 ',
                                fontSize: 16,
                            },
                        }} value={valorRetencion} onChange={(e) => setValorRetencion(e.target.value)} disabled={!hayRetencion} label={translate('incxcp.fields.valorRetencion')} InputLabelProps={{ shrink: true }} />
                    </Grid>
                    <Grid item md={6}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={retieneIva}
                                    name="retieneIva"
                                    color="primary"
                                    size="small"
                                    onChange={() => {
                                        if (retieneIva) {
                                            setRetieneIva(false);
                                        } else {
                                            setRetieneIva(true);
                                        }
                                    }}
                                />
                            }
                            label={translate('incxcp.fields.retieneIva')}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 24,
                                padding: '0 ',
                                fontSize: 16,
                            },
                        }} value={valorRetencionIva} onChange={(e) => setValorRetencionIva(e.target.value)} disabled={!retieneIva} label={translate('incxcp.fields.valorRetencionIva')} InputLabelProps={{ shrink: true }} />
                    </Grid>
                    <Grid item md={6}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={generaNC}
                                    name="generaNC"
                                    color="primary"
                                    size="small"
                                    onChange={() => {
                                        if (generaNC) {
                                            setgenerarNC(false);
                                        } else {
                                            setgenerarNC(true);
                                        }
                                    }}
                                />
                            }
                            label={translate('incxcp.fields.generaNC')}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 24,
                                padding: '0 ',
                                fontSize: 16,
                            },
                        }} value={valorNc} onChange={(e) => setValorNc(e.target.value)} disabled={!generaNC} label={translate('incxcp.fields.valorNC')} InputLabelProps={{ shrink: true }} />
                    </Grid>
                    <Grid item md={6}></Grid>
                    <Grid item md={6}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 24,
                                padding: '0 ',
                                fontSize: 16,
                            },
                        }} value={valorIvaComision} onChange={(e) => setValorIvaComision(e.target.value)} label={translate('incxcp.fields.valorIvaComision')} InputLabelProps={{ shrink: true }} />
                    </Grid>

                    <Grid item md={6}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={numeroLiquidacion}
                                    name="numeroLiquidacion"
                                    color="primary"
                                    size="small"
                                    onChange={() => {
                                        if (numeroLiquidacion) {
                                            setNumeroLiquidacion(false);
                                        } else {
                                            setNumeroLiquidacion(true);
                                        }
                                    }}
                                />
                            }
                            label={translate('incxcp.fields.numeroLiquidacion')}
                        />
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi inputProps={{
                            style: {
                                height: 24,
                                padding: '0 ',
                                fontSize: 16,
                            },
                        }} value={noLiquidacion} onChange={(e) => setNoLiquidacion(e.target.value)} disabled={!numeroLiquidacion} label={translate('incxcp.fields.noLiquidacion')} InputLabelProps={{ shrink: true }} />
                    </Grid>

                    <Grid item md={12}>
                        <TextFieldUi value={pago.descripcionPago} multiline rows={2} fullWidth variant="outlined"
                            label={translate('incxcp.fields.detallePago')} InputLabelProps={{ shrink: true }} />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button variant="contained" size="small" color="primary" onClick={registrarPago} autoFocus>{translate('incxcp.actions.registerPayment')}</Button>
                <Button variant="contained" size="small" onClick={closeModal}>{translate('incxcp.actions.cancel')}</Button>
            </DialogActions>
        </Dialog>

        <PDFViewerBASE64 title={name} openModal={modalPdf} filePdfs={file} handleClose={() => setModalPdf(false)}/>

        {asiento.pago && file
            ? <DialogAsientos
                openModal={modalAsiento}
                closeModal={() => { setModalAsiento(false); }}
                cliente={cliente}
                data={asiento}
                sucursal={sucursal}
                empresa={empresa}
            /> : null}

    </>;
};

export default DialogPaymentCalc;

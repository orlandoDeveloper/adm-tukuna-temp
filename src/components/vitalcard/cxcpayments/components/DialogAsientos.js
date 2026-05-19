import * as React from 'react';
import {
    Datagrid, ListContextProvider, useNotify, useTranslate, TextField,
} from 'react-admin';
import {
    Button, CircularProgress,
    Dialog, DialogContent, DialogTitle, Grid, TextField as TextFieldUi,
} from '@material-ui/core';
import DialogActions from '@material-ui/core/DialogActions';
import keyBy from 'lodash/keyBy';
import { useEffect, useState } from 'react';
import AddIcon from '@material-ui/icons/Add';
import IconButton from '@material-ui/core/IconButton';
import EditIcon from '@material-ui/icons/Edit';
import Checkbox from '@material-ui/core/Checkbox';
import { makeStyles } from '@material-ui/core/styles';
import OutlinedDiv from '../../../shared/outines/OutlinedDiv';
import {
    VITAL_CARD_PRC_INCXCP_ASIENTO_X_NUMERO,
    VITAL_CARD_PRC_INCXCP_GET_ASIENTO, VITAL_CARD_PRC_INCXCP_NEW_RECORD,
    VITAL_CARD_PRC_INCXCP_UPDATE_ASIENTO, VITAL_CARD_PRC_INCXCP_VAL_MARCA_DOC,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import simplePost from '../../../../services/simplePost';
import DialogNuevoDebito from './DialogNuevoDebito';
import DialogNuevoCredito from './DialogNuevoCredito';
import simpleGet from '../../../../services/simpleGet';
import PDFViewerBASE64 from '../../../shared/PDFViewer/PDFViewerBASE64';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: 10,
        backgroundColor: theme.palette.background.paper,
    },
}));

const DialogAsientos = ({
    openModal, closeModal, cliente, data, sucursal, empresa,
}) => {
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));
    const classes = useStyles();

    const { asiento, detallesAsiento } = data;

    const [detalleList, setDetalleList] = useState(detallesAsiento);
    const [asientoData, setAsientoData] = useState(asiento);

    const [modalNuevoDebito, setModalNuevoDebito] = useState(false);
    const [modalNuevoCredito, setModalNuevoCredito] = useState(false);

    const [selectedDebito, setSelectedDebito] = useState('');
    const [selectedCredito, setSelectedCredito] = useState('');

    const [loading, setLoading] = useState(false);

    const [name, setName] = useState('');
    const [file, setFile] = useState('');
    const [modalPdf, setModalPdf] = useState(false);

    useEffect(() => {
        if (openModal) {
            setAsientoData(asiento);
            setDetalleList(detallesAsiento);
        }
    }, [openModal]);

    const save = () => {
        const body = { asiento: asientoData, detallesAsiento: detalleList };

        if (Math.round(asientoData.totalAsiento * 100) / 100 !== Math.round(asientoData.tcredito * 100) / 100) {
            const q = window.alert(`Asiento descuadrado en (Débito - Crédito) ${Math.round((Math.round(asientoData.totalAsiento * 100) / 100 - Math.round(asientoData.tcredito * 100) / 100) * 100) / 100}`);
        } else {
            setLoading(true);
            simplePost(VITAL_CARD_PRC_INCXCP_UPDATE_ASIENTO, body).then((result) => {
                if (result.excepcion.nivel === levelErrors.INFO) {
                    notify('Guardado correctamente', notifyLevel.INFO);
                    onComprobante();
                }
            }).finally(() => {
                setLoading(false);
                closeModal();
            });
        }
    };

    const onComprobante = () => {
        const params = new URLSearchParams({
            empresa,
            asiento: asientoData.asiento,
            tipo_asiento: 5,
            fecha: asientoData.fecha,
        });

        fetch(`${VITAL_CARD_PRC_INCXCP_ASIENTO_X_NUMERO}?${params.toString()}`, {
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
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const addRow = () => {
        const body = { asiento: asientoData, detallesAsiento: detalleList, sucursal };

        simplePost(VITAL_CARD_PRC_INCXCP_NEW_RECORD, body).then((result) => {
            result.detalleAsiento.asiento = detalleList[0].asiento;
            result.detalleAsiento.moneda = detalleList[0].moneda;
            result.detalleAsiento.tercero = detalleList[0].tercero;
            delete result.detalleAsiento.codigo;
            let list = [];
            list = [...detalleList, result.detalleAsiento];
            setDetalleList(list);
        }).finally(() => {

        });
    };

    const onDebito = (newvalor) => {
        const index = detalleList.findIndex((data) => data.id === selectedDebito.id);
        detalleList[index].debito = newvalor;
        let totalDebito = 0;
        detalleList.forEach((element) => {
            totalDebito += parseFloat(element.debito);
        });
        asientoData.totalAsiento = Math.round(totalDebito * 100) / 100;

        setModalNuevoDebito(false);
    };

    const onCredito = (newvalor) => {
        const index = detalleList.findIndex((data) => data.id === selectedCredito.id);
        detalleList[index].credito = newvalor;
        let total = 0;
        detalleList.forEach((element) => {
            total += parseFloat(element.credito);
        });
        asientoData.tcredito = Math.round(total * 100) / 100;
        setModalNuevoCredito(false);
    };

    const TextDebito = ({ record = {}, source }) => <>
        <label>{record?.debito} {record.marca === 'S' ? <IconButton size="small" color="primary" onClick={() => { setSelectedDebito(record); setModalNuevoDebito(true); }}><EditIcon /></IconButton> : null}</label>
    </>;

    const TextCredito = ({ record = {}, source }) => <>
        <label>{record?.credito} {record.marca === 'S' ? <IconButton size="small" color="primary" onClick={() => { setSelectedCredito(record); setModalNuevoCredito(true); }}><EditIcon /></IconButton> : null}</label>
    </>;

    const CheckAsiento = ({ record = {}, source }) => {
        const theRecord = { ...record };

        if (record[source] === 'S') {
            theRecord[source] = true;
        } else {
            theRecord[source] = false;
        }

        return <>
            <Checkbox size="small" checked={theRecord[source]} color="primary"/>
        </>;
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'xl'}>
            <DialogTitle>{translate('incxcp.fields.asientos')}</DialogTitle>
            <DialogContent dividers>
                <OutlinedDiv label={'Cliente'}>
                    <Grid container spacing={2}>
                        <Grid item md={12}>
                            <TextFieldUi inputProps={{
                                style: {
                                    height: 24,
                                    padding: '0 ',
                                    fontSize: 16,
                                },
                            }} value={cliente?.nombreBanco} fullWidth label={translate('incxcp.fields.client')} InputLabelProps={{ shrink: true }} />
                        </Grid>
                    </Grid>
                </OutlinedDiv>
                <br/>
                <br/>
                <OutlinedDiv label={'Asiento'}>
                    <Grid container spacing={2}>
                        <Grid item md={4}>
                            <TextFieldUi inputProps={{
                                style: {
                                    height: 24,
                                    padding: '0 ',
                                    fontSize: 16,
                                },
                            }} value={asientoData?.asiento} fullWidth label={translate('incxcp.fields.asiento')} InputLabelProps={{ shrink: true }} />
                        </Grid>
                        <Grid item md={4}>
                            <TextFieldUi inputProps={{
                                style: {
                                    height: 24,
                                    padding: '0 ',
                                    fontSize: 16,
                                },
                            }} value={asientoData?.fecha} fullWidth label={translate('incxcp.fields.fecha')} InputLabelProps={{ shrink: true }} />
                        </Grid>
                        <Grid item md={4}>
                            <TextFieldUi inputProps={{
                                style: {
                                    height: 24,
                                    padding: '0 ',
                                    fontSize: 16,
                                },
                            }} value={asientoData?.tipoAsiento} fullWidth label={translate('incxcp.fields.tipoAsiento')} InputLabelProps={{ shrink: true }} />
                        </Grid>
                        <Grid item md={4}>
                            <TextFieldUi inputProps={{
                                style: {
                                    height: 24,
                                    padding: '0 ',
                                    fontSize: 16,
                                },
                            }} value={asientoData?.pago} fullWidth label={translate('incxcp.fields.pagoNo')} InputLabelProps={{ shrink: true }} />
                        </Grid>
                        <Grid item md={4}>
                            <TextFieldUi inputProps={{
                                style: {
                                    height: 24,
                                    padding: '0 ',
                                    fontSize: 16,
                                },
                            }} value={asientoData?.totalAsiento} fullWidth label={translate('incxcp.fields.totalDebito')} InputLabelProps={{ shrink: true }} />
                        </Grid>
                        <Grid item md={4}>
                            <TextFieldUi inputProps={{
                                style: {
                                    height: 24,
                                    padding: '0 ',
                                    fontSize: 16,
                                },
                            }} value={asientoData?.tcredito ? asientoData?.tcredito : 0.00} fullWidth label={translate('incxcp.fields.totalCredito')} InputLabelProps={{ shrink: true }} />
                        </Grid>
                    </Grid>
                </OutlinedDiv>
                <br/>
                <br/>
                <OutlinedDiv label={'Detalle Asiento'}>
                    <Grid container spacing={2}>
                        <Grid item md={12}>
                            <Button disabled={asientoData.totalAsiento === asientoData.tcredito} variant="contained" size="small" onClick={addRow}>Agregar</Button>
                        </Grid>
                        <Grid item md={12}>
                            <ListContextProvider value={{
                                data: keyBy(detalleList, 'id'),
                                ids: detalleList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/',
                                selectedIds: [],
                            }}>
                                <Datagrid>
                                    <CheckAsiento source="marca" label={translate('incxcp.fields.marca')} />
                                    <TextField source="cuenta" label={translate('incxcp.fields.cuenta')} />
                                    <TextField source="descripcion" label={translate('incxcp.fields.descripcion')} />
                                    <TextDebito source="debito" label={translate('incxcp.fields.debito')} />
                                    <TextCredito source="credito" label={translate('incxcp.fields.credito')} />
                                    <TextField source="tercero" label={translate('incxcp.fields.tercero')} />
                                </Datagrid>
                            </ListContextProvider >
                        </Grid>
                    </Grid>
                </OutlinedDiv>
            </DialogContent>
            <br/>
            <br/>
            <DialogActions>
                <Button variant="contained" size="small" onClick={save}>
                    { loading
                        ? <CircularProgress
                            size={25}
                            className={classes.circularProgress}
                            color="inherit" /> : translate('incxcp.actions.save')}</Button>
                <Button variant="contained" size="small" onClick={closeModal}>{translate('incxcp.actions.cancel')}</Button>
            </DialogActions>
        </Dialog>

        <DialogNuevoDebito
            openModal={modalNuevoDebito}
            closeModal={() => setModalNuevoDebito(false)}
            handeValue={onDebito}
        />

        <DialogNuevoCredito
            openModal={modalNuevoCredito}
            closeModal={() => setModalNuevoCredito(false)}
            handeValue={onCredito}
        />

        <PDFViewerBASE64 title={name} openModal={modalPdf} filePdfs={file} handleClose={() => setModalPdf(false)}/>

    </>;
};

export default DialogAsientos;

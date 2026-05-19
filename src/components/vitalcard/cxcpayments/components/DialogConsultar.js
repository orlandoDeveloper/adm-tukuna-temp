import * as React from 'react';
import {
    Datagrid, ListContextProvider, useNotify, useTranslate, TextField, Loading,
} from 'react-admin';
import {
    Button, CircularProgress,
    Dialog, DialogContent, FilledInput, FormControl, Grid, InputAdornment, TextField as TextFieldUi,
} from '@material-ui/core';
import DialogActions from '@material-ui/core/DialogActions';
import keyBy from 'lodash/keyBy';
import SearchIcon from '@material-ui/icons/Search';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import { useEffect, useState } from 'react';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import { Pagination as PaginationUI } from '@material-ui/lab';
import OutlinedDiv from '../../../shared/outines/OutlinedDiv';
import {
    VITAL_CARD_PRC_IMPRIMIR_SUELTA, VITAL_CARD_PRC_INCXCP_ASIENTO_X_NUMERO,
    VITAL_CARD_PRC_INCXCP_CONSULTA,
    VITAL_CARD_PRC_INCXCP_FACTURAS,
    VITAL_CARD_PRC_INCXCP_GET_ASIENTO,
    VITAL_CARD_PRC_INCXCP_GUARDAR_PAGO,
    VITAL_CARD_PRC_INCXCP_RECIBO_PAGO,
    VITAL_CARD_PRC_INVDC_EMPLEADOS,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import simpleGet from '../../../../services/simpleGet';
import simplePost from '../../../../services/simplePost';
import DialogAsientos from './DialogAsientos';
import PDFViewerBASE64 from '../../../shared/PDFViewer/PDFViewerBASE64';

const divListStyles = {
    border: '1px solid #949494',
    borderRadius: '5px',
    padding: '5px',
    height: '310px',
};

const useStyles = makeStyles((theme) => ({
    list: {
        height: '300px',
        overflow: 'auto',
    },
    resize: {
        fontSize: '0.5rem',
    },
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
}));

const styles = (theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
    closeButton: {
        position: 'absolute',
        right: theme.spacing(1),
        top: theme.spacing(1),
        color: theme.palette.grey[500],
    },
});

const DialogTitle = withStyles(styles)((props) => {
    const {
        children, classes, onClose, ...other
    } = props;
    return (
        <MuiDialogTitle disableTypography className={classes.root} {...other}>
            <Typography variant="h6">{children}</Typography>
            {onClose ? (
                <IconButton aria-label="close" className={classes.closeButton} onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            ) : null}
        </MuiDialogTitle>
    );
});

const DialogConsultar = ({
    openModal, closeModal, client, tipoFactura, grupoCliente, selectedClientId, idSucursal, idEmpresa,
}) => {
    const translate = useTranslate();
    const classes = useStyles();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));

    const [selectedId, setSelectedId] = useState([]);
    const [selected, setSelected] = useState({});

    const [pagoList, setPagoList] = useState([]);
    const [fxcPagosList, setFxcPagosList] = useState([]);

    const [documento, setDocumento] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(5);

    // Controles para abrir y cerrar modales
    const [modalAsiento, setModalAsiento] = useState(false);
    // Variable para el detalle del pago
    const [asiento, setAsiento] = useState({ });

    const [name, setName] = useState('');
    const [file, setFile] = useState('');
    const [modalPdf, setModalPdf] = useState(false);

    const [loadingA, setLoadingA] = useState(false);
    const [loadingB, setLoadingB] = useState(false);
    const [loadingC, setLoadingC] = useState(false);

    useEffect(() => {
        if (selected.documento) {
            getFacturas(selected);
        }
    }, [selected]);

    useEffect(() => {
        if (openModal) {
            onConsultar();
        }
    }, [openModal, page, documento]);

    const onConsultar = () => {
        if (!tipoFactura) {
            notify('Seleccione el tipo de factura');
            return;
        }
        if (!grupoCliente) {
            notify('Seleccione el grupo de cliente');
            return;
        }
        if (selectedClientId?.length === 0) {
            notify('Seleccione un cliente');
            return;
        }

        const request = {};
        request.sucursal = idSucursal;
        request.cliente = client.id;
        request.tipoFactura = tipoFactura.id;
        request.grupoCliente = grupoCliente.id;
        request.documento = documento || null;
        if (client.clientesPlanC) {
            request.clientesPlanC = client.clientesPlanC;
        }
        const filterString = JSON.stringify(request);
        const params = new URLSearchParams({
            filter: filterString,
            page: documento !== '' || documento !== '' ? 0 : page - 1,
            size: perPage,
        });
        fetch(`${VITAL_CARD_PRC_INCXCP_CONSULTA}?${params.toString()}`, {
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
                setPagoList(json.pagos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const getFacturas = (selected) => {
        console.log(selected.documento);
        const request = {};
        request.documento = selected.documento || null;

        const params = new URLSearchParams(request);

        fetch(`${VITAL_CARD_PRC_INCXCP_FACTURAS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                setFxcPagosList(json.fxcPagos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const onToggleItem = (id) => {
        const isSelected = selectedId.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const index = selectedId.filter((data) => data !== id);
            setSelectedId(index);
        } else {
            setSelectedId([id]);
            const index = pagoList.findIndex((data) => data.id === id);
            setSelected(pagoList[index]);
        }
    };

    const pages = () => {
        const totalPages = total / perPage;
        return Math.round(totalPages);
    };

    const handleChange = (e, p) => {
        setPage(p);
    };

    const getAsiento = () => {
        const params = new URLSearchParams({
            empresa: idEmpresa,
            numAsiento: selected?.asiento,
        });

        setLoadingB(true);
        fetch(`${VITAL_CARD_PRC_INCXCP_GET_ASIENTO}?${params.toString()}`, {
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
                if (json.excepcion.nivel === levelErrors.INFO) {
                    json.asiento.pago = selected.documento;
                    setAsiento(json);
                    setModalAsiento(true);
                } else {
                    notify(translate(json.excepcion.id), notifyLevel.ERROR);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingB(false);
            });
    };

    const reciboPago = () => {
        const params = new URLSearchParams({
            empresa: idEmpresa,
            documento: selected.documento,
        });

        setLoadingA(true);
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
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingA(false);
            });
    };

    const asientoNumero = () => {
        const params = new URLSearchParams({
            empresa: idEmpresa,
            asiento: selected.asiento,
            tipo_asiento: 5,
            fecha: selected.fecha,
        });

        setLoadingC(true);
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
                setLoadingC(false);
            });
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'md'}>
            <DialogTitle onClose={closeModal}>{translate('incxcp.fields.consultaReimpresion')}</DialogTitle>

            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={5}>
                        <div style={divListStyles}>
                            <FormControl variant="filled" hiddenLabel>
                                <FilledInput
                                    onChange={(e) => setDocumento(e.target.value)}
                                    value={documento}
                                    id="reference-many-search"
                                    style={{ width: '100%', marginBottom: '5px' }}
                                    endAdornment={
                                        <InputAdornment position="end">
                                            <SearchIcon color="disabled" />
                                        </InputAdornment>}
                                    placeholder={translate('ra.action.search')}
                                    margin="dense"
                                />
                            </FormControl>
                            <div style={ pagoList.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowY: 'scroll',
                                    overflowX: 'hidden',
                                    height: '260px',
                                } : null}>
                                <ListContextProvider className={classes.list} value={{
                                    data: keyBy(pagoList, 'id'),
                                    ids: pagoList.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/',
                                    selectedIds: selectedId,
                                }}>
                                    <Datagrid hasBulkActions={true} onToggleItem={onToggleItem}>
                                        <TextField source="documento" label={translate('incxcp.fields.documento')}/>
                                    </Datagrid>
                                </ListContextProvider>
                                <div className={classes.root}>
                                    <PaginationUI
                                        count={pages()}
                                        size="small"
                                        page={page}
                                        variant="outlined"
                                        shape="round"
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>
                    </Grid>
                    <Grid item md={7}>
                        <Grid container spacing={2}>
                            <Grid item md={12} xs={12}>
                                <TextFieldUi variant={'filled'} size={'small'} value={client?.nombreBanco} label={translate('incxcp.fields.client')} InputLabelProps={{ shrink: true }} InputProps={{ readOnly: true, style: { fontSize: 13 } }} fullWidth/>
                            </Grid>
                            <Grid item md={6} xs={6}>
                                <TextFieldUi variant={'filled'} size={'small'} value={selected?.fecha} label={translate('incxcp.fields.fecha')} InputLabelProps={{ shrink: true }} InputProps={{ readOnly: true, style: { fontSize: 13 } }} fullWidth/>
                            </Grid>
                            <Grid item md={6} xs={6}>
                                <TextFieldUi variant={'filled'} size={'small'} value={selected?.valor} label={translate('incxcp.fields.valor')} InputLabelProps={{ shrink: true }} InputProps={{ readOnly: true, style: { fontSize: 13 } }} fullWidth/>
                            </Grid>
                            <Grid item md={6} xs={6}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={selected?.contabiliza === 'S'}
                                            color="primary"
                                        />
                                    }
                                    label={translate('incxcp.fields.contabiliza')}
                                />
                            </Grid>
                            <Grid item md={6} xs={6}>
                                <TextFieldUi variant={'filled'} size={'small'} value={selected?.asiento} label={translate('incxcp.fields.asiento')} InputLabelProps={{ shrink: true }} InputProps={{ readOnly: true, style: { fontSize: 13 } }} fullWidth/>
                            </Grid>
                            <Grid item md={6} xs={6}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={selected?.retencionFuente === 'S'}
                                            color="primary"
                                        />
                                    }
                                    label={translate('incxcp.fields.tieneRetencion')}
                                />
                            </Grid>
                            <Grid item md={6} xs={6}>
                                <TextFieldUi variant={'filled'} size={'small'} value={selected?.valorRetencion} label={translate('incxcp.fields.valorRetencion')} InputLabelProps={{ shrink: true }} InputProps={{ readOnly: true, style: { fontSize: 13 } }} fullWidth/>
                            </Grid>
                            <Grid item md={12}>
                                <TextFieldUi value={selected?.descripcionPago} multiline rows={3} fullWidth variant="outlined"
                                    label={translate('incxcp.fields.detallePago')} InputLabelProps={{ shrink: true }} InputProps={{ readOnly: true, style: { fontSize: 13 } }} />
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item md={12}>
                        <Grid container spacing={2}>
                            <Grid item md={8}>
                                <OutlinedDiv label={'Facturas'}>
                                    <div style={ fxcPagosList.length > 0
                                        ? {
                                            flex: '1 1 auto',
                                            overflowY: 'scroll',
                                            overflowX: 'hidden',
                                            height: '125px',
                                        } : null}> <ListContextProvider className={classes.list} value={{
                                            data: keyBy(fxcPagosList, 'id'),
                                            ids: fxcPagosList.map(({ id }) => id),
                                            currentSort: { field: 'id', order: 'DESC' },
                                            basePath: '/',
                                            selectedIds: [],

                                        }}>
                                            <Datagrid>
                                                <TextField source="vencimiento" label={translate('incxcp.fields.factura')}/>
                                                <TextField source="cuota" label={translate('incxcp.fields.cuota')}/>
                                                <TextField source="valor" label={translate('incxcp.fields.valor')}/>
                                            </Datagrid>
                                        </ListContextProvider >
                                    </div>
                                </OutlinedDiv>
                            </Grid>
                            <Grid item md={4}>
                                <Grid container spacing={2}>
                                    <Grid item md={12}>
                                        <Button variant="contained" onClick={reciboPago} fullWidth>{ loadingA ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('incxcp.actions.reimpComprobante') }</Button>
                                    </Grid>
                                    <Grid item md={12}>
                                        <Button variant="contained" onClick={getAsiento} fullWidth>{ loadingB ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('incxcp.actions.generarAsiento') }</Button>
                                    </Grid>
                                    <Grid item md={12}>
                                        <Button variant="contained" onClick={asientoNumero} fullWidth>{ loadingC ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('incxcp.actions.reimpAsiento') }</Button>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>

        {asiento?.asiento
            ? <DialogAsientos
                openModal={modalAsiento}
                closeModal={() => { setModalAsiento(false); }}
                cliente={client}
                data={asiento}
                sucursal={idSucursal}
                empresa={idEmpresa}
            /> : null}

        <PDFViewerBASE64 title={name} openModal={modalPdf} filePdfs={file} handleClose={() => setModalPdf(false)}/>

    </>;
};

export default DialogConsultar;

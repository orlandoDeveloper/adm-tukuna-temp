import * as React from 'react';
import {
    Datagrid, ListContextProvider, Loading, TextField, useNotify, useTranslate,
} from 'react-admin';

import {
    Button,
    Card,
    CardContent,
    CircularProgress, DialogActions, DialogContent, DialogTitle,
    FilledInput,
    FormControl,
    Grid,
    InputAdornment,
    TextField as TextFieldUi,
} from '@material-ui/core';
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import SearchIcon from '@material-ui/icons/Search';
import IconCancel from '@material-ui/icons/Cancel';
import { useDispatch, useSelector } from 'react-redux';
import keyBy from 'lodash/keyBy';
import Dialog from '@material-ui/core/Dialog';
import ListItem from '@material-ui/core/ListItem';
import ListItemText from '@material-ui/core/ListItemText';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import PaymentIcon from '@material-ui/icons/Payment';
import List from '@material-ui/core/List';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import DialogBusinessSelects from '../accountsreceivable/DialogBusinessSelects';
import {
    VITAL_CARD_PRC_IN_RDF_FACTURAS,
    VITAL_CARD_PRC_IN_RDF_FARMACIAS, VITAL_CARD_PRC_IN_RDF_PRINT_VOUCHERS,
    VITAL_CARD_PRC_IN_RDF_VOUCHERS,
} from '../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import PDFViewerBASE64 from '../../shared/PDFViewer/PDFViewerBASE64';
import { setEmpresaId, setSucursalId, setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import { setSelectedAccount, setSelectedCompany } from '../backreport/ReportBackgroundSlice';

const divListStyles = {
    border: '1px solid #949494',
    borderRadius: '5px',
    padding: '5px',
    height: '500px',
};

const useStyles = makeStyles((theme) => ({
    list: {
        height: '300px',
        overflow: 'auto',
    },
}));
const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
};
const MainRDF = (props) => {
    const classes = useStyles();
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const dispatch = useDispatch();

    const [farmaciaList, setFarmaciaList] = useState([]);
    const [criteriaFarmacia, setCriteriaFarmacia] = useState('');
    const [document, setDocument] = useState('');
    const [farmacia, setFarmacia] = useState(null);

    const [loadingFactura, setLoadingFactura] = useState(false);
    const [loadingVoucher, setLoadingVoucher] = useState(false);
    const [isModal, setIsModal] = useState(false);

    const empresaId = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    // const empresaId = useSelector((state) => state.dialogBusiness.empresaId);

    const [farmaciasSeleccionados, setFarmaciasSeleccionados] = useState([]);
    const [modalPDF, setModalPDF] = useState(false);
    const [base64PDF, setBase64PDF] = useState(false);

    const [isLoading, setIsLoading] = useState(true);
    const [listData, setListData] = useState([]);
    const empresaSANAOKI = '8,11';

    useEffect(() => {
        if (idSucursal > 0) {
            console.log('Id Sucursal seleccionada:--> ', idSucursal);
            loadFarmacias();
        }
    }, [idSucursal]);

    const loadFarmacias = () => {
        const filter = {};

        const params = new URLSearchParams({
            empresa: empresaId === 1 ? empresaId.toString().concat(',', empresaSANAOKI) : empresaId,
            sucursal: idSucursal,
        });
        setIsLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_RDF_FARMACIAS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'POST',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setFarmaciaList(json.farmaciasReimpresion);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const buscarFarmacia = (event) => {
        setCriteriaFarmacia(event.target.value);
        setSelectedId([]);
        const params = new URLSearchParams({
            empresa: empresaId === 1 ? empresaId.toString().concat(',', empresaSANAOKI) : empresaId,
            sucursal: idSucursal,
        });
        setIsLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_RDF_FARMACIAS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'POST',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                // eslint-disable-next-line max-len
                const filteredResults = json.farmaciasReimpresion.filter((x) => x.lmfaNombre.toUpperCase()
                    .includes(event.target.value.toUpperCase()));
                setFarmaciaList(filteredResults);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const generarFactura = () => {
        if (!selectedId.length) {
            notify('Seleccione una farmacia', notifyLevel.INFO);
            return;
        }
        if (!document) {
            notify('Seleccione una documento', notifyLevel.INFO);
            return;
        }

        setLoadingFactura(true);
        const params = new URLSearchParams({
            empresa: empresaId,
            documento: document,
            farmacia: farmacia.id,
        });
        fetch(`${VITAL_CARD_PRC_IN_RDF_FACTURAS}?${params.toString()}`, {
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
                console.log(json);
                if (json && json.alert.level === levelErrors.INFO) {
                    setModalPDF(true);
                    setBase64PDF(json.file.content);
                } else {
                    const key = json.alert.message;
                    const message = translate(`inrdf.${key}`);
                    notify(message, notifyLevel[json.alert.level]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingFactura(false);
            });
    };

    const logicaVoucher = () => {
        if (!selectedId.length) {
            notify('Seleccione una farmacia', notifyLevel.INFO);
            return;
        }
        if (!document) {
            notify('Seleccione una documento', notifyLevel.INFO);
            return;
        }
        setLoadingVoucher(true);
        const params = new URLSearchParams({
            documento: document,
            farmacia: farmacia.id,
        });
        fetch(`${VITAL_CARD_PRC_IN_RDF_VOUCHERS}?${params.toString()}`, {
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
                if (json.logicaVoucher[0].contador > 1) {
                    // console.log(json.logicaVoucher[0].codAutorizacion.split(','));
                    setListData(json.logicaVoucher[0].codAutorizacion.split(','));
                    setIsModal(true);
                } else {
                    params.set('codigoAutorizacion', json.logicaVoucher[0].codAutorizacion);
                    fetch(`${VITAL_CARD_PRC_IN_RDF_PRINT_VOUCHERS}?${params.toString()}`, {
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
                            if (json && json.alert.level === levelErrors.INFO) {
                                setModalPDF(true);
                                setBase64PDF(json.file.content);
                            } else {
                                const key = json.alert.message;
                                const message = translate(`inrdf.${key}`);
                                notify(message, notifyLevel[json.alert.level]);
                            }
                        })
                        .catch((error) => {
                            notify('Error inesperado en el servidor', notifyLevel.ERROR);
                        })
                        .finally(() => {
                            setLoadingVoucher(false);
                        });
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingVoucher(false);
            });
    };

    const handleFarmacias = (item) => () => {
        const isSelected = farmaciasSeleccionados.findIndex((f) => f === item) !== -1;
        if (isSelected) {
            const farmacia = farmaciasSeleccionados.filter((f) => f !== item);
            setFarmaciasSeleccionados(farmacia);
        } else {
            setFarmaciasSeleccionados([item]);
            const index = farmaciaList.findIndex((f) => f === item);
            setFarmacia(farmaciaList[index]);
        }
    };

    const [selectedId, setSelectedId] = useState([]);

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((f) => f === id) !== -1;
        if (isSelected) {
            const data = selectedId.filter((f) => f !== id);
            setSelectedId(data);
        } else {
            setSelectedId([id]);
            const index = farmaciaList.findIndex((f) => f.id === id);
            setFarmacia(farmaciaList[index]);
        }
    };

    const handleCloseClick = (e) => {
        setIsModal(false);
    };

    const handleListItemClick = (event, item) => {
        const params = new URLSearchParams({
            documento: document,
            farmacia: farmacia.id,
            codigoAutorizacion: item,
        });
        fetch(`${VITAL_CARD_PRC_IN_RDF_PRINT_VOUCHERS}?${params.toString()}`, {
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
                if (json && json.alert.level === levelErrors.INFO) {
                    setModalPDF(true);
                    setBase64PDF(json.file.content);
                } else {
                    const key = json.alert.message;
                    const message = translate(`inrdf.${key}`);
                    notify(message, notifyLevel[json.alert.level]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingVoucher(false);
            });
    };

    const onSelectBusiness = () => {
        if (empresaId !== 0) {
            console.log('Holaaa');
            // dispatch(setIsLoadingButton(true));
            // setEmpresa(idEmpresa);
            // setSucursal(idSucursal);
            // dispatch(setSelectedAccount({ id: '', mensaje: '', cuenta: '' }));
            // dispatch(setSelectedCompany({ empresa: '', nombre: '' }));
            // dispatch(setShowModalEmpreSucur(false));
            // cargarSaldos();
        } else {
            notify('Debe seleccionar Emppresa y Sucursal', notifyLevel.ERROR);
        }
    };
    return <>
        <DialogBranchCompany onLoadFarmacys={() => dispatch(setShowModalEmpreSucur(false))} />
        {/* <DialogBusinessSelects onLoadFarmacys={onSelectBusiness}/> */}
        <PDFViewerBASE64 openModal={modalPDF} title={'REPORTE'} filePdfs={base64PDF}
            handleClose={() => setModalPDF(false)}/>
        <Card>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item md={3}>
                        <div style={divListStyles}>
                            <FormControl variant="filled" hiddenLabel>
                                <FilledInput
                                    onChange={buscarFarmacia}
                                    value={criteriaFarmacia}
                                    id="reference-many-search"
                                    style={{
                                        width: '100%',
                                        marginBottom: '5px',
                                    }}
                                    endAdornment={
                                        <InputAdornment position="end">
                                            <SearchIcon color="disabled"/>
                                        </InputAdornment>}
                                    placeholder={translate('ra.action.search')}
                                    margin="dense"
                                />
                            </FormControl>
                            <div style={farmaciaList.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowY: 'scroll',
                                    overflowX: 'hidden',
                                    height: '450px',
                                } : null}>
                                {isLoading ? <Loading className={classes.loading}/>
                                    : <ListContextProvider className={classes.list} value={{
                                        data: keyBy(farmaciaList, 'id'),
                                        ids: farmaciaList.map(({ id }) => id),
                                        currentSort: {
                                            field: 'id',
                                            order: 'DESC',
                                        },
                                        basePath: '/',
                                        selectedIds: selectedId,
                                    }}>
                                        <Datagrid hasBulkActions={true}
                                            onToggleItem={onToggleItemTable}>
                                            <TextField source="lmfaNombre" label={translate('inrdf.fields.pharmacy')}/>
                                        </Datagrid>
                                    </ListContextProvider>}
                            </div>
                        </div>
                    </Grid>
                    <Grid item md={9}>
                        <Grid container spacing={2}>
                            <Grid item md={12}>
                                <TextFieldUi
                                    label={translate('inrdf.fields.document')}
                                    value={document}
                                    variant="filled"
                                    fullWidth
                                    onChange={(event) => setDocument(event.target.value)}
                                    // type="number"
                                    InputLabelProps={{ shrink: true }}/>
                            </Grid>
                            <Grid item md={12}>
                                <Button variant="contained" color="primary" disabled={loadingFactura}
                                    onClick={generarFactura} fullWidth>{loadingFactura
                                        ? <CircularProgress className={classes.circularProgress}
                                            color="inherit"/> : translate('inrdf.actions.fact')}</Button>
                            </Grid>
                            <Grid item md={12}>
                                <Button variant="contained" color="primary" disabled={loadingVoucher}
                                    onClick={logicaVoucher} fullWidth>{loadingVoucher
                                        ? <CircularProgress className={classes.circularProgress}
                                            color="inherit"/> : translate('inrdf.actions.vouchers')}</Button>
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
        <Dialog open={isModal} fullWidth>
            <DialogTitle>Voucher por codigo autorización</DialogTitle>
            <DialogContent dividers>
                <List>
                    {listData.map((listitem, index) => (
                        <ListItem button key={index}
                            onClick={(event) => handleListItemClick(event, listitem)}>
                            <ListItemIcon>
                                <PaymentIcon />
                            </ListItemIcon>
                            <ListItemText primary={`Voucher #${index + 1} código autorización: ${listitem}`} />
                        </ListItem>
                    ))}
                </List>
            </DialogContent>
            <DialogActions>
                <Button
                    label={translate('debitautomatic.ccdialog.cancel')}
                    onClick={handleCloseClick}
                    variant="contained"
                    style={{
                        width: 'auto',
                        textTransform: 'none',
                    }}
                    startIcon={<IconCancel/>}
                >{translate('pos.exit')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};
export default MainRDF;

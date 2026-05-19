/* eslint-disable react/no-unknown-property */
import React, { useEffect, useRef, useState } from 'react';
import keyBy from 'lodash/keyBy';
import {
    Datagrid,
    TextField,
    ListContextProvider,
    Title,
    useTranslate,
    DateInput,
    SimpleForm,
    ReferenceInput,
    SelectInput, TextInput,
    useNotify, NumberField, Loading,
} from 'react-admin';
import {
    Box,
    Card,
    CardActions,
    CardContent,
    Typography,
    Button,
    Drawer,
    FormControl,
    InputLabel,
    Input,
    FormHelperText, Dialog, DialogActions, DialogContent, IconButton, Select, MenuItem,
} from '@material-ui/core';
import { Add, Save } from '@material-ui/icons';
import SaveAltIcon from '@material-ui/icons/SaveAlt';
import { useSelector, useDispatch } from 'react-redux';
import uuid from 'react-uuid';
import Grid from '@material-ui/core/Grid';
// eslint-disable-next-line import/no-cycle
import FontDownloadOutlinedIcon from '@material-ui/icons/FontDownloadOutlined';
import PictureAsPdfIcon from '@material-ui/icons/PictureAsPdf';
// eslint-disable-next-line import/no-cycle
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import CloseIcon from '@material-ui/icons/Close';

// eslint-disable-next-line import/no-cycle
import { styles } from '@material-ui/pickers/_shared/ModalDialog';
import CircularProgress from '@material-ui/core/CircularProgress';
// eslint-disable-next-line import/no-cycle
import DialogCostCenter from './DialogCostCenter';

import {
    VITAL_CARD_DEBIT_AUTOMATIC,
    VITAL_CARD_VALIDATE_CARD_NUMBER,
    VITAL_CARD_REPORT_DEBITS_PDF,
    VITAL_CARD_REPORT_DEBITS_TXT,
    VITAL_CARD_BANK_DETAIL,
    VITAL_CARD_VALIDATE_DEBITS,
    VITAL_CARD_GENERATE_DEBITS, VITAL_CARD_BANK,
} from '../../../api-router/api-router';
import { setdataDateDebits } from './DebitAutomaticSlice';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import { setCentroCostosSlice } from '../../shared/centroCostos/slices/CentroCostosSlice';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';

const useStyles = makeStyles((theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
    formControl: {
        margin: theme.spacing(1),
        minWidth: 370,
    },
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
    loading: {
        height: '240px',
    },
}));

const currencyStyle = { style: 'currency', currency: 'USD' };

const DebitAutomaticList = (props) => {
    const classes = props;
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classess = useStyles();
    const dispatch = useDispatch();

    const idCentroCosto = useSelector((state) => state.centroCostos.centroCostosId);
    const fc = useSelector((state) => state.debitAutomatic.dataDateDebits.fechaCorte);
    const fp = useSelector((state) => state.debitAutomatic.dataDateDebits.fechaPago);
    const fpc = useSelector((state) => state.debitAutomatic.dataDateDebits.fechaProximoCorte);

    const [debitosAutomaticosData, setDebitosAutomaticosData] = useState([]);
    const [debitosAutomaticosDataBancos, setDebitosAutomaticosDataBancos] = useState([]); // TODO: array que carga list view con data de selección de bancos
    const [totalDebitosAutomaticos, setTotalDebitosAutomaticos] = useState(0);
    const [idBanco, setIdBanco] = useState(undefined);
    const [btnGenerateDebits, setBtnGenerateDebits] = useState(undefined);
    const [isOpenNewForm, setIsOpenNewForm] = useState(false);
    const [newCardNumber, setNewCardNumber] = useState('');
    const [newDebitValue, setNewDebitValue] = useState('');
    const [newDebitId, setNewDebitId] = useState('');
    const [isValidCardNumber, setIsValidCardNumber] = useState(false);
    const [fileName, setFileName] = useState(undefined); // null - blank
    const [numeroOrdenCheck, setNumeroOrdenCheck] = useState(0); // TODO: constante que almacena norden cunado selecciona un banco y su data ha sido procesada
    const [filePdfs, setFilePdfs] = useState(undefined);
    const [fileTxts, setFileTxts] = useState(undefined);
    const [isloadingPdf, setIsloadingPdf] = useState(false);
    const [isloadingTxt, setIsloadingTxt] = useState(false);
    const [norden, setOrden] = useState(0);

    const [isLoadingDebit, setIsLoadingDebit] = useState(false);
    const [loading, setLoading] = useState(undefined);

    const [scroll, setScroll] = React.useState('paper');
    const [debitIdentification, setDebitIdentification] = useState('');
    const [debitClient, setDebitClient] = useState('');
    const [debitAccount, setDebitAccount] = useState('');
    const [debitTypeAccount, setDebitTypeAccount] = useState('');
    const [valueBankSelected, setValueBankSelected] = useState('');

    const [dataBanksList, setdataBanksList] = useState([]); // TODO:constante para almacenar lista de bancos

    useEffect(async () => {
        await loadBanksData();
        return () => {
            dispatch(setdataDateDebits({ fechaCorte: '', fechaPago: '', fechaProximoCorte: '' }));
            dispatch(setCentroCostosSlice(0));
        };
    }, [dispatch, idCentroCosto]);

    // TODO: funcion que carga selected de combox de bancos
    async function loadBanksData() {
        await fetch(`${VITAL_CARD_BANK}/`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setdataBanksList(json.bancos);
            })
            .catch((error) => notify('Error inesperado en el servidor', notifyLevel.ERROR))
            .finally(() => {
            });
    }

    const toggleNewForm = (open) => (event) => {
        if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
            return;
        }
        setIsOpenNewForm(open);
        clearNewForm();
    };

    // TODO: funcion que valida numero de tarjeta
    function validateCardNumber(cardNumber) {
        const body = { numeroTarjeta: cardNumber };
        fetch(`${VITAL_CARD_VALIDATE_CARD_NUMBER}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            body: JSON.stringify(body),
            method: 'POST',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                // const json = JSON.parse(body);
                if (!json.valido) {
                    if (json.excepcion.nivel === 'ERROR') {
                        // const message = translate();
                        notify('Esta tarjeta no Existe', 'warning');
                    }
                } else {
                    setIsValidCardNumber(json.valido);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                // setLoading(false);
            });
    }

    async function saveAutomaticDebit(event) {
        const isNewDebit = newDebitId === '';
        const newDebit = {
            id: isNewDebit ? uuid() : newDebitId,
            numeroTarjeta: newCardNumber,
            valorDebito: newDebitValue,
        };

        let debitsList = [];
        if (isNewDebit) {
            debitsList = [...debitosAutomaticosData, newDebit];
            notify('Debito agregado', 'info');
        } else {
            debitsList = [...debitosAutomaticosData];
            const debitIndex = debitsList.findIndex(((debit) => debit.id === newDebitId));
            debitsList[debitIndex].numeroTarjeta = newCardNumber;
            debitsList[debitIndex].valorDebito = newDebitValue;
            notify('Debito actualizado', 'info');
        }

        setDebitosAutomaticosData(debitsList);
        let totalDebits = 0;
        debitsList.forEach((debit) => { totalDebits += parseFloat(`${debit.valorDebito}`); });
        totalDebits = Math.round(totalDebits * 100 + Number.EPSILON) / 100;
        setTotalDebitosAutomaticos(totalDebits);

        setIsOpenNewForm(false);
        clearNewForm();
    }

    function clearNewForm() {
        setNewDebitId('');
        setIsValidCardNumber(false);
        setNewDebitValue(0);
        setNewCardNumber('');
        setDebitIdentification('');
        setDebitClient('');
        setDebitAccount('');
        setDebitTypeAccount('');
    }

    const handleGenerateClick = () => {
        setIsLoadingDebit(true);
        const body = { debitos: debitosAutomaticosData };
        fetch(`${VITAL_CARD_VALIDATE_DEBITS}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(body),
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                const isvalid = json.valido;
                if (isvalid) {
                    generateDebitsPdf();
                    setIdBanco(false);
                    setBtnGenerateDebits(false);
                } else if (json.excepcion.nivel === levelErrors.INFO) {
                    const keyError = json.excepcion.id;
                    const message = translate(`debitautomatic.${keyError}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                    // setOrden(json.orden);
                    setIdBanco(false);
                    setIsLoadingDebit(false);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                // setLoading(false);
            });
    };

    const downloadPdf = (event) => {
        setIsloadingPdf(true);
        fetch(`${VITAL_CARD_REPORT_DEBITS_PDF}?numOrden=${norden}&centroCostos=${idCentroCosto} `, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        }).then((response) => response.json())
            .then((json) => {
                setFilePdfs(json.file.content);
                setFileTxts(undefined);
                setIsloadingPdf(false);
                // window.open(`data:application/pdf;base64,${json.file}`);
                /* const pdfWindow = window.open('');
                pdfWindow.document.write(
                    `<iframe width='100%' height='100%' src='data:application/pdf;base64, ${
                        json.file}'></iframe>`,
                ); */
                /* const pdfAsDataUri = `data:application/pdf;base64,${json.file}`; // shortened
                const pdfAsArray = convertDataURIToBinary(pdfAsDataUri);
                PDFJS.getDocument(pdfAsArray); */
            });
    };

    const downloadTxt = (event) => {
        setIsloadingTxt(true);
        const body = {
            banco: debitosAutomaticosDataBancos, orden: norden, centroCostos: idCentroCosto, fechaPago: fp, fechaProximoCorte: fpc,
        };
        fetch(`${VITAL_CARD_REPORT_DEBITS_TXT}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(body),
        }).then((response) => response.json())
            .then((json) => {
                setFileTxts(json.archivo);
                setFilePdfs(undefined);
                setIsloadingTxt(false);
                // window.open(`data:text/plain;base64,${json.archivo}`);
            });
    };
    const BASE64_MARKER = ';base64,';

    function convertDataURIToBinary(dataURI) {
        const base64Index = dataURI.indexOf(BASE64_MARKER) + BASE64_MARKER.length;
        const base64 = dataURI.substring(base64Index);
        const raw = window.atob(base64);
        const rawLength = raw.length;
        const array = new Uint8Array(new ArrayBuffer(rawLength));

        // eslint-disable-next-line no-plusplus
        for (let i = 0; i < rawLength; i++) {
            array[i] = raw.charCodeAt(i);
        }
        return array;
    }

    function generateDebitsPdf() {
        const body = {
            debitos: debitosAutomaticosData, bancoCodigo: idBanco, centroCostos: idCentroCosto, fechaPago: fp, fechaCorte: fc, username: 'pruebas',
        };
        fetch(`${VITAL_CARD_GENERATE_DEBITS}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(body),
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const keyError = json.excepcion.id;
                    const message = translate(`debitautomatic.${keyError}`);
                    notify(message + json.orden, notifyLevel[json.excepcion.nivel]);
                    setOrden(json.orden);
                    setIsLoadingDebit(false);
                }
            }).catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                // setLoading(false);
            });
    }

    function renderDataBanks() {
        return dataBanksList.map((dt, i) => (
            <MenuItem
                label="Bancos"
                value={dt.id}
                key={i}
                name={dt.nombre}
            >
                {dt.nombre}
            </MenuItem>
        ));
    }

    function validateBankDetail(selectIdBanco) {
        if (fp === null) {
            notify('Fecha de Pago no cargada para el Centro de Costo Seleccionado', notifyLevel.INFO);
            return;
        }
        fetch(`${VITAL_CARD_BANK_DETAIL}?bancoCodigo=${selectIdBanco}&fechaPago=${fp}&centroCostos=${idCentroCosto} `, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.excepcion !== null) {
                    if (json.excepcion.nivel === levelErrors.WARN) {
                        const keyError = json.excepcion.id;
                        const message = translate(`debitautomatic.${keyError}`);
                        notify(message + (!json.numeroOrden ? '' : json.numeroOrden), notifyLevel[json.excepcion.nivel]);
                        setIdBanco(false);
                        setBtnGenerateDebits(false);
                    }
                } else {
                    // eslint-disable-next-line no-lonely-if
                    if (json.banco.archivo !== null) {
                        setDebitosAutomaticosDataBancos(json.banco);
                        setIdBanco(selectIdBanco);
                        setBtnGenerateDebits(selectIdBanco);
                        fetchAutomaticDebits(selectIdBanco);
                    }
                }
            });
    }

    // TODO: función que carga debitos dependiendo del banco
    function fetchAutomaticDebits(selectIdBanco) {
        setLoading(true);
        fetch(`${VITAL_CARD_DEBIT_AUTOMATIC}?centroCostos=${idCentroCosto}&fechaPago=2019-10-15&bancoCodigo=${selectIdBanco}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                setLoading(false);
                return response.json();
            })
            .then((json) => {
                const debits = json.data.map((record) => {
                    record.id = uuid();
                    return record;
                });
                setDebitosAutomaticosData(debits);
                setTotalDebitosAutomaticos(json.total);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
        /* .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({
                body,
            }) => {
                const json = JSON.parse(body);
                const debits = json.data.map((record) => {
                    record.id = uuid();
                    return record;
                });
                setDebitosAutomaticosData(debits);
                setTotalDebitosAutomaticos(json.total);
            }); */
    }

    const handleClose = () => {
        setOrden(0);
    };

    function isUUID(uuid) {
        let s = `${uuid}`;
        s = s.match(/^[0-9a-f]{3,}-[0-9a-f]{3,}-[0-9a-f]{3,}-[0-9a-f]{3,}-[0-9a-f]{8,}$/i);
        if (s === null) {
            return false;
        }
        return true;
    }

    const debitsRowClick = (id, basePath, record) => {
        setIsOpenNewForm(true);
        setNewDebitId(id);
        setNewCardNumber(record.numeroTarjeta);
        setNewDebitValue(record.valorDebito);
        setIsValidCardNumber(true);

        setDebitIdentification(record.identificacion);
        setDebitClient(record.nombreCliente);
        setDebitAccount(record.numeroCuenta);
        setDebitTypeAccount(record.tipoCuenta);
    };

    const debitsRowStyle = (record, index) => ({
        backgroundColor: 'white',
    });

    const closePreviewHandler = () => {
    };

    // eslint-disable-next-line no-shadow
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
    // eslint-disable-next-line no-shadow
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

    return <>
        <DialogCostCenter />
        <div className={classes.main}>
            <Card className={classes.card}>
                <CardContent>
                    <Title title={translate('debitautomatic.name')}/>
                    <OutlinedDiv>
                        <CardActions style={{ float: 'right' }}>
                            <Button
                                variant="contained"
                                color="primary"
                                size="small"
                                disabled={!idBanco}
                                startIcon={<Add />}
                                onClick={toggleNewForm(true)}
                            > Nuevo
                            </Button>
                        </CardActions>
                        <SimpleForm toolbar={null} initialValues={{ datePayl: fp, dateCut: fc }} onSubmit={undefined}>
                            <Grid container spacing={0}>
                                <Grid item xs={12} >
                                    <FormControl variant="filled" className={classess.formControl}>
                                        <InputLabel htmlFor="f">{'Banco'}</InputLabel>
                                        <Select
                                            labelId="demo-simple-select-label"
                                            id="f"
                                            value={valueBankSelected}
                                            required
                                            onChange={(event) => {
                                                validateBankDetail(event.target.value);
                                                setValueBankSelected(event.target.value);
                                            }}
                                        >
                                            { renderDataBanks()}
                                        </Select>
                                    </FormControl>

                                </Grid>
                            </Grid>
                            <br/>
                            <Grid container spacing={2}>
                                <Grid item xs={3} >
                                    <DateInput label={translate('debitautomatic.datePayl')} source="datePayl" options={{ format: 'yyyy-MM-dd' }} disabled={true} />
                                </Grid>
                                <Grid item xs={6} >

                                </Grid>
                                <Grid item xs={3} >
                                    <DateInput label={translate('debitautomatic.dateCut')} source="dateCut" options={{ format: 'yyyy-MM-dd' }} disabled={true} />
                                </Grid>
                            </Grid>
                            <Grid container spacing={1}>
                                <Grid item xs={12} >
                                    <TextInput label={translate('debitautomatic.message')} source="message" disabled={true} fullWidth />
                                </Grid>
                            </Grid>
                        </SimpleForm>
                    </OutlinedDiv>
                </CardContent>

                <CardContent>
                    <div style={ debitosAutomaticosData.length > 0
                        ? {
                            display: 'flex',
                            flex: '1 1 auto',
                            overflowY: 'scroll',
                            overflowX: 'hidden',
                            height: '500px',
                        } : null}>
                        {loading ? <Loading className={classes.loading} /> : <ListContextProvider value={{
                            data: keyBy(debitosAutomaticosData, 'id'),
                            ids: debitosAutomaticosData.map(({ id }) => id),
                            currentSort: { field: 'id', order: 'ASC' },
                            basePath: '/',
                            selectedIds: [],
                        }}>
                            <Datagrid
                                isRowSelectable={ (record) => isUUID(record.id) }
                                rowClick={debitsRowClick}
                                rowStyle={debitsRowStyle}>
                                <TextField source="numeroTarjeta" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false}/>
                                <TextField source="identificacion" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false}/>
                                <TextField source="nombreCliente" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false}/>
                                <TextField source="tipoCuenta" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false}/>
                                <TextField source="numeroCuenta" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false}/>
                                <NumberField source="valorDebito" textAlign="left" options={currencyStyle} headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false}/>
                            </Datagrid>
                        </ListContextProvider>}
                    </div>
                    <div style={{
                        float: 'right', marginRight: '130px', marginTop: '10px', marginBottom: '15px',
                    } }>
                        <Typography variant="h7" style={{ fontWeight: 'bold' }}>Total:</Typography> &nbsp;<Typography variant="h7" >{totalDebitosAutomaticos}</Typography>
                    </div>
                </CardContent>
                <CardContent>
                    <Button
                        variant="contained"
                        color="primary"
                        disabled={!btnGenerateDebits}
                        startIcon={isLoadingDebit ? <CircularProgress size={'24px'}/> : <Add />}
                        onClick={handleGenerateClick}
                    >
                        {translate('debitautomatic.generateD')}
                    </Button>
                </CardContent>
            </Card>
            <Drawer anchor='right' open={isOpenNewForm} onClose={toggleNewForm(false)}>
                <div style={{ padding: '20px' }}>
                    <Grid alignItems="flex-start" style={{ padding: 16 }}>
                        <Grid item xs={12}>
                            <FormControl>
                                <InputLabel htmlFor="cardNumber">Número de Tarjeta</InputLabel>
                                <Input
                                    id="cardNumber"
                                    value={newCardNumber}
                                    onChange={(event) => {
                                        const cardNumber = event.target.value;
                                        let isValid = false;
                                        setNewCardNumber(cardNumber);
                                        if (cardNumber.length === 10) {
                                            isValid = validateCardNumber(cardNumber);
                                            setIsValidCardNumber(isValid);
                                        } else if (cardNumber.length > 0) {
                                            setIsValidCardNumber(false);
                                        }
                                    }}
                                />
                                <FormHelperText id="cardNumberHelper"
                                    style={{ color: 'red' }}
                                >
                                    {!isValidCardNumber ? 'Número invalido' : null }
                                </FormHelperText>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl>
                                <InputLabel htmlFor="identification">Identificación</InputLabel>
                                <Input id="identification" value={debitIdentification} disabled={true}/>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl>
                                <InputLabel htmlFor="client">Cliente</InputLabel>
                                <Input id="client" value={debitClient} disabled={true}/>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl>
                                <InputLabel htmlFor="accountType">Tipo de Cuenta</InputLabel>
                                <Input id="accountType" value={debitTypeAccount} disabled={true}/>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl>
                                <InputLabel htmlFor="accountNumber">Número de Cuenta</InputLabel>
                                <Input id="accountNumber" value={debitAccount} disabled={true}/>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl>
                                <InputLabel htmlFor="debitValue">Valor del Débito</InputLabel>
                                <Input
                                    required={true}
                                    id="debitValue"
                                    type="number"
                                    value={newDebitValue}
                                    onChange={(event) => setNewDebitValue(event.target.value)}
                                />
                            </FormControl>
                        </Grid>
                        <br/>
                        <Grid item xs={12}>
                            <Button
                                variant="contained"
                                color="primary"
                                size="small"
                                startIcon={<Add />}
                                style={{ width: '100%' }}
                                disabled={!isValidCardNumber}
                                onClick={(event) => saveAutomaticDebit(event)}
                            >
                                Agregar
                            </Button>
                        </Grid>
                    </Grid>
                </div>
            </Drawer>
        </div>
        <Dialog open={norden !== 0} aria-label="report" onClose={handleClose} onBackdropClick="false"
            maxWidth="lg" scroll={scroll} fullWidth>
            <DialogTitle onClose={handleClose}>Reportes Débitos Automáticos</DialogTitle>
            <DialogContent dividers>
                {filePdfs !== undefined
                    ? <div>
                        <iframe width="100%" height="500px" frameBorder="0" webkitallowfullscreen name='Reporte' src={`data:application/pdf;base64,${filePdfs}`}
                            mozallowfullscreen allowFullScreen></iframe>
                    </div> : null}
                {fileTxts !== undefined
                    ? <div>
                       Descargar Archivo &nbsp;
                        <a download={'debitosautomaticos.txt'} charSet={'ISO-8859-1'} href={`data:text/plain;base64,${fileTxts}`}>
                            vitalcard
                        </a>
                    </div> : null}
            </DialogContent>
            <DialogActions>
                <Button
                    autoFocus
                    type="button"
                    color='primary'
                    variant="contained"
                    disabled={isloadingTxt}
                    onClick={downloadTxt}
                    startIcon={<FontDownloadOutlinedIcon />}
                    style={{ width: 'auto' }}
                >TXT  </Button>
                <Button
                    label="Pdf"
                    variant="contained"
                    disabled={isloadingPdf}
                    onClick={downloadPdf}
                    startIcon={<PictureAsPdfIcon />}
                    style={{ width: 'auto' }}
                >
                    PDF
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};
export default DebitAutomaticList;

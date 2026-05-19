import React, { useEffect, useState } from 'react';
import { fetchEnd, useNotify, useTranslate } from 'react-admin';
import {
    Button, Card, CardActions, CardContent, CircularProgress, MenuItem,
} from '@material-ui/core';
import Grid from '@material-ui/core/Grid';
import { makeStyles } from '@material-ui/styles';
import IconButton from '@material-ui/core/IconButton';
import AssignmentIcon from '@material-ui/icons/Assignment';
import { green } from '@material-ui/core/colors';
import uuid from 'react-uuid';
import { useDispatch, useSelector } from 'react-redux';
import simpleGet from '../../../../services/simpleGet';
import GetDate from '../../../../tools/getDate';
import {
    VITAL_CARD_PRC_PROVEEDOR_TELEFONIA,
    VITAL_CARD_PRC_REPORTE_FARMACIAS,
    VITAL_CARD_PRC_REPORTE_TELEFONIA,
    VITAL_CARD_SELECT_BUSINEES,
    VITAL_CARD_SUCURSALES,
} from '../../../../api-router/api-router';
import paramsExtension from '../../../../tools/paramsExtension';
import SelectOptionComponent from '../../../shared/SelectOptionsComponent/SelectOptionComponent';
import DateComponent from '../../../shared/DateComponent/DateComponent';
import { setFiles, setIsWaitingResponse, setJsonResponse } from '../../../websocket-client/WebSocketClientSlice';
import { notifyLevel } from '../../../../configuration/commons';

function extracted(data, identifier, keyToExtract) {
    return data.map((item) => <MenuItem
        key={item[identifier]}
        value={item[identifier]}
    >
        {item[keyToExtract]}
    </MenuItem>);
}

function extractedBusiness(data, identifier, keyToExtract) {
    return data.map((item) => <MenuItem
        key={item[identifier]}
        value={item}
    >
        {item[keyToExtract]}
    </MenuItem>);
}

function NoDataForSelector() {
    const translate = useTranslate();
    return [<MenuItem
        key={1}
        value={undefined}
    >
        {translate('noDataFound')};
    </MenuItem>];
}

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '10px',
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
    },
    fabProgress: {
        color: green[500],
        position: 'absolute',
        zIndex: 1,
    },
}));

const SelectionArea = (props) => {
    // states
    const classes = useStyles();
    const [startAt, setStartAt] = useState(0);
    const [endAt, setEndAt] = useState(0);
    const [firstLoad, setFirstLoad] = useState(false);
    const [businessData, setBusinessData] = useState([]);
    const [branchData, setBranchData] = useState([]);
    const [providerData, setProviderData] = useState([]);
    const [businessId, setBusinessId] = useState(null);
    const [branchId, setBranchId] = useState(null);
    const [providerId, setProviderId] = useState(null);
    const [enableButton, setEnableButton] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [onSuccess, setOnSuccess] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [isWaitingFile, setIsWaitingFile] = useState(false);
    const [waitingFile, setWaitingFile] = useState('');
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const dispatch = useDispatch();
    const notify = useNotify();
    const { selectedPharmacies } = props;
    const empresaOKI = '8,11';

    useEffect(() => {
        if (!firstLoad) {
            callService('business');
            callService('operadora');
            setFirstLoad(true);
        }
        return () => {
            setFirstLoad(true);
        };
    }, [firstLoad]);

    useEffect(() => {
        const include = websocketFiles.includes(waitingFile);
        setIsWaitingFile(include);
    }, [websocketFiles]);

    useEffect(() => {
        if (firstLoad) {
            if (GetDate.validateDateRange(startAt, endAt, false)) {
                if (businessId.empresa && providerId) {
                    setEnableButton(true);
                    props.allowDownloadPharmacies({
                        startAt,
                        endAt,
                        providerId,
                        canBeClicked: true,
                    });
                } else {
                    setEnableButton(false);
                    props.allowDownloadPharmacies({
                        startAt,
                        endAt,
                        providerId,
                        canBeClicked: false,
                    });
                }
            } else {
                setEnableButton(false);
                props.allowDownloadPharmacies({
                    startAt,
                    endAt,
                    providerId,
                    canBeClicked: false,
                });
            }
            if (businessId && businessId.empresa) {
                callService('sucursal');
            }
        }
    }, [startAt, endAt, businessId, branchId, providerId]);

    // Load data
    function callService(service) {
        switch (service) {
        case 'business':
            simpleGet(VITAL_CARD_SELECT_BUSINEES)
                .then(
                    (result) => {
                        if (result.status) {
                            setBusinessData([]);
                        } else {
                            const convert = extractedBusiness(result.esquemas, 'id', 'descripcion');
                            if (convert?.length === result?.esquemas?.length) {
                                setBusinessData(convert);
                            } else {
                                setBusinessData(NoDataForSelector());
                            }
                        }
                    },
                );
            break;
        case 'sucursal':
            if (businessId.empresa) {
                const param = {
                    empresa: businessId.empresa,
                    noSucursal: businessId.noSucursal,
                };
                simpleGet(paramsExtension(VITAL_CARD_SUCURSALES, param))
                    .then(
                        (result) => {
                            if (result.status) {
                                setBranchData([]);
                            } else {
                                result.sucursales.unshift({
                                    id: 0,
                                    descripcion: translate('telephony.selectionView.national'),
                                });
                                result.sucursales.unshift({
                                    id: -1,
                                    descripcion: translate('telephony.selectionView.pharmacy'),
                                });
                                const convert = extracted(result.sucursales, 'id', 'descripcion');
                                if (convert?.length === result?.sucursales?.length) {
                                    setBranchData(convert);
                                } else {
                                    setBranchData(NoDataForSelector());
                                }
                            }
                        },
                    );
            }
            break;
        case 'operadora':
            const param = {
                filter: {},
                page: 0,
                size: 100,
            };
            simpleGet(paramsExtension(VITAL_CARD_PRC_PROVEEDOR_TELEFONIA, param))
                .then(
                    (result) => {
                        if (result.status) {
                            setProviderData([]);
                        } else {
                            const convert = extracted(result.proveedores, 'id', 'proveedor');
                            if (convert?.length === result?.proveedores?.length) {
                                setProviderData(convert);
                            } else {
                                setBranchData(NoDataForSelector());
                            }
                        }
                    },
                );
            break;
        default:
            console.log('');
            break;
        }
    }

    // handle events
    const onComponentChildChange = (callback) => {
        const { name } = callback;
        switch (name) {
        case 'empresas':
            setBusinessId(callback.id);
            props.onSelectBusiness(callback);
            break;
        case 'sucursal':
            setBranchId(callback.id);
            props.onSelectBranch(callback);
            break;
        case 'proveedor':
            setProviderId(callback.id);
            break;
        case 'startAt':
            setStartAt(callback.date);
            break;
        case 'endAt':
            setEndAt(callback.date);
            break;
        default:
            console.error('asd');
        }
    };

    const onClickSearch = () => {
        const fileId = uuid();
        const user = JSON.parse(localStorage.getItem('user'));
        const fusion = businessId.empresa.toString().concat(',', empresaOKI);
        if (!selectedPharmacies.length) {
            let url;
            if (branchId) {
                url = `${VITAL_CARD_PRC_REPORTE_TELEFONIA}?empresa=${fusion}&fechaDesde=${startAt}&fechaHasta=${endAt}&operadora=${providerId}&sucursal=${branchId}&uuid=${localStorage.getItem('uuid')}`;
            } else {
                url = `${VITAL_CARD_PRC_REPORTE_TELEFONIA}?empresa=${fusion}&fechaDesde=${startAt}&fechaHasta=${endAt}&operadora=${providerId}&uuid=${localStorage.getItem('uuid')}`;
            }

            setIsSending(true);
            dispatch(setIsWaitingResponse(true));
            fetch(`${url}`, {
                headers: {
                    authorization: `Bearer ${user.token}`,
                    menuOption: 'telephony',
                    Accept: 'application/json, text/plain',
                    'Content-Type': 'application/json;charset=UTF-8',
                    'Accept-Encoding': 'gzip, deflate',
                },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    if (json.file !== null && json.id !== null) {
                        dispatch(setJsonResponse(json));
                    } else {
                        notify(translate(`websocket.${json.alert.message}`), notifyLevel.INFO);
                        dispatch(setFiles([...websocketFiles, fileId]));
                    }
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                    setIsSending(false);
                    dispatch(setIsWaitingResponse(false));
                    fetchEnd();
                });
        } else {
            const body = {
                fileId,
                uuid: localStorage.getItem('uuid'),
                empresa: businessId.empresa === 1 ? businessId.empresa.toString().concat(',', empresaOKI) : businessId.empresa,
                fechaDesde: startAt,
                fechaHasta: endAt,
                operadora: providerId,
                farmacias: selectedPharmacies,
            };
            setIsSending(true);
            dispatch(setIsWaitingResponse(true));
            fetch(`${VITAL_CARD_PRC_REPORTE_FARMACIAS}`, {
                headers: {
                    authorization: `Bearer ${user.token}`,
                    menuOption: 'telephony',
                    Accept: 'application/json, text/plain',
                    'Content-Type': 'application/json;charset=UTF-8',
                    'Accept-Encoding': 'gzip, deflate',
                },
                method: 'POST',
                body: JSON.stringify(body),
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    if (json.file !== null && json.id !== null) {
                        dispatch(setJsonResponse(json));
                    } else {
                        notify(translate(`websocket.${json.alert.message}`), notifyLevel.INFO);
                        dispatch(setFiles([...websocketFiles, fileId]));
                    }
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                /* .then((response) => response.text()
                    .then((text) => ({
                        body: text,
                    })))
                .then(({
                    status, statusText, headers, body,
                }) => {
                    let json;
                    try {
                        json = JSON.parse(body);
                        notify(translate(`websocket.notifyFile.${json.message}`), notifyLevel.INFO);
                        setIsWaitingFile(true);
                    } catch (e) {
                        notify(translate('Error'), notifyLevel.ERROR);
                    }
                    return fileId;
                })
                .then((fileId) => {
                    setWaitingFile(fileId);
                    dispatch(setFiles([...websocketFiles, fileId]));
                }) */
                .finally(() => {
                    setIsSending(false);
                    dispatch(setIsWaitingResponse(false));
                    fetchEnd();
                });
        }
    };
    const translate = useTranslate();
    return (
        <Card className={classes.root}>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item={true} md={6} sm={12}>
                        <SelectOptionComponent
                            displayName={translate('telephony.selectionView.selectionBusiness')}
                            propertyName={'empresas'}
                            isRequired={true}
                            values={businessData}
                            callback={onComponentChildChange}/>
                    </Grid>
                    <Grid item={true} md={6} sm={12}>
                        <SelectOptionComponent
                            displayName={translate('telephony.selectionView.selectionReportType')}
                            propertyName={'sucursal'}
                            values={branchData}
                            callback={onComponentChildChange}/>
                    </Grid>
                    <Grid item={true} sm={12} xs={12}>
                        <SelectOptionComponent
                            displayName={translate('telephony.selectionView.selectionProvider')}
                            propertyName={'proveedor'}
                            isRequired={true}
                            values={providerData}
                            callback={onComponentChildChange}/>
                    </Grid>
                    <Grid item md={6} sm={6}>
                        <DateComponent
                            label={translate('telephony.selectionView.startAt')}
                            isRequired={true}
                            defaultValue={true}
                            disabled={false}
                            onDateChance={onComponentChildChange}
                            propertyName={'startAt'}
                        />
                    </Grid>
                    <Grid item md={6} sm={6}>
                        <DateComponent
                            label={translate('telephony.selectionView.endAt')}
                            isRequired={true}
                            disabled={false}
                            defaultValue={true}
                            onDateChance={onComponentChildChange}
                            propertyName={'endAt'}
                        />
                    </Grid>
                </Grid>
            </CardContent>
            <CardActions>
                <Grid container spacing={2}>
                    <Grid item md={4}>
                        {
                            isSending
                                ? <IconButton
                                    color="primary"
                                    aria-label="upload picture"
                                    component="span"
                                >
                                    <CircularProgress className={classes.fabProgress}/>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        style={{ textTransform: 'none' }}
                                        disabled={enableButton}
                                        onClick={onClickSearch}
                                        fullWidth
                                    >
                                        {translate('telephony.selectionView.generateReport')}
                                    </Button>
                                </IconButton>
                                : <Button
                                    variant="contained"
                                    color="primary"
                                    style={{ textTransform: 'none' }}
                                    startIcon={<AssignmentIcon/>}
                                    disabled={!enableButton}
                                    onClick={onClickSearch}
                                    fullWidth
                                >
                                    {translate('telephony.selectionView.generateReport')}
                                </Button>}
                    </Grid>
                </Grid>
            </CardActions>
        </Card>
    );
};

export default SelectionArea;

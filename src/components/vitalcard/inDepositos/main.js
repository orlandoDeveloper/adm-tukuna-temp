import {
    Datagrid, ListContextProvider, Loading, TextField, Title, useNotify, useTranslate,
} from 'react-admin';
import * as React from 'react';
import {
    Button,
    Card,
    CardContent,
    CircularProgress,
    FilledInput,
    FormControl,
    Grid,
    InputAdornment,
    InputLabel, MenuItem, Select,
    TextField as TextFieldUi,
} from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';
import keyBy from 'lodash/keyBy';
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import moment from 'moment';
import { useDispatch, useSelector } from 'react-redux';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import Checkbox from '@material-ui/core/Checkbox';
import ListItemText from '@material-ui/core/ListItemText';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import {
    VITAL_CARD_PRC_IN_DEPOSITOS_GENERAR,
    VITAL_CARD_PRC_IN_DEPOSITOS_PHARMACYLIST, VITAL_CARD_RECAPS_BASE_CREDIT_CARD,
} from '../../../api-router/api-router';

const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120,
        width: '100%',
    },
    list: {
        height: '400px',
        overflow: 'auto',
    },
}));

const InDepositosMain = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const db = localStorage.getItem('database');
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();

    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const [desde, setDesde] = useState(moment().format('YYYY-MM-DD'));
    const [hasta, setHasta] = useState(moment().format('YYYY-MM-DD'));

    const [tipo, setTipo] = useState('N');

    const [farmaciaList, setFarmaciaList] = useState([]);
    const [farmaciasListTmp, setFarmaciaListTmp] = useState([]);
    const [criteria, setCriteria] = useState('');
    const [selectedId, setSelectedId] = useState([]);

    const [isTodas, setIsTodas] = useState(true);

    const [loading, setLoading] = useState(false);
    const [loadingConsultaA, setLoadingConsultaA] = useState(false);

    const [bitacora, setBitacora] = useState('');

    const [isValidateDate, setIsValidateDate] = useState(false);
    const [stateI, setStateI] = useState({
        name: null,
        dateError: null,
    });

    const listDB = ['HPROD', 'SANA', 'SANA_UIO', 'SANAUAT'];

    /**
     * @desc Mensaje de validacion fecha fin
     * */
    const [stateF, setStateF] = useState({
        name: null,
        dateError: null,
    });

    const empresaOKISANA = '8,11';

    useEffect(() => {
        console.log('Tipo ->', tipo);
        if (idEmpresa > 0) {
            if (tipo === 'S') {
                setSelectedId([]);
                gerPharmacyList();
            } else if (tipo === 'N') {
                setSelectedId([]);
                gerPharmacyList();
            }
        }
    }, [tipo, idSucursal]);

    const handleFarmacias = (value) => () => {
        const existe = selectedId.indexOf(value) !== -1;
        if (existe) {
            const filter = selectedId.filter((item) => item !== value);
            setSelectedId(filter);
            setIsTodas(false);
        } else {
            setSelectedId([...selectedId, value]);
        }
    };

    const gerPharmacyList = () => {
        const fusion = idEmpresa.toString().concat(',', empresaOKISANA);
        const filter = {};
        filter.empresa = fusion;
        filter.sucursal = idSucursal;
        filter.franquicia = tipo;
        /* if (listDB.find((e) => e === db)) {
            filter.franquicia = tipo;
        } else {
            filter.franquicia = 'N';
        } */

        const params = new URLSearchParams(filter);

        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_DEPOSITOS_PHARMACYLIST}?${params.toString()}`, {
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
                setFarmaciaList(json.farmacias);
                setFarmaciaListTmp(json.farmacias);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const buscarFarmacias = (e) => {
        const { value } = e.target;
        setCriteria(value);
        if (value === '') {
            setFarmaciaList([...farmaciasListTmp]);
            return;
        }
        const farmacias = farmaciasListTmp.filter((item) => item.lmfaNombre.toUpperCase().includes(value.toUpperCase()));
        setFarmaciaList(farmacias);
    };

    const onCheck = () => {
        setIsTodas(!isTodas);
        if (isTodas) {
            setSelectedId([...farmaciaList]);
        } else {
            setSelectedId([]);
        }
    };

    const onGenerate = () => {
        setBitacora('');
        const farmacias = selectedId.map((item) => item.id);

        if (farmacias.length <= 0) {
            notify('Error, seleccione las Farmacias a procesar.', notifyLevel.ERROR);
            return;
        }

        const filter = {};
        filter.empresa = idEmpresa;
        filter.sucursal = idSucursal;
        filter.farmacias = farmacias.join(',');
        filter.desde = desde;
        filter.hasta = hasta;

        const params = new URLSearchParams(filter);

        setLoadingConsultaA(true);
        fetch(`${VITAL_CARD_PRC_IN_DEPOSITOS_GENERAR}?${params.toString()}`, {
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
                if (json.excepcion && json.excepcion.nivel === levelErrors.INFO) {
                    setBitacora(atob(json.bitacora));
                    notify(json.excepcion.id, notifyLevel.INFO);
                } else {
                    notify(translate(json.excepcion.id), notifyLevel.ERROR);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingConsultaA(false);
            });
    };

    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        margin: '5px',
        padding: '5px',
        height: '435px',
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    const onSelectBusinessAndSucursal = () => {
        dispatch(setShowModalEmpreSucur(false));
    };

    /* useEffect(() => (() => {
        if (idEmpresa > 0) gerPharmacyList();
    }), [idSucursal]); */

    return <>
        <Title title={translate('in_depositos_jde.name')}/>

        <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />

        <Card>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item xs={5} md={5}>
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <div style={divListStyles}>
                                    <FormControl variant="filled" hiddenLabel>
                                        <FilledInput
                                            onChange={buscarFarmacias}
                                            value={criteria}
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
                                    {
                                        loading ? <Loading/>
                                            : <List className={classes.list} dense={true} disablePadding={true}>
                                                {farmaciaList.map((item) => {
                                                    const labelId = `checkbox-list-label-${item.id}`;
                                                    return (
                                                        <ListItem key={item.id} role={undefined} dense={true} button
                                                            onClick={handleFarmacias(item)}>
                                                            <ListItemIcon>
                                                                <Checkbox
                                                                    edge="start"
                                                                    checked={selectedId.indexOf(item) !== -1}
                                                                    tabIndex={-1}
                                                                    disableRipple
                                                                    inputProps={{ 'aria-labelledby': labelId }}
                                                                />
                                                            </ListItemIcon>
                                                            <ListItemText id={labelId} primary={item.lmfaNombre} />
                                                        </ListItem>);
                                                })}
                                            </List>
                                    }
                                </div>
                            </Grid>

                        </Grid>
                    </Grid>
                    <Grid item xs={7} md={7}>
                        <Grid container spacing={2}>
                            { idSucursal === 51
                                ? <Grid item xs={12} md={12}>
                                    <FormControl className={classes.formControl} size="small">
                                        <InputLabel htmlFor="sc">{translate('in_depositos_jde.fields.tipoFarmacia')}</InputLabel>
                                        <Select
                                            variant="filled"
                                            value={tipo}
                                            onChange={(event) => setTipo(event.target.value)}>
                                            <MenuItem value={'N'}>Farmacias propias</MenuItem>
                                            <MenuItem value={'S'}>Franquicias</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                : null}
                            <Grid item xs={6} md={6}>
                                <TextFieldUi
                                    label={translate('in_depositos_jde.fields.desde')}
                                    value={desde}
                                    variant="filled"
                                    size="small"
                                    fullWidth
                                    onChange={(e) => {
                                        if (moment(e.target.value).isValid()) {
                                            setDesde(e.target.value);
                                            setStateI({ dateError: null });
                                            setIsValidateDate(false);
                                        } else {
                                            setIsValidateDate(true);
                                            setStateI({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                        }
                                    }}
                                    type="date"
                                    InputLabelProps={{ shrink: true }}
                                    {...{ ...(stateI.dateError ? stateI.dateError : {}) }}/>
                            </Grid>
                            <Grid item xs={6} md={6}>
                                <TextFieldUi
                                    label={translate('in_depositos_jde.fields.hasta')}
                                    value={hasta}
                                    size="small"
                                    variant="filled"
                                    onChange={(e) => {
                                        if (moment(e.target.value).isValid()) {
                                            setHasta(e.target.value);
                                            setStateF({ dateError: null });
                                            setIsValidateDate(false);
                                        } else {
                                            setIsValidateDate(true);
                                            setStateF({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                        }
                                    }}
                                    disabled={isValidateDate}
                                    type="date"
                                    fullWidth
                                    InputLabelProps={{ shrink: true }}
                                    {...{ ...(stateF.dateError ? stateF.dateError : {}) }} />
                            </Grid>

                            <Grid item xs={6} md={6}>
                                <Button variant="contained" color="primary" onClick={onCheck} fullWidth> { translate('in_depositos_jde.actions.marcar') }</Button>
                            </Grid>
                            <Grid item xs={6} md={6}>
                                <Button variant="contained" color="primary" onClick={onGenerate} fullWidth disabled={loadingConsultaA}> { loadingConsultaA ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('in_depositos_jde.actions.generar') }</Button>
                            </Grid>

                            <Grid item xs={12} >
                                <TextFieldUi
                                    id="outlined-multiline-static"
                                    label="Aviso"
                                    multiline
                                    fullWidth
                                    rows={10}
                                    value={bitacora}
                                    variant="outlined"
                                    inputProps={{
                                        style: {
                                            fontSize: 12,
                                        },
                                    }}
                                />
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>

            </CardContent>
        </Card>
    </>;
};
export default InDepositosMain;

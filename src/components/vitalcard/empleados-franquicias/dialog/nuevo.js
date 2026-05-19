import * as React from 'react';

import {
    Box,
    Button, Card, CardContent, Checkbox,
    CircularProgress,
    Dialog,
    DialogActions, FormControl,
    FormControlLabel,
    Grid, InputLabel, MenuItem, Select,
    TextField as TextFieldUi,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import {
    Datagrid,
    ListContextProvider, Loading, Pagination, TextField,
    useNotify, useTranslate,
} from 'react-admin';
import { useState, useEffect } from 'react';
import moment from 'moment';
import AppBar from '@material-ui/core/AppBar';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import keyBy from 'lodash/keyBy';
import PropTypes from 'prop-types';
import {
    VITAL_CARD_PRC_EMPFR_CARGOS,
    VITAL_CARD_PRC_EMPFR_CENTROS_COSTOS,
    VITAL_CARD_PRC_EMPFR_CLASES,
    VITAL_CARD_PRC_EMPFR_EMPRESAS, VITAL_CARD_PRC_EMPFR_PERSONAS_AB,
    VITAL_CARD_PRC_EMPFR_PERSONAS_CONTRATOS, VITAL_CARD_PRC_EMPFR_PERSONAS_INS_UPD,
    VITAL_CARD_PRC_EMPFR_SUBCARGOS,
    VITAL_CARD_PRC_EMPFR_UBICACIONES,
    VITAL_CARD_PRC_IN_CI_ACTIVO_RAZON,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';

TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.any.isRequired,
    value: PropTypes.any.isRequired,
};

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        'aria-controls': `scrollable-auto-tabpanel-${index}`,
    };
}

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

function TabPanel(props) {
    const {
        children, value, index, ...other
    } = props;
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`scrollable-auto-tabpanel-${index}`}
            aria-labelledby={`scrollable-auto-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box p={1}>
                    <Typography variant={'inherit'}>{children}</Typography>
                </Box>
            )}
        </div>
    );
}

const DialogTitle = withStyles(styles)((props) => {
    const {
        children, classes, onClose, ...other
    } = props;
    return (
        <MuiDialogTitle disableTypography className={classes.root} {...other}>
            <Typography variant="h6">{children}</Typography>
            {onClose ? (
                <IconButton aria-label="close" className={classes.closeButton} onClick={onClose}>
                    <CloseIcon/>
                </IconButton>
            ) : null}
        </MuiDialogTitle>
    );
});

const DialogContent = withStyles((theme) => ({
    root: {
        padding: theme.spacing(2),
    },
}))(MuiDialogContent);

const useStyles = makeStyles((theme) => ({
    formControl: {
        width: '100%',
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    select: {
        height: '19px',
        fontSize: 14,
    },
    label: {
        fontSize: '14px',
    },
    title: {
        fontSize: 12,
    },
}));

const NuevoEmpleado = ({
    openModal, closeModal, onRefresh, identificacion,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [codigo, setCodigo] = useState(null);
    const [documentType, setDocumentType] = useState(-1);
    const [document, setDocument] = useState(null);
    const [firstName, setFirstName] = useState(null);
    const [secondName, setSecondName] = useState(null);
    const [lastName, setLastName] = useState(null);
    const [secondLastName, setSecondLastName] = useState(null);
    const [estadoCivil, setEstadoCivil] = useState(-1);
    const [sexo, setSexo] = useState(-1);
    const [fechaNacimiento, setFechaNacimiento] = useState(moment().format('YYYY-MM-DD'));
    const [numeroCargasFamiliares, setNumeroCargasFamiliares] = useState(null);
    const [email, setEmail] = useState(null);
    const [phone, setPhone] = useState(null);
    const [direccion, setDireccion] = useState(null);
    const [empresa, setEmpresa] = useState(-1);
    const [nombreEmpresa, setNombreEmpresa] = useState(null);
    const [centroCosto, setCentroCosto] = useState(-1);
    const [nombreCentroCosto, setNombreCentroCosto] = useState(null);

    const [cargo, setCargo] = useState(-1);
    const [nombreCargo, setNombreCargo] = useState(null);
    const [clase, setClase] = useState(-1);
    const [nombreClase, setNombreClase] = useState(null);
    const [subCargo, setSubCargo] = useState(-1);
    const [nombreSubCargo, setNombreSubCargo] = useState(null);
    const [ubicacion, setUbicacion] = useState(-1);
    const [nombreUbicacion, setNombreUbicacion] = useState(null);

    const [empresaList, setEmpresaList] = useState([]);
    const [centroCostosList, setCentroCostosList] = useState([]);
    const [cargoList, setCargoList] = useState([]);
    const [subCargoList, setSubCargoList] = useState([]);
    const [clasesList, setClasesList] = useState([]);
    const [ubicacionList, setUbicacionList] = useState([]);

    const [fingreso, setFingreso] = useState(moment().format('YYYY-MM-DD'));
    const [fsalida, setFsalida] = useState(moment().format('YYYY-MM-DD'));

    const [loadingPersona, setLoadingPersona] = useState(false);

    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };

    const [value, setValue] = useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    useEffect(() => {
        if (openModal === true) {
            getEmpresas();
            getCargos();
            getSubCargos();
            getClases();
            getUbicaciones();
            getPersona();
        }
    }, [openModal]);

    useEffect(() => {
        if (empresa !== -1) {
            getCentroCostos();
        }
    }, [empresa]);

    const getEmpresas = () => {
        fetch(`${VITAL_CARD_PRC_EMPFR_EMPRESAS}`, {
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
                setEmpresaList(json.empresas);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const getCentroCostos = () => {
        const params = new URLSearchParams({
            empresa,
        });
        fetch(`${VITAL_CARD_PRC_EMPFR_CENTROS_COSTOS}?${params.toString()}`, {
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
                setCentroCostosList(json.centroCostos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const getCargos = () => {
        fetch(`${VITAL_CARD_PRC_EMPFR_CARGOS}`, {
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
                setCargoList(json.cargos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const getSubCargos = () => {
        fetch(`${VITAL_CARD_PRC_EMPFR_SUBCARGOS}`, {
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
                setSubCargoList(json.subCargos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const getClases = () => {
        fetch(`${VITAL_CARD_PRC_EMPFR_CLASES}`, {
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
                setClasesList(json.clases);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const getUbicaciones = () => {
        fetch(`${VITAL_CARD_PRC_EMPFR_UBICACIONES}`, {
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
                setUbicacionList(json.ubicaciones);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const getPersona = () => {
        const params = new URLSearchParams({
            identificacion,
        });

        setLoadingPersona(true);
        fetch(`${VITAL_CARD_PRC_EMPFR_PERSONAS_AB}?${params.toString()}`, {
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
                if (json.personas.length === 1) {
                    setCodigo(json.personas[0].codigo);
                    setDocumentType(json.personas[0].tipoIdentificacion);
                    setDocument(json.personas[0].identificacion);
                    setFirstName(json.personas[0].primerNombre);
                    setSecondName(json.personas[0].segundoNombre);
                    setLastName(json.personas[0].primerApellido);
                    setSecondLastName(json.personas[0].segundoApellido);
                    setEstadoCivil(json.personas[0].estadoCivil);
                    setSexo(json.personas[0].sexo);
                    setFechaNacimiento(json.personas[0].fechaNacimiento);
                    setNumeroCargasFamiliares(json.personas[0].numeroCargasFamiliares);
                    setEmail(json.personas[0].correoElectronico);
                    setPhone(json.personas[0].telefono);
                    setDireccion(json.personas[0].direccion);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingPersona(false);
            });
    };

    const onSave = () => {
        if (documentType === -1) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!document) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!firstName) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!secondName) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!lastName) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!secondLastName) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (estadoCivil === -1) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (sexo === -1) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!fechaNacimiento) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!numeroCargasFamiliares) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!email) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!phone) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!direccion) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (!fingreso) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        // if (!fsalida) {
        //     notify('Complete los campos requeridos', notifyLevel.INFO);
        //     return;
        // }

        if (empresa === -1) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (centroCosto === -1) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (cargo === -1) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (subCargo === -1) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (clase === -1) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (ubicacion === -1) {
            notify('Complete los campos requeridos', notifyLevel.INFO);
            return;
        }

        if (documentType === 'C' && document.length === 10) {
            let total = 0;
            let individual;
            let isNumeric = true;

            // eslint-disable-next-line no-plusplus
            for (let position = 0; position < 10; position++) {
                individual = document.toString().substring(position, position + 1);

                // eslint-disable-next-line no-restricted-globals
                if (isNaN(individual)) {
                    // eslint-disable-next-line no-restricted-globals
                    isNumeric = false;
                    break;
                } else {
                    // Si la posición es menor a 9
                    // eslint-disable-next-line no-lonely-if
                    if (position < 9) {
                        // Si la posición es par, osea 0, 2, 4, 6, 8.
                        if (position % 2 === 0) {
                            // Si el número individual de la cédula es mayor a 5
                            if (parseInt(individual, 10) * 2 > 9) {
                                // Se duplica el valor, se obtiene la parte decimal y se aumenta uno
                                // y se lo suma al total
                                total += 1 + ((parseInt(individual, 10) * 2) % 10);
                            } else {
                                // Si el número individual de la cédula es menor que 5 solo se lo duplica
                                // y se lo suma al total
                                total += parseInt(individual, 10) * 2;
                            }
                            // Si la posición es impar (1, 3, 5, 7)
                        } else {
                            // Se suma el número individual de la cédula al total
                            total += parseInt(individual, 10);
                        }
                    }
                }
            }

            if ((total % 10) !== 0) {
                total = (total - (total % 10) + 10) - total;
            } else {
                total = 0;
            }

            if (isNumeric) {
                // El total debe ser igual al último número de la cédula
                // La cédula debe contener al menos 10 dígitos
                if (document.toString().length !== 10) {
                    alert('La c\u00E9dula debe ser de: 10 d\u00EDgitos.');
                    return;
                }

                // El número de cédula no debe ser cero
                if (parseInt(document, 10) === 0) {
                    alert('La c\u00E9dula ingresada no puede ser cero.');
                    return;
                }

                // El total debe ser igual al último número de la cédula
                if (total !== parseInt(individual, 10)) {
                    alert('La c\u00E9dula ingresada no es v\u00E1lida.');
                    return;
                }

                console.log('cédula válida', document);
            }
        }

        if (documentType === 'R' && document.length < 13) {
            alert('El RUC ingresada no es v\u00E1lido.');
            return;
        }

        if (documentType === 'R' && document.length > 13) {
            alert('El RUC ingresada no es v\u00E1lido.');
            return;
        }

        const obj = {};
        obj.codigo = codigo;
        obj.tipoIdentificacion = documentType;
        obj.identificacion = document;
        obj.primerNombre = firstName;
        obj.segundoNombre = secondName;
        obj.primerApellido = lastName;
        obj.segundoApellido = secondLastName;
        obj.estadoCivil = estadoCivil;
        obj.sexo = sexo;
        obj.fechaNacimiento = fechaNacimiento;
        obj.numeroCargasFamiliares = numeroCargasFamiliares;
        obj.correoElectronico = email;
        obj.telefono = phone;
        obj.direccion = direccion;
        obj.fechaIngreso = fingreso;
        obj.fechaSalida = fsalida;
        obj.estado = 'A';
        obj.empresa = empresa;
        obj.centroCosto = centroCosto;
        obj.empleado = codigo;
        obj.cargo = cargo;
        obj.subcargo = subCargo;
        obj.ubicacion = ubicacion;
        obj.clase = clase;

        const requestBody = {};
        requestBody.persona = obj;

        setLoading(true);
        fetch(`${VITAL_CARD_PRC_EMPFR_PERSONAS_INS_UPD}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBody),
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                    closeModal();
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
                onRefresh();
            });
    };

    function renderEmpresas() {
        return empresaList.map((dt, i) => (
            <MenuItem
                label={translate('empfr.fields.empresa')}
                value={dt.empresa}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    function renderCentroCostos() {
        return centroCostosList.map((dt, i) => (
            <MenuItem
                label={translate('empfr.fields.empresa')}
                value={dt.id}
                key={i}
                name={dt.name}
            >
                {dt.name}
            </MenuItem>
        ));
    }

    function renderCargos() {
        return cargoList.map((dt, i) => (
            <MenuItem
                label={translate('empfr.fields.empresa')}
                value={dt.id}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    function renderSubCargo() {
        return subCargoList.map((dt, i) => (
            <MenuItem
                label={translate('empfr.fields.empresa')}
                value={dt.id}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    function renderClases() {
        return clasesList.map((dt, i) => (
            <MenuItem
                label={translate('empfr.fields.empresa')}
                value={dt.id}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    function renderUbicacion() {
        return ubicacionList.map((dt, i) => (
            <MenuItem
                label={translate('empfr.fields.empresa')}
                value={dt.id}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    return <>
        <Dialog open={openModal} maxWidth={'md'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Nuevo empleado</DialogTitle>
            <DialogContent dividers>

                {
                    loadingPersona ? <Loading/>
                        : <div className={classes.root}>
                            <AppBar position="static" color="default">
                                <Tabs
                                    value={value}
                                    onChange={handleChange}
                                    indicatorColor="primary"
                                    textColor="primary"
                                    variant="scrollable"
                                    scrollButtons="auto"
                                    aria-label="scrollable auto tabs example"
                                >
                                    <Tab fullWidth={true} label={translate('empfr.fields.datos')} {...a11yProps(0)} />
                                    <Tab fullWidth={true}
                                        label={translate('empfr.fields.datosEmpresa')} {...a11yProps(1)} />
                                    <Tab fullWidth={true}
                                        label={translate('empfr.fields.datosCargo')} {...a11yProps(2)} />
                                </Tabs>
                            </AppBar>
                            <TabPanel value={value} index={0}>
                                <Card>
                                    <CardContent>
                                        <Grid container spacing={2}>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel
                                                        htmlFor="sc">{translate('empfr.fields.documentType')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        value={documentType}
                                                        onChange={(e) => setDocumentType(e.target.value)}
                                                        id="sc">
                                                        <MenuItem value={-1}>
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        <MenuItem value={'C'}>Cedula</MenuItem>
                                                        <MenuItem value={'R'}>RUC</MenuItem>
                                                        <MenuItem value={'P'}>Pasaporte</MenuItem>

                                                    </Select>
                                                </FormControl>
                                            </Grid>

                                            <Grid item md={6}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.document')}
                                                    size={'small'}
                                                    value={document}
                                                    onChange={(e) => {
                                                        setDocument(e.target.value);
                                                    }}
                                                    fullWidth
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>

                                            <Grid item md={3}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.firstName')}
                                                    size={'small'}
                                                    value={firstName}
                                                    onChange={(e) => setFirstName(e.target.value)}
                                                    fullWidth
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>
                                            <Grid item md={3}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.secondName')}
                                                    size={'small'}
                                                    value={secondName}
                                                    onChange={(e) => setSecondName(e.target.value)}
                                                    fullWidth
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>
                                            <Grid item md={3}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.lastName')}
                                                    size={'small'}
                                                    value={lastName}
                                                    onChange={(e) => setLastName(e.target.value)}
                                                    fullWidth
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>
                                            <Grid item md={3}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.secondLastName')}
                                                    size={'small'}
                                                    value={secondLastName}
                                                    onChange={(e) => setSecondLastName(e.target.value)}
                                                    fullWidth
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>

                                            <Grid item md={3}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel
                                                        htmlFor="sc">{translate('empfr.fields.estadocivil')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        value={estadoCivil}
                                                        onChange={(e) => setEstadoCivil(e.target.value)}
                                                        id="sc">
                                                        <MenuItem value={-1}>
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        <MenuItem value={'S'}>Soltero/a</MenuItem>
                                                        <MenuItem value={'C'}>Casado/a</MenuItem>
                                                        <MenuItem value={'D'}>Divorciado/a</MenuItem>
                                                        <MenuItem value={'U'}>Union Libre</MenuItem>
                                                        <MenuItem value={'V'}>Viudo/a</MenuItem>

                                                    </Select>
                                                </FormControl>
                                            </Grid>

                                            <Grid item md={3}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel
                                                        htmlFor="sc">{translate('empfr.fields.sexo')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        value={sexo}
                                                        onChange={(e) => setSexo(e.target.value)}
                                                        id="sc">
                                                        <MenuItem value={-1}>
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        <MenuItem value={'M'}>Masculino</MenuItem>
                                                        <MenuItem value={'F'}>Femenino</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </Grid>

                                            <Grid item md={3}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.fechaNacimiento')}
                                                    size={'small'}
                                                    value={fechaNacimiento}
                                                    onChange={(e) => setFechaNacimiento(e.target.value)}
                                                    fullWidth
                                                    type="date"
                                                    inputProps={{
                                                        max: moment().format('YYYY-MM-DD'),
                                                    }}
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>

                                            <Grid item md={3}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.numeroCargasFamiliares')}
                                                    size={'small'}
                                                    value={numeroCargasFamiliares}
                                                    onChange={(e) => setNumeroCargasFamiliares(e.target.value)}
                                                    fullWidth
                                                    type="number"
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>

                                            <Grid item md={3}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.email')}
                                                    size={'small'}
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    fullWidth
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>
                                            <Grid item md={3}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.phone')}
                                                    size={'small'}
                                                    value={phone}
                                                    type="number"
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    fullWidth
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>
                                            <Grid item md={6}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.direccion')}
                                                    size={'small'}
                                                    value={direccion}
                                                    onChange={(e) => setDireccion(e.target.value)}
                                                    fullWidth
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>

                                            <Grid item md={3}>
                                                <TextFieldUi
                                                    label={translate('empfr.fields.fingreso')}
                                                    size={'small'}
                                                    value={fingreso}
                                                    onChange={(e) => setFingreso(e.target.value)}
                                                    fullWidth
                                                    type="date"
                                                    inputProps={{
                                                        max: moment().format('YYYY-MM-DD'),
                                                    }}
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>

                                            <Grid item md={3}>
                                                <FormControlLabel classes={{ label: classes.label }}
                                                    control={<Checkbox size={'small'} checked={true}
                                                        onClick={() => console.log()}
                                                        name="complete"/>}
                                                    label={translate('empfr.fields.estado')}
                                                />
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </TabPanel>
                            <TabPanel value={value} index={1}>
                                <Card>
                                    <CardContent>
                                        <Grid container spacing={2}>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel
                                                        htmlFor="sc">{translate('empfr.fields.empresa')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        value={empresa}
                                                        onChange={(e) => setEmpresa(e.target.value)}
                                                        id="sc">
                                                        <MenuItem value={-1}>
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        {renderEmpresas()}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel
                                                        htmlFor="sc">{translate('empfr.fields.centroCosto')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        value={centroCosto}
                                                        onChange={(e) => setCentroCosto(e.target.value)}
                                                        id="sc">
                                                        <MenuItem value={-1}>
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        {renderCentroCostos()}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </TabPanel>
                            <TabPanel value={value} index={2}>
                                <Card>
                                    <CardContent>
                                        <Grid container spacing={2}>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel
                                                        htmlFor="sc">{translate('empfr.fields.cargo')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        value={cargo}
                                                        onChange={(e) => setCargo(e.target.value)}
                                                        id="sc">
                                                        <MenuItem value={-1}>
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        {renderCargos()}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel
                                                        htmlFor="sc">{translate('empfr.fields.subcargo')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        value={subCargo}
                                                        onChange={(e) => setSubCargo(e.target.value)}
                                                        id="sc">
                                                        <MenuItem value={-1}>
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        {renderSubCargo()}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel
                                                        htmlFor="sc">{translate('empfr.fields.clase')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        value={clase}
                                                        onChange={(e) => setClase(e.target.value)}
                                                        id="sc">
                                                        <MenuItem value={-1}>
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        {renderClases()}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel
                                                        htmlFor="sc">{translate('empfr.fields.ubicacion')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        value={ubicacion}
                                                        onChange={(e) => setUbicacion(e.target.value)}
                                                        id="sc">
                                                        <MenuItem value={-1}>
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        {renderUbicacion()}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </TabPanel>
                        </div>
                }

            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    disabled={loading}
                    onClick={() => onSave()}
                    fullWidth>
                    {loading ? <CircularProgress className={classes.circularProgress} color="inherit"
                        size={25}/> : translate('inci.actions.registrar')}
                </Button>
                <Button
                    variant="contained"
                    color="default"
                    size={'small'}
                    disabled={loading}
                    onClick={() => {
                        setValue(0);
                        closeModal();
                    }}
                    fullWidth>
                    {translate('quotas.fields.cancel')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default NuevoEmpleado;

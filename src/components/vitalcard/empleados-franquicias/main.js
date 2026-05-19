import * as React from 'react';
import { useState } from 'react';
import {
    Datagrid, ListContextProvider, Loading, TextField, useNotify, useTranslate,
} from 'react-admin';

import { makeStyles } from '@material-ui/styles';

import { useDispatch } from 'react-redux';
import {
    Button,
    ButtonGroup,
    Card,
    CardContent,
    Checkbox,
    CircularProgress,
    Grid,
    TextField as TextFieldUi,
    Tooltip,
} from '@material-ui/core';
import keyBy from 'lodash/keyBy';
import moment from 'moment';
import EditIcon from '@material-ui/icons/Edit';
import LibraryBooksIcon from '@material-ui/icons/LibraryBooks';
import NuevoEmpleado from './dialog/nuevo';
import {
    VITAL_CARD_PRC_EMPFR_PERSONAS_ACTIVAR,
    VITAL_CARD_PRC_EMPFR_PERSONAS_CONTRATOS,
    VITAL_CARD_PRC_EMPFR_PERSONAS_INS_UPD,
} from '../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import EditarEmpleado from './dialog/edit';
import ReportEmpleado from './dialog/report';

const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120, width: '100%', fontSize: 12,
    },
}));

const InEmpFr = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();

    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };

    const [document, setDocument] = useState(null);
    const [selectedPersona, setSelectedPersona] = useState(null);
    const [loadingA, setLoadingA] = useState(false);
    const [nuevoModal, setNuevoModal] = useState(false);
    const [editarModal, setEditarModal] = useState(false);
    const [reportModal, setReportModal] = useState(false);

    const [puedeCrear, setPuedeCrear] = useState(false);

    const [personaList, setPersonaList] = useState([]);
    const [loadingPersonaList, setLoadingPersonaList] = useState(false);

    const getPersonas = () => {
        const params = new URLSearchParams({
            identificacion: document,
            empresa: ' ',
        });
        setPersonaList([]);
        setPuedeCrear(false);
        setLoadingA(true);
        setLoadingPersonaList(true);
        fetch(`${VITAL_CARD_PRC_EMPFR_PERSONAS_CONTRATOS}?${params.toString()}`, {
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
                setPersonaList(json.personas);

                if (json.personas.length <= 0) {
                    setPuedeCrear(true);
                    notify('El empleado no existe, debe crearlo', notifyLevel.INFO);
                } else {
                    setPuedeCrear(false);
                    if (json.personas[0]) {
                        json.personas[0].nombresCompletos = `${json.personas[0].primerNombre} ${json.personas[0].segundoNombre}  ${json.personas[0].primerApellido}  ${json.personas[0].segundoApellido} `;
                    }
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingA(false);
                setLoadingPersonaList(false);
            });
    };

    const [load, setLoad] = useState(0);
    const BooleanCheck = ({ record = {}, source }) => {
        const person = personaList.find((x) => x.id === record.id);

        console.log(record);
        console.log(source);

        function changeEstado() {
            const obj = {};
            obj.codigo = person.codigo;
            obj.tipoIdentificacion = person.tipoIdentificacion;
            obj.identificacion = person.identificacion;
            obj.primerNombre = person.primerNombre;
            obj.segundoNombre = person.segundoNombre;
            obj.primerApellido = person.primerApellido;
            obj.segundoApellido = person.segundoApellido;
            obj.estadoCivil = person.estadoCivil;
            obj.sexo = person.sexo;
            obj.fechaNacimiento = person.fechaNacimiento;
            obj.numeroCargasFamiliares = person.numeroCargasFamiliares;
            obj.correoElectronico = person.correoElectronico;
            obj.telefono = person.telefono;
            obj.direccion = person.direccion;
            obj.fechaIngreso = person.fechaIngreso;
            obj.fechaSalida = moment().format('YYYY-MM-DD');

            if (record.estado === 'R') {
                obj.estado = 'A';
            } else {
                obj.estado = 'R';
            }
            obj.empresa = person.empresa;
            obj.centroCosto = person.centroCosto;
            obj.empleado = person.empleado;
            obj.cargo = person.cargo;
            obj.subcargo = person.subcargo;
            obj.ubicacion = person.ubicacion;
            obj.clase = person.clase;

            const requestBody = {};
            requestBody.persona = obj;

            // eslint-disable-next-line no-restricted-globals
            if (confirm('¿Está seguro de activar/desactivar al empleado? ') === true) {
                console.log('SI');
                console.log(requestBody);
                if (obj.estado === 'R') {
                    setLoad(true);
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
                                notify(message, notifyLevel[json.excepcion.level]);
                            } else {
                                const key = json.excepcion.id;
                                const message = translate(`${key}`);
                                notify(message, notifyLevel[json.excepcion.level]);
                            }
                        })
                        .catch((error) => {
                            console.log(error);

                            notify('Error inesperado en el servidor', notifyLevel.ERROR);
                        })
                        .finally(() => {
                            getPersonas();
                            setLoad(false);
                        });
                } else {
                    setLoad(true);
                    fetch(`${VITAL_CARD_PRC_EMPFR_PERSONAS_ACTIVAR}`, {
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
                                notify(message, notifyLevel[json.excepcion.level]);
                            } else {
                                const key = json.excepcion.id;
                                const message = translate(`${key}`);
                                notify(message, notifyLevel[json.excepcion.level]);
                            }
                        })
                        .catch((error) => {
                            console.log(error);

                            notify('Error inesperado en el servidor', notifyLevel.ERROR);
                        })
                        .finally(() => {
                            getPersonas();
                            setLoad(false);
                        });
                }
            } else {
                console.log('No');
            }
        }

        return load === true ? <CircularProgress className={classes.circularProgress} color="inherit" size={20}/>
            : <Checkbox checked={record.estado === 'A'} onClick={() => changeEstado()}
                color="primary"/>;
    };

    const ButtonAcciones = ({ record = {}, source }) => {
        function onEdit() {
            setSelectedPersona(record);
            setEditarModal(true);
        }

        return <>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <ButtonGroup variant="text" size="small" color="primary">
                        <Tooltip title="Editar">
                            <Button startIcon={<EditIcon/>} onClick={onEdit}></Button>
                        </Tooltip>
                    </ButtonGroup>
                </Grid>
            </Grid>
        </>;
    };

    return <>
        <Card className={classes.root}>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item md={12}>
                        Administración - Empleados franquiciados
                    </Grid>
                    <Grid item md={6}>
                        <TextFieldUi
                            label={translate('empfr.fields.document')}
                            value={document}
                            size={'small'}
                            onChange={(e) => setDocument(e.target.value)}
                            fullWidth
                            inputProps={{ style: TextFieldStyle }}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item md={2}>
                        <Button
                            variant="contained"
                            color="primary"
                            size={'small'}
                            disabled={loadingA}
                            onClick={() => {
                                if (!document) {
                                    notify('Ingrese una identificación', notifyLevel.INFO);
                                    return;
                                }
                                getPersonas();
                            }}
                            fullWidth>
                            {loadingA ? <CircularProgress className={classes.circularProgress} color="inherit"
                                size={25}/> : translate('empfr.fields.search')}
                        </Button>
                    </Grid>
                    <Grid item md={3}>
                        <Button
                            variant="contained"
                            color="primary"
                            size={'small'}
                            disabled={!puedeCrear}
                            onClick={() => {
                                setNuevoModal(true);
                            }}
                            fullWidth>
                            {translate('empfr.fields.add')}
                        </Button>
                    </Grid>
                    <Grid item md={1}>
                        <Button
                            variant="contained"
                            color="primary"
                            size={'small'}
                            startIcon={<LibraryBooksIcon/>}
                            onClick={() => {
                                setReportModal(true);
                            }}
                            fullWidth>
                        </Button>
                    </Grid>
                </Grid>
            </CardContent>

            <CardContent>
                <Grid container spacing={2}>
                    <Grid item md={12}>

                        {
                            loadingPersonaList ? <Loading/>
                                : <ListContextProvider className={classes.list} value={{
                                    data: keyBy(personaList, 'id'),
                                    ids: personaList.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/',
                                    selectedIds: [],
                                }}>
                                    <Datagrid>
                                        <TextField source="nempresa"
                                            label={translate('empfr.fields.empresa').replace('*', '')}/>
                                        <TextField source="codigo" label={translate('empfr.fields.empleado')}/>
                                        <TextField source="nombresCompletos" label={translate('empfr.fields.nombres')}/>
                                        <TextField source="ncargo"
                                            label={translate('empfr.fields.cargo').replace('*', '')}/>
                                        <TextField source="nsubcargo"
                                            label={translate('empfr.fields.subcargo').replace('*', '')}/>
                                        <TextField source="ncentroCosto"
                                            label={translate('empfr.fields.nombreFranquicia')}/>
                                        <BooleanCheck source="estado"
                                            label={translate('empfr.fields.estado').replace('*', '')}/>
                                        <TextField source="fechaIngreso"
                                            label={translate('empfr.fields.fingreso').replace('*', '')}/>
                                        <TextField source="fechaSalida"
                                            label={translate('empfr.fields.fsalida').replace('*', '')}/>
                                        <ButtonAcciones label={translate('inci.fields.acciones')}/>
                                    </Datagrid>
                                </ListContextProvider>}

                    </Grid>
                </Grid>

            </CardContent>
        </Card>

        <NuevoEmpleado openModal={nuevoModal} closeModal={() => setNuevoModal(false)} onRefresh={() => getPersonas()}
            identificacion={document}/>
        <EditarEmpleado openModal={editarModal} closeModal={() => setEditarModal(false)} onRefresh={() => getPersonas()}
            persona={selectedPersona}/>
        <ReportEmpleado openModal={reportModal} closeModal={() => setReportModal(false)} />
    </>;
};
export default InEmpFr;

import React, { useEffect, useRef, useState } from 'react';
import {
    BooleanField,
    Datagrid,
    DateField, DateInput, Filter,
    List, SearchInput,
    TextField, TextInput, useListContext, useNotify,
    useTranslate,
} from 'react-admin';
import AppBar from '@material-ui/core/AppBar';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import Box from '@material-ui/core/Box';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import PropTypes from 'prop-types';
import GetAppIcon from '@material-ui/icons/GetApp';
import CircularProgress from '@material-ui/core/CircularProgress';
import moment from 'moment';
import Alert from '@material-ui/lab/Alert';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Chip } from '@material-ui/core';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
import PagesShow from './PagesShow';
import {
    VITAL_CARD_ADMIN_REPORT_AUDIT_JASPERS,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import { setFiles, setJsonResponse } from '../../../websocket-client/WebSocketClientSlice';

TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.any.isRequired,
    value: PropTypes.any.isRequired,
};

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

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        'aria-controls': `scrollable-auto-tabpanel-${index}`,
    };
}

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
        width: '100%',
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    titletab: {
        fontWeight: 'bold',
    },
    main: {
        display: 'flex',
        flexWrap: 'wrap',
        marginTop: -8,
        marginBottom: -8,
    },
    chip: { margin: 4 },
}));

const exportExcelRolesPages = (resource) => {
    const fileType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
    const dataExportar = [];

    const cabezeras = [
        'Nombre',
        'Descripcion',
        'Estado_Rol',
        'Paginas',
        'Url',
        'Estado_Pagina',
    ];
    // TODO: Se cambia data seleccionada x data completa para ser exportada
    const selectedData = [];
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < resource.length; i++) {
        const options = resource[i].menuOptions;
        if (options.length === 0) {
            const item = {
                Nombre: resource[i].name,
                Descripcion: resource[i].description,
                Estado_Rol: resource[i].enable ? 'Activo' : 'Inactivo',
                Paginas: '',
                Url: '',
                Estado_Pagina: '',
            };
            selectedData.push(item);
        } else {
            // eslint-disable-next-line no-plusplus
            for (let j = 0; j < options.length; j++) {
                const item = {
                    Nombre: resource[i].name,
                    Descripcion: resource[i].description,
                    Estado_Rol: resource[i].enable ? 'Activo' : 'Inactivo',
                    Paginas: options[j].description,
                    Url: options[j].url,
                    Estado_Pagina: options[j].enable ? 'Activo' : 'Inactivo',
                };
                selectedData.push(item);
            }
        }
    }
    /* const selectedData = resource.map((item) => ({
        Nombre: item.name,
        Descripcion: item.description,
        Activo: item.enable ? 'Activo' : 'Inactivo',
        Paginas: item.menuOptions,
    })); */
    dataExportar.push(...selectedData);
    const ws = XLSX.utils.json_to_sheet(dataExportar, { header: cabezeras });
    const wb = { Sheets: { data: ws }, SheetNames: ['data'] };
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: fileType });
    FileSaver.saveAs(data, `rol_paginas${new Date().getTime()}.xlsx`);
};

const ListReports = (props) => {
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();
    const notify = useNotify();

    const user = JSON.parse(localStorage.getItem('user'));
    const [fechaInicio, setFechaInicio] = useState(undefined);
    const [fechaFin, setFechaFin] = useState(undefined);

    const [fechaInicioR, setFechaInicioR] = useState(undefined);
    const [fechaFinR, setFechaFinR] = useState(undefined);

    const [fechaInicioUR, setFechaInicioUR] = useState(undefined);
    const [fechaFinUR, setFechaFinUR] = useState(undefined);

    const [identidad, setIdentidad] = useState('');
    const [creadoPor, setCreadoPor] = useState('');
    const [modificadoPor, setModificadoPor] = useState('');

    const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);

    const [value, setValue] = useState(0);
    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    useEffect(() => {
        const startOfMonth = moment().startOf('month').format('YYYY-MM-DD');
        const endOfMonth = moment().endOf('month').format('YYYY-MM-DD');
    }, []);

    const exportExcelUsers = (resource) => {
        let url = '';
        let etiqueta = '';
        let campo = '';
        let valor = '';
        /* if ((fechaInicioUR === '' && fechaFinUR === '') || (fechaInicioUR === undefined && fechaFinUR === undefined)) {
            notify('Seleccione rango de fechas', 'error');
            return;
        } */
        if (document.getElementById('identification') !== null) {
            etiqueta = 'Identificacion';
            campo = 'identification';
            valor = document.getElementById('identification').value;
            url = `&etiqueta=${etiqueta}&campo=${campo}&valor=${valor}`;
        }
        setIsLoadingGenerate(true);
        fetch(`${VITAL_CARD_ADMIN_REPORT_AUDIT_JASPERS}?reporte=users&desde=${fechaInicio}&hasta=${fechaFin}${url}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                if (json.file !== null && json.id !== null) {
                    dispatch(setJsonResponse(json));
                } else {
                    notify(translate(`websocket.${json.alert.message}`), notifyLevel.INFO);
                    // dispatch(setFiles([...websocketFiles, fileId]));
                }
            })
            .finally(() => {
                setIsLoadingGenerate(false);
            });
    };

    const exportExcelRoles = (resource) => {
        let url = '';
        let etiqueta = '';
        let campo = '';
        let valor = '';
        /* if ((fechaInicioUR === '' && fechaFinUR === '') || (fechaInicioUR === undefined && fechaFinUR === undefined)) {
            notify('Seleccione rango de fechas', 'error');
            return;
        } */
        if (document.getElementById('name') !== null) {
            etiqueta = 'Rol';
            campo = 'name';
            valor = document.getElementById('name').value;
            url = `&etiqueta=${etiqueta}&campo=${campo}&valor=${valor}`;
        }
        setIsLoadingGenerate(true);
        fetch(`${VITAL_CARD_ADMIN_REPORT_AUDIT_JASPERS}?reporte=roles&desde=${fechaInicioR}&hasta=${fechaFinR}${url}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                if (json.file !== null && json.id !== null) {
                    dispatch(setJsonResponse(json));
                } else {
                    notify(translate(`websocket.${json.alert.message}`), notifyLevel.INFO);
                    // dispatch(setFiles([...websocketFiles, fileId]));
                }
            })
            .finally(() => {
                setIsLoadingGenerate(false);
            });
    };

    const exportExcelUersRoles = (resource) => {
        let url = '';
        let etiqueta;
        let campo;
        let valor;
        if ((fechaInicioUR === '' && fechaFinUR === '') || (fechaInicioUR === undefined && fechaFinUR === undefined)) {
            notify('Seleccione rango de fechas', 'error');
            return;
        }
        if (document.getElementById('user') !== null) {
            etiqueta = 'Usuario';
            campo = 'ul.username';
            valor = document.getElementById('user').value;
            url = `&etiqueta=${etiqueta}&campo=${campo}&valor=${valor}`;
        }
        if (document.getElementById('role') !== null) {
            etiqueta = 'Rol';
            campo = 'rl.name';
            valor = document.getElementById('role').value;
            url = `&etiqueta=${etiqueta}&campo=${campo}&valor=${valor}`;
        }
        // rl.name
        // u.created_by
        // fetch(`${VITAL_CARD_ADMIN_REPORT_AUDIT_JASPERS}?reporte=user_role&desde=${fechaInicio}&hasta=${fechaFin}&etiqueta=${etiqueta}&campo=${campo}&valor=${valor}`, {
        setIsLoadingGenerate(true);
        fetch(`${VITAL_CARD_ADMIN_REPORT_AUDIT_JASPERS}?reporte=user_role&desde=${fechaInicioUR}&hasta=${fechaFinUR}${url}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                if (json.file !== null && json.id !== null) {
                    dispatch(setJsonResponse(json));
                } else {
                    notify(translate(`websocket.${json.alert.message}`), notifyLevel.INFO);
                    // dispatch(setFiles([...websocketFiles, fileId]));
                }
            })
            .finally(() => {
                setIsLoadingGenerate(false);
            });
    };

    const PostFilterUsers = (p) => {
        const { displayedFilters } = p;
        useEffect(() => {
            if (displayedFilters !== undefined) {
                if (Object.keys(displayedFilters).length > 0) {
                    console.log({ p });
                }
            }
        }, [p]);
        return <div>
            <Filter {...p} >
                <DateInput source="from_date" label="Fecha desde" alwaysOn
                    inputProps={{ max: moment().format('YYYY-MM-DD') }}
                    // initialValue={moment().format('YYYY-MM-DD')}
                    value={fechaInicio}
                    onChange={(e) => {
                        setFechaInicio(e.target.value);
                    }}
                />
                <DateInput source="to_date" label="Fecha hasta" alwaysOn
                    // initialValue={moment().format('YYYY-MM-DD')}
                    inputProps={{
                        max: moment().format('YYYY-MM-DD'),
                        min: fechaInicio,
                    }}
                    value={fechaFin}
                    onChange={(e) => {
                        setFechaFin(e.target.value);
                    }}
                />
                <TextInput label="Identificación" resettable source="identification"/>
            </Filter>
            {p.context === 'button'
                ? <Button
                    disabled={isLoadingGenerate}
                    startIcon={isLoadingGenerate ? <CircularProgress size={'20px'}/> : <GetAppIcon/>}
                    color='primary'
                    variant="contained"
                    style={{ textTransform: 'none' }}
                    onClick={() => exportExcelUsers()}>Exportar</Button> : null}
        </div>;
    };

    const PostFilterRoles = (pr) => {
        const { displayedFilters } = pr;
        /* useEffect(() => {
            if (displayedFilters !== undefined) {
                if (Object.keys(displayedFilters).length > 0) {
                    console.log({ displayedFilters });
                    if (displayedFilters.name === undefined) {
                        delete displayedFilters.creationUser;
                        delete displayedFilters.updateUser;
                    }
                    if (displayedFilters.creationUser === undefined) {
                        delete displayedFilters.name;
                        delete displayedFilters.updateUser;
                    }
                    if (displayedFilters.updateUser === undefined) {
                        delete displayedFilters.name;
                        delete displayedFilters.creationUser;
                    }
                }
            }
        }, [pr]); */
        return <div>
            <Filter {...pr}>
                <DateInput source="fromDate" label="Fecha desde" alwaysOn
                    inputProps={{ max: moment().format('YYYY-MM-DD') }}
                    value={fechaInicioR}
                    onChange={(e) => {
                        setFechaInicioR(e.target.value);
                    }}
                />

                <DateInput source="toDate" label="Fecha hasta" alwaysOn
                    inputProps={{
                        max: moment().format('YYYY-MM-DD'),
                        min: fechaInicioR,
                    }}
                    value={fechaFinR}
                    onChange={(e) => {
                        setFechaFinR(e.target.value);
                    }}
                />
                <TextInput label="Rol" source="name" />
                {/* <TextInput label="Creado por" source="creationUser" /> */}
                {/* <TextInput label="Modificado por" source="updateUser" /> */}
            </Filter>
            {pr.context === 'button'
                ? <Button
                    disabled={isLoadingGenerate}
                    startIcon={isLoadingGenerate ? <CircularProgress size={'20px'}/> : <GetAppIcon/>}
                    color='primary'
                    variant="contained"
                    style={{ textTransform: 'none' }}
                    onClick={() => exportExcelRoles()}>Exportar</Button> : null}
        </div>;
    };

    const PostFilterUserRoles = (p) => {
        const { displayedFilters } = p;
        const { context } = p;
        /* useEffect(() => {
            console.log('filterValues', displayedFilters.user);
            if ( displayedFilters.user === undefined) {
                console.log('Entro1');
                delete displayedFilters.user;
            }
            if ( displayedFilters.role === undefined) {
                console.log('Entro2');
                delete displayedFilters.role;
            }
             if (displayedFilters !== undefined) {
                if (Object.keys(displayedFilters).length > 0) {
                    console.log('filterValues', { p });

                }
            }
        }, [displayedFilters]); */
        return <div>
            <Filter {...p}>
                <DateInput source="fromDate" label="Fecha desde" alwaysOn
                    inputProps={{
                        max: moment()
                            .format('YYYY-MM-DD'),
                    }}
                    // initialValue={moment().format('YYYY-MM-DD')}
                    value={fechaInicioUR}
                    onChange={(e) => {
                        setFechaInicioUR(e.target.value);
                    }}
                />
                <DateInput source="toDate" label="Fecha hasta" alwaysOn
                    inputProps={{
                        max: moment()
                            .format('YYYY-MM-DD'),
                        min: fechaInicioUR,
                    }}
                    // initialValue={moment().format('YYYY-MM-DD')}
                    value={fechaFinUR}
                    onChange={(e) => {
                        setFechaFinUR(e.target.value);
                    }}
                />
                <TextInput label="Usuario" source="user"/>
                <TextInput label="Rol" source="role"/>
                {/* <TextInput label="Creado por" source="createdBy"/> */}
            </Filter>
            {p.context === 'button'
                ? <Button
                    disabled={isLoadingGenerate}
                    startIcon={isLoadingGenerate ? <CircularProgress size={'20px'}/> : <GetAppIcon/>}
                    color='primary'
                    variant="contained"
                    style={{ textTransform: 'none' }}
                    onClick={() => exportExcelUersRoles()}>Exportar</Button> : null}
        </div>;
    };

    // eslint-disable-next-line consistent-return
    const TextFieldStatus = (props) => {
        const { record } = props;
        if (record === undefined) {
            return <Chip size="small" label={''}/>;
        }
        // eslint-disable-next-line default-case
        switch (record.revision) {
        case 0: return <Chip size="small" variant="outlined" color={'primary'} className={classes.chip} label={'Agregar'} />;
        case 1: return <Chip size="small" label={'Actualizar'} />;
        case 2: return <Chip size="small" label={'Eliminar'} color="secondary" className={classes.chip}/>;
        default: return <Chip size="small" label={''}/>;
        }
    };

    return <div className={classes.root}>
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
                <Tab fullWidth={true} className={classes.titletab} label={translate('reports.tabview.rolesacces')} {...a11yProps(0)} />
                <Tab fullWidth={true} className={classes.titletab} label={translate('reports.tabview.auditusers')} {...a11yProps(1)} />
                <Tab fullWidth={true} className={classes.titletab} label={translate('reports.tabview.auditroles')} {...a11yProps(2)} />
                {/* <Tab fullWidth={true} className={classes.titletab} label={translate('reports.tabview.auditrolespages')} {...a11yProps(2)} /> */}
                <Tab fullWidth={true} className={classes.titletab} label={translate('reports.tabview.auditrolesusers')} {...a11yProps(3)} />
            </Tabs>
        </AppBar>
        <TabPanel value={value} index={0}>
            <List {...props}
                empty={false}
                exporter={exportExcelRolesPages}
                title={'Reportes'}
                bulkActionButtons={false}
                hasCreate={false}
                hasList={false}
                hasEdit={false}
                hasShow={false}
                sort={{ field: 'name', order: 'DESC' }}
                resource='rolesreport'
                basePath="/rolesreport">
                <Datagrid rowClick="expand" expand={<PagesShow />}>
                    <TextField source="name" label='Nombre' headerClassName={classes.tableHeader} />
                    <TextField source="description" label='Descripción' headerClassName={classes.tableHeader} />
                    <BooleanField source="enable" label='Estado' headerClassName={classes.tableHeader} sortable={false}/>
                </Datagrid>
            </List>
        </TabPanel>
        <TabPanel value={value} index={1}>
            <br/>
            <Alert severity="info"> <Typography>Filtro de fechas para búsqueda por Fecha de Creación y Modificación</Typography></Alert>
            <List {...props} filters={<PostFilterUsers/>}
                empty={false}
                title={'Reportes'}
                bulkActionButtons={false}
                exporter={false}
                hasCreate={false}
                hasList={false}
                hasEdit={false}
                hasShow={false}
                sort={{ field: 'created_date', order: 'DESC' }}
                resource='reportusers'
                basePath="/reportusers">
                <Datagrid >
                    <TextField source="identification" label='Identificación' headerClassName={classes.tableHeader} sortable={false} />
                    <TextField source="name" label='Nombre' headerClassName={classes.tableHeader} sortable={false}/>
                    <TextField source="lastname" label='Apellido' headerClassName={classes.tableHeader} sortable={false}/>
                    <TextFieldStatus source="revision" estate="Accion" label="Acción" headerClassName={classes.tableHeader} sortable={false}/>
                    <BooleanField source="enable" label='Estado' headerClassName={classes.tableHeader} sortable={false}/>
                    <TextField source="creationUser" label='Creado por' headerClassName={classes.tableHeader} sortable={false}/>
                    <DateField source="creationDate" label='Fecha creación' showTime={true} headerClassName={classes.tableHeader} sortBy="created_date"/>
                    <TextField source="updateUser" label='Modificado por' headerClassName={classes.tableHeader} sortable={false}/>
                    <DateField source="updateDate" label='Fecha modificación' showTime={true} headerClassName={classes.tableHeader} sortBy="last_modified_date"/>
                </Datagrid>
            </List>
        </TabPanel>
        <TabPanel value={value} index={2}>
            <br/>
            <Alert severity="info"> <Typography>Filtro de fechas para búsqueda por Fecha de Creación y Modificación</Typography></Alert>
            <List {...props} filters={<PostFilterRoles/>}
                empty={false}
                title={'Reportes'}
                bulkActionButtons={false}
                exporter={false}
                hasCreate={false}
                hasList={false}
                hasEdit={false}
                hasShow={false}
                sort={{ field: 'last_modified_date', order: 'DESC' }}
                resource='reportroles'
                basePath="/reportroles">
                <Datagrid optimized={true} size={'medium'}>
                    <TextField source="name" label='Rol' headerClassName={classes.tableHeader} sortable={false}/>
                    <TextField source="description" label='Descripción' headerClassName={classes.tableHeader} sortable={false}/>
                    <TextFieldStatus source="revision" estate="Acción" label="Acción" headerClassName={classes.tableHeader} sortable={false}/>
                    <BooleanField source="enable" label='Estado' headerClassName={classes.tableHeader} sortable={false}/>
                    <TextField source="creationUser" label='Creado por' headerClassName={classes.tableHeader} sortable={false}/>
                    <DateField source="creationDate" label='Fecha creación' showTime={true} headerClassName={classes.tableHeader} sortable={false}/>
                    <TextField source="updateUser" label='Modificado por' headerClassName={classes.tableHeader} sortable={false}/>
                    <DateField source="updateDate" label='Fecha modificación' showTime={true} headerClassName={classes.tableHeader} sortBy="last_modified_date"/>
                </Datagrid>
            </List>
        </TabPanel>
        <TabPanel value={value} index={3}>
            <br/>
            <Alert severity="info"> <Typography>Filtro de fechas para búsqueda por Fecha Creación</Typography></Alert>
            <List {...props} filters={<PostFilterUserRoles/>}
                title={'Reportes'}
                empty={false}
                bulkActionButtons={false}
                exporter={false}
                hasCreate={false}
                hasList={false}
                hasEdit={false}
                hasShow={false}
                sort={{ field: 'createdDate', order: 'DESC' }}
                resource='reportrolesusers'
                basePath="/reportrolesusers">
                <Datagrid optimized={true} size={'medium'}>
                    <TextField source="user" label='Usuario' headerClassName={classes.tableHeader} sortable={false}/>
                    <TextField source="role" label='Rol' headerClassName={classes.tableHeader} sortable={false}/>
                    <TextFieldStatus source="revision" estate="Accion" label="Acción" headerClassName={classes.tableHeader} sortable={false}/>
                    <TextField source="createdBy" label='Creado por' headerClassName={classes.tableHeader} sortable={false}/>
                    <DateField source="createdDate" label='Fecha' showTime={true} headerClassName={classes.tableHeader} sortBy="createdDate"/>
                    {/* <TextField source="lastModifiedBy" label='Modificado por' headerClassName={classes.tableHeader} sortable={false}/> */}
                    {/* <DateField source="lastModifiedDate" label='Fecha modificación' showTime={true} headerClassName={classes.tableHeader} sortable={false}/> */}
                </Datagrid>
            </List>
        </TabPanel>
    </div>;
};

export default ListReports;

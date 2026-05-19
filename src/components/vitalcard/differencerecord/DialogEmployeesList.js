import React, { useEffect, useState } from 'react';
import {
    Dialog, DialogActions, DialogContent, DialogTitle, FilledInput, FormControl, Grid, InputAdornment,
    TextField as TextFieldUi,
} from '@material-ui/core';

import {
    Datagrid,
    ListContextProvider,
    TextField,
    useTranslate,
    Pagination,
    Loading,
} from 'react-admin';
import CompareIcon from '@material-ui/icons/Compare';
import Button from '@material-ui/core/Button';
import DoneIcon from '@material-ui/icons/Done';
import { makeStyles } from '@material-ui/core/styles';

import { useDispatch, useSelector } from 'react-redux';
import keyBy from 'lodash/keyBy';
import IconCancel from '@material-ui/icons/Cancel';
import SearchIcon from '@material-ui/icons/Search';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import { VITAL_CARD_EMPLOYEES } from '../../../api-router/api-router';

import { setDataDateEmployes } from './DifferenceRecordSlice';

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
    loading: {
        height: '304px',
    },
    tableEmployees: {
    },
}));

const DialogEmployeesList = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const { disabled } = props;

    const [firstLoad, setFirstLoad] = useState(false);

    const [textoBusqueda, setTextoBusqueda] = useState('');

    const [perPage, setPerPage] = useState(5);

    const [dataEmployes, setDataEmployes] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState({});
    const [selectedEmployeesId, setSelectedEmployeesId] = useState([]);
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const [isLoading, setIsLoading] = useState(true);

    const [isEnabledSelectEmployee, setIsEnabledSelectEmployee] = useState(false);

    useEffect(() => {
        // if (!firstLoad) { cargarEmpleados(); }
        if (idEmpresa !== 0 && open) {
            cargarEmpleados();
        }
    }, [open, idEmpresa, page, perPage, textoBusqueda]);

    async function cargarEmpleados() {
        const filter = {};
        filter.empresa = idEmpresa;
        if (textoBusqueda !== '') {
            // eslint-disable-next-line no-restricted-globals
            const isNumber = !isNaN(textoBusqueda);
            if (isNumber) {
                filter.codigo = parseInt(textoBusqueda.toString(), 10);
            } else {
                filter.nombre = textoBusqueda;
            }
        }

        const filterString = JSON.stringify(filter);

        const params = new URLSearchParams({
            filter: filterString,
            page: textoBusqueda !== '' ? 0 : page,
            size: perPage,
        });

        setIsLoading(true);
        await fetch(`${VITAL_CARD_EMPLOYEES}?${params.toString()}`, {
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
                setDataEmployes(json.empleados);
            })
            .catch((err) => err)
            .finally(() => {
                setIsLoading(false);
            });
    }

    async function cargarTotal(size) {
        await fetch(`${VITAL_CARD_EMPLOYEES}?empresa=${idEmpresa}&filter=%7B%7D&page=0&size=${size}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                setTotal(json.empleados.length);
            })
            .catch((err) => err);
    }

    const empleadosDialog = (e) => {
        setOpen(true);
        // cargarTotal(100000);
    };

    const onToggleItemTable = (id, event) => {
        const isEmployeesSelected = selectedEmployeesId.findIndex((employee) => employee === id) !== -1;
        if (isEmployeesSelected) {
            const employee = selectedEmployeesId.filter((employee) => employee !== id);
            setSelectedEmployeesId(employee);
            setIsEnabledSelectEmployee(true);
        } else {
            setSelectedEmployeesId([id]);
            const index = dataEmployes.findIndex((employee) => employee.id === id);
            setSelectedEmployee(dataEmployes[index]);
            setIsEnabledSelectEmployee(false);
        }
    };

    const handleEmployeeClick = (event) => {
        dispatch(setDataDateEmployes(selectedEmployee));
        setDataEmployes([]);
        setOpen(false);
    };

    const handleCloseClick = (e) => {
        setOpen(false);
        e.stopPropagation();
    };

    return <>
        <Button
            size="large"
            variant="contained"
            color="primary"
            disabled={disabled}
            onClick={empleadosDialog}
            className={classes.margin}
            startIcon={<CompareIcon />}
        />
        <Dialog open={open} maxWidth="lg" fullWidth={true} >
            <DialogTitle>Empleados</DialogTitle>
            <DialogContent dividers>
                <OutlinedDiv label='Listado de empleados'>

                    <FormControl variant="filled" hiddenLabel>
                        <FilledInput
                            onChange={(event) => {
                                setTextoBusqueda(event.target.value);
                            }}
                            value={textoBusqueda}
                            id="reference-many-search"
                            endAdornment={
                                <InputAdornment position="end">
                                    <SearchIcon color="disabled" />
                                </InputAdornment>}
                            placeholder={translate('ra.action.search')}
                            margin="dense"
                        />
                    </FormControl>
                    <br/>

                    {isLoading ? <Loading className={classes.loading}/>
                        : <ListContextProvider className={classes.tableEmployees} value={{
                            data: keyBy(dataEmployes, 'id'),
                            ids: dataEmployes.map(({ id }) => id),
                            currentSort: { field: 'id', order: 'DESC' },
                            basePath: '/employees',
                            selectedIds: selectedEmployeesId,
                        }}>
                            <Datagrid hasBulkActions={true}
                                onToggleItem={onToggleItemTable} >
                                <TextField source="descripcion" />
                                <TextField source="id" />
                            </Datagrid>
                            <Pagination
                                page={page}
                                perPage={perPage}
                                setPage={setPage}
                                setPerPage={setPerPage}
                                total={total}
                            />
                        </ListContextProvider >}
                </OutlinedDiv>
            </DialogContent>
            <DialogActions>
                <Button
                    type="button"
                    color='primary'
                    variant="contained"
                    startIcon={<DoneIcon/>}
                    style={{ textTransform: 'none' }}
                    disabled={isEnabledSelectEmployee}
                    onClick={handleEmployeeClick}
                >Seleccionar</Button>
                <Button
                    label={translate('debitautomatic.ccdialog.cancel')}
                    style={{ textTransform: 'none' }}
                    onClick={handleCloseClick}
                    variant="contained"
                    startIcon={<IconCancel />}
                >
                    Salir
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogEmployeesList;

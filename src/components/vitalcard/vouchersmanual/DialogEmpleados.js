import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Datagrid,
    ListContextProvider,
    TextField,
    Pagination, useNotify,
} from 'react-admin';
import {
    Button, Dialog, DialogContent, DialogTitle, Grid, TextField as TextFieldUi, DialogActions,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';

import keyBy from 'lodash/keyBy';

import { number } from 'prop-types';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import { notifyLevel } from '../../../configuration/commons';
import { VITAL_CARD_PRC_INVDC_EMPLEADOS } from '../../../api-router/api-router';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: 10,
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
        width: '100%',
    },
    button: {
        marginTop: '20px',
    },
}));

const DialogEmpeados = ({
    openModal, closeModal, setObject, idEmpresa,
}) => {
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [nombre, setNombre] = useState('');
    const [codigo, setCodigo] = useState('');

    const [perPage, setPerPage] = useState(5);
    const user = JSON.parse(localStorage.getItem('user'));
    const [dataEmployes, setDataEmployes] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState({});
    const [selectedEmployeesId, setSelectedEmployeesId] = useState([]);

    const [isEnabledSelectEmployee, setIsEnabledSelectEmployee] = useState(true);
    const notify = useNotify();

    useEffect(() => {
        cargarEmpleados();
        setSelectedEmployee({});
        setSelectedEmployeesId([]);
        setIsEnabledSelectEmployee(true);
    }, [page, perPage, nombre, codigo]);

    useEffect(() => {
        cargarEmpleados();
        setNombre('');
        setCodigo('');
    }, [openModal]);

    async function cargarEmpleados() {
        const filter = {};
        if (nombre !== '') { filter.nombre = nombre; }
        if (codigo !== '') { filter.codigo = parseInt(codigo.toString(), 10); }
        const filterString = JSON.stringify(filter);

        const params = new URLSearchParams({
            empresa: idEmpresa,
            filter: filterString,
            page: codigo !== '' || nombre !== '' ? 0 : page - 1,
            size: perPage,
        });

        fetch(`${VITAL_CARD_PRC_INVDC_EMPLEADOS}?${params.toString()}`, {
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
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    }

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
        setObject(selectedEmployee);
        closeModal();
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'lg'} onClose={closeModal}>
            <DialogTitle>Empleados</DialogTitle>
            <DialogContent dividers>
                <OutlinedDiv label='Listado de empleados'>
                    <div>
                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <TextFieldUi id="b" label="Código" type={'number'} fullWidth={true} size="small"
                                    value ={codigo} onChange={(e) => {
                                        if (e.target.value.length <= 13) {
                                            setCodigo(e.target.value);
                                        }
                                    }
                                    }
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextFieldUi id="a" label="Nombre empleado" fullWidth={true} size="small"
                                    value ={nombre} onChange={(e) => {
                                        if (e.target.value.length <= 400) {
                                            setNombre(e.target.value);
                                        }
                                    }
                                    }
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                        </Grid>
                    </div>
                    <br/>
                    <ListContextProvider value={{
                        data: keyBy(dataEmployes, 'id'),
                        ids: dataEmployes.map(({ id }) => id),
                        currentSort: { field: 'id', order: 'DESC' },
                        basePath: '/employees',
                        selectedIds: selectedEmployeesId,
                    }}>
                        <Datagrid hasBulkActions={true}
                            onToggleItem={onToggleItemTable} >
                            <TextField source="id" label={'Código'} />
                            <TextField source="descripcion" label={'Nombre empleado'}/>
                        </Datagrid>
                        <Pagination
                            page={page}
                            perPage={perPage}
                            setPage={setPage}
                            setPerPage={setPerPage}
                            total={total}
                        />
                    </ListContextProvider >

                </OutlinedDiv>
            </DialogContent>
            <DialogActions>
                <Button
                    type="button"
                    color='primary'
                    variant="contained"
                    disabled={isEnabledSelectEmployee}
                    onClick={handleEmployeeClick}
                    style={{ width: 'auto' }}
                >Seleccionar</Button>
                <Button
                    onClick={closeModal}
                    variant="contained"
                >
                    Salir
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogEmpeados;

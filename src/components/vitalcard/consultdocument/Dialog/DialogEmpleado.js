import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Datagrid,
    ListContextProvider,
    TextField,
    Pagination, useTranslate, useNotify,
} from 'react-admin';
import {
    Button, Dialog, DialogContent, DialogTitle, Grid, TextField as TextFieldUi, DialogActions,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';

import keyBy from 'lodash/keyBy';
import OutlinedDiv from '../../../commons/outlinediv/OutlinedDiv';
import {
    VITAL_CARD_PRC_IN_DC1_CLAS_MOVIMIENTO, VITAL_CARD_PRC_IN_DC1_EMPLEADOS,
    VITAL_CARD_PRC_IN_DC1_FARMACIAS,
    VITAL_CARD_PRC_IN_DC1_TIPO_MOVIMIENTO,
} from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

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

const DialogEmpleado = ({
    openModal, closeModal, setObject,
}) => {
    const classes = useStyles();
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));

    // Datos para paginar
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [total, setTotal] = useState(0);

    const [dataList, setDataList] = useState([]);
    const [selectedId, setSelectedId] = useState([]);
    const [selected, setSelected] = useState({});

    // Datos para buscar
    const [id, setId] = useState(null);
    const [primerApellido, setPrimerApellido] = useState(null);
    const [segundoApellido, setSegundoApellido] = useState(null);
    const [primerNombre, setPrimerNombre] = useState(null);
    const [segundoNombre, setSegundoNombre] = useState(null);

    const [isEnabledSelect, setIsEnabledSelect] = useState(true);

    useEffect(() => {
        getList();
        console.log('Entra a buscar');
    }, [page, perPage, primerApellido, segundoApellido, primerNombre, segundoNombre, id]);

    const getList = () => {
        const request = {};

        if (id) {
            request.codigo = id;
        }
        if (primerApellido) {
            request.primerApellido = primerApellido;
        }
        if (segundoApellido) {
            request.segundoApellido = segundoApellido;
        }
        if (primerNombre) {
            request.primerNombre = primerNombre;
        }
        if (segundoNombre) {
            request.segundoNombre = segundoNombre;
        }

        const filterString = JSON.stringify(request);
        const params = new URLSearchParams(
            {
                filter: filterString,
                page: page - 1,
                size: perPage,
            },
        );

        fetch(`${VITAL_CARD_PRC_IN_DC1_EMPLEADOS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                setTotal(response.headers.get('size'));
                console.log(response.headers.get('size'));
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setDataList(json.empleados);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const handleEmployeeClick = (event) => {
        setObject(selected);
        closeModal();
    };

    const onToggleItemTable = (id, event) => {
        const isSelected = selectedId.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const record = selectedId.filter((data) => data !== id);
            setSelectedId(record);
            setIsEnabledSelect(true);
        } else {
            setSelectedId([id]);
            const index = dataList.findIndex((data) => data.id === id);
            setSelected(dataList[index]);
            setIsEnabledSelect(false);
        }
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'xl'} onClose={closeModal}>
            <DialogTitle>Empleados</DialogTitle>
            <DialogContent >
                <OutlinedDiv label='Empleados'>

                    <Grid container spacing={2}>
                        <Grid item md={3}>
                            <TextFieldUi id="a" label={translate('incd1.fields.codigo')} size="small"
                                value ={id} onChange={(e) => setId(e.target.value)}/>
                        </Grid>
                        <Grid item md={3}>
                            <TextFieldUi id="a" label={translate('incd1.fields.primerApellido')} size="small"
                                value ={primerApellido} onChange={(e) => setPrimerApellido(e.target.value)}/>
                        </Grid>
                        <Grid item md={3}>
                            <TextFieldUi id="a" label={translate('incd1.fields.segundoApellido')} size="small"
                                value ={segundoApellido} onChange={(e) => setSegundoApellido(e.target.value)}/>
                        </Grid>
                        <Grid item md={3}>
                            <TextFieldUi id="a" label={translate('incd1.fields.primerNombre')} size="small"
                                value ={primerNombre} onChange={(e) => setPrimerNombre(e.target.value)}/>
                        </Grid>
                        <Grid item md={3}>
                            <TextFieldUi id="a" label={translate('incd1.fields.segundoNombre')} size="small"
                                value ={segundoNombre} onChange={(e) => setSegundoNombre(e.target.value)}/>
                        </Grid>

                    </Grid>

                    <ListContextProvider value={{
                        data: keyBy(dataList, 'id'),
                        ids: dataList.map(({ id }) => id),
                        currentSort: { field: 'id', order: 'DESC' },
                        basePath: '/employees',
                        selectedIds: selectedId,
                    }}>
                        <Datagrid hasBulkActions={true}
                            onToggleItem={onToggleItemTable} >
                            <TextField source="id" />
                            <TextField source="esEmpleado" />
                            <TextField source="primerApellido" />
                            <TextField source="segundoApellido" />
                            <TextField source="primerNombre" />
                            <TextField source="segundoNombre" />
                        </Datagrid>
                        <Pagination
                            page={page}
                            perPage={perPage}
                            setPage={setPage}
                            total={total}
                            setPerPage={setPerPage}
                        />
                    </ListContextProvider >

                </OutlinedDiv>
            </DialogContent>
            <DialogActions>
                <Button
                    type="button"
                    color='primary'
                    variant="contained"
                    disabled={isEnabledSelect}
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

export default DialogEmpleado;

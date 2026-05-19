import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Datagrid, ListContextProvider, Loading, Pagination, TextField, useNotify, useTranslate,
} from 'react-admin';
import {
    Button, ButtonGroup,
    Card,
    CardContent, Checkbox, CircularProgress,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    TextField as TextFieldUi, Tooltip,
} from '@material-ui/core';

import { useDispatch } from 'react-redux';
import { makeStyles } from '@material-ui/styles';
import keyBy from 'lodash/keyBy';
import moment from 'moment';
import DeleteIcon from '@material-ui/icons/Delete';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import {
    VITAL_CARD_PARAMETRIZACION_PROVEEDORES,
    VITAL_CARD_PARAMETRIZACION_SERV_TLF,
    VITAL_CARD_PARAMETRIZACION_TIPO_PROD,
    VITAL_CARD_PARAMETRIZACION_UPDATE,
} from '../../../api-router/api-router';
import ModalItemList from './dialog/ItemListModal';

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
}));

const MainParamServTlf = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const db = localStorage.getItem('database');
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();

    // Custom Styles
    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };
    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '480px',
    };

    const [tipo, setTipo] = useState(-1);
    const [tipoList, setTipoList] = useState([]);

    const [proveedor, setProveedor] = useState(-1);
    const [proveedorList, setProveedorList] = useState([]);

    const [empresa, setEmpresa] = useState(11);

    // Bloque de resultados
    const [itemsParamList, setItemsParamList] = useState([]);

    // Controles para loading
    const [loadingList, setLoadingList] = useState(false);

    // Botones modales
    const [modalItemList, setModalItemList] = useState(false);

    // Paginador
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [total, setTotal] = useState(0);

    const onItems = () => {
        if (proveedor === -1) {
            notify('!! Error !! Se debe escoger un valor para la proveedor.', notifyLevel.INFO);
            return;
        }

        if (tipo === -1) {
            notify('!! Error !! Se debe escoger un valor para la tipo de servicio.', notifyLevel.INFO);
            return;
        }
        setModalItemList(true);
    };

    const onLoadData = () => {
        setItemsParamList([]);
        const filter = {};
        filter.proveedor = proveedor.id;
        filter.tipoServicio = tipo.id;
        filter.empresa = empresa;

        const filterString = JSON.stringify(filter);
        const params = new URLSearchParams({
            filter: filterString,
            page: page - 1,
            size: perPage,
        });

        fetch(`${VITAL_CARD_PARAMETRIZACION_SERV_TLF}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                if (json.items && json.items.length > 0) {
                    setItemsParamList(json.items);
                } else {
                    notify('No se encontraron resultados', notifyLevel.INFO);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const onLoadTipoServicios = () => {
        fetch(`${VITAL_CARD_PARAMETRIZACION_TIPO_PROD}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.items && json.items.length > 0) {
                    setTipoList(json.items);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const onLoadProveedores = () => {
        fetch(`${VITAL_CARD_PARAMETRIZACION_PROVEEDORES}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.proveedores && json.proveedores.length > 0) {
                    setProveedorList(json.proveedores);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const [load, setLoad] = useState(false);

    const EditRecord = ({ record = {}, source }) => {
        const item = itemsParamList.find((x) => x.id === record.id);

        function changeEstado() {
            const requestBody = {};
            requestBody.valor = item;
            // eslint-disable-next-line no-restricted-globals
            if (confirm('¿Está seguro de quitar el registo? ') === true) {
                console.log('SI');
                console.log(requestBody);
                setLoad(true);
                fetch(`${VITAL_CARD_PARAMETRIZACION_UPDATE}`, {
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
                        setLoad(false);
                        onLoadData();
                    });
            } else {
                console.log('No');
            }
        }
        return load === true ? <CircularProgress className={classes.circularProgress} color="inherit" size={20}/>
            : <ButtonGroup variant="text" size="small" color="primary">
                <Tooltip title="Eliminar item">
                    <Button startIcon={<DeleteIcon/>} onClick={changeEstado}></Button>
                </Tooltip>
            </ButtonGroup>;
    };

    function renderTipoList() {
        return tipoList.map((dt, i) => (
            <MenuItem
                label={translate('paramservtlf.fields.grupos')}
                value={dt}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    function renderProveedorList() {
        return proveedorList.map((dt, i) => (
            <MenuItem
                label={translate('paramservtlf.fields.grupos')}
                value={dt}
                key={i}
                name={dt.proveedor}
            >
                {dt.proveedor}
            </MenuItem>
        ));
    }

    const sanaDB = ['SANA', 'SANAUAT', 'SANADEV'];
    const fybDB = ['PROD', 'PRODUAT', 'PRODDEV'];
    const okiDB = ['OKIMASTER', 'OKIUAT', 'OKIDEV'];

    useEffect(() => {
        onLoadTipoServicios();
        onLoadProveedores();
        if (fybDB.find((e) => e === db)) {
            setEmpresa(1);
        }
        if (sanaDB.find((e) => e === db)) {
            setEmpresa(8);
        }
        if (okiDB.find((e) => e === db)) {
            setEmpresa(11);
        }
    }, []);

    useEffect(() => {
        if (fybDB.find((e) => e === db)) {
            setEmpresa(1);
        }
        if (sanaDB.find((e) => e === db)) {
            setEmpresa(8);
        }
        if (okiDB.find((e) => e === db)) {
            setEmpresa(11);
        }
        onLoadData();
    }, [page, perPage]);

    return <>

        <Grid container spacing={2}>

            <Grid item md={12} xs={12}>
                <Card className={classes.root}>
                    <CardContent>
                        <Grid container spacing={2}>

                            <Grid item md={4}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel htmlFor="sc">{translate('paramservtlf.fields.proveedor')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        id="sc"
                                        onChange={(e) => setProveedor(e.target.value)}
                                        value={proveedor}>
                                        <MenuItem value={-1}>
                                            <em>Todos</em>
                                        </MenuItem>
                                        {renderProveedorList()}
                                    </Select>
                                </FormControl>

                            </Grid>
                            <Grid item md={4}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel htmlFor="sc">{translate('paramservtlf.fields.tipo')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        id="sc"
                                        onChange={(e) => setTipo(e.target.value)}
                                        value={tipo}>
                                        <MenuItem value={-1}>
                                            <em>Todos</em>
                                        </MenuItem>
                                        {renderTipoList()}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={4}>
                                <Button
                                    variant="contained"
                                    color="secondary"
                                    size={'small'}
                                    fullWidth
                                    onClick={() => onLoadData()}
                                    style={{ fontSize: '11px' }}>
                                    {translate('paramservtlf.actions.buscar')}
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>

            <Grid item md={12} xs={12}>
                <Card className={classes.root}>
                    <CardContent>
                        <Grid container spacing={2}>
                            <Grid item md={2}>
                                <Button
                                    variant="contained"
                                    color="secondary"
                                    size={'small'}
                                    fullWidth
                                    onClick={() => onItems()}
                                    style={{ fontSize: '11px' }}>
                                    {translate('faparamfyb.actions.cargarItem')}
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>

            <Grid item md={12} xs={12}>
                <Card className={classes.root}>
                    <CardContent>
                        <Grid container spacing={2}>
                            <Grid item md={12}>
                                {loadingList ? <Loading/> : <div>
                                    <ListContextProvider value={{
                                        data: keyBy(itemsParamList, 'id'),
                                        ids: itemsParamList.map(({ id }) => id),
                                        currentSort: { field: 'id', order: 'DESC' },
                                        basePath: '/',
                                        selectedIds: [],
                                    }}>
                                        <Datagrid>
                                            <TextField source="codigo" label={translate('paramservtlf.fields.codigo')}/>
                                            <TextField source="descProd" label={translate('paramservtlf.fields.descProd')}/>
                                            <TextField source="descTipo" label={translate('paramservtlf.fields.descTipo')}/>
                                            <TextField source="fechaRegistro" label={translate('paramservtlf.fields.fechaRegistro')}/>
                                            <EditRecord source="codigo" label={translate('paramservtlf.fields.acciones')}/>
                                        </Datagrid>
                                        <Pagination
                                            page={page}
                                            perPage={perPage}
                                            setPage={setPage}
                                            setPerPage={setPerPage}
                                            total={total}
                                        />
                                    </ListContextProvider>
                                </div>}

                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>

        <ModalItemList
            openModal={modalItemList}
            closeModal={() => setModalItemList((false))}
            proveedor={proveedor.id}
            tipoProducto={tipo.id}
            empresa={empresa}
            onRefresh={() => onLoadData()}
        />

    </>;
};
export default MainParamServTlf;

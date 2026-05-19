import * as React from 'react';
import {
    Datagrid, ListContextProvider, Loading, TextField, useNotify, useTranslate,
} from 'react-admin';
import { useDispatch, useSelector } from 'react-redux';
import { makeStyles } from '@material-ui/styles';
import {
    Button, ButtonGroup,
    Card,
    CardContent,
    Checkbox,
    CircularProgress,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    TextField as TextFieldUi, Tooltip,
    Typography,
} from '@material-ui/core';
import { useState } from 'react';
import moment from 'moment';
import keyBy from 'lodash/keyBy';
import DeleteIcon from '@material-ui/icons/Delete';
import EditIcon from '@material-ui/icons/Edit';
import ModalProductos from './dialog/ProductoModal';
import ModalCasas from './dialog/CasasModal';
import ModalSecciones from './dialog/SeccionModal';
import ModalItemList from './dialog/ItemListModal';
import ModalCargarArchivo from './dialog/CargarArchivoModal';
import ModalEditarItems from './dialog/EditItemsModal';

import {
    VITAL_CARD_FA_PARAMETRIZACION_CAPAS,
    VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CATEGORIA,
    VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CATEGORIA_UPDATE_ESTADO, VITAL_CARD_FA_PARAMETRIZACION_ITEMS_DELETE_ITEMS,
} from '../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../configuration/commons';

import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import ModalParametrizacionList from './dialog/ParametrizacionListModal';
import ModalEliminarItems from './dialog/EliminarItemsModal';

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

const ParamFybMain = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();
    const empresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const sucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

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

    // Bloque de parametros
    const [capa, setCapa] = useState(-1);
    const [capaList, setCapaList] = useState([]);
    const [desde, setDesde] = useState(moment().format('YYYY-MM-DD'));
    const [hasta, setHasta] = useState(moment().format('YYYY-MM-DD'));
    const [categoria, setCategoria] = useState(null);
    const [objParametrizacion, setObjParametrizacion] = useState({});

    // Bloque de resultados
    const [faItemsCategoriaList, setFaItemsCategoriaList] = useState([]);

    // Botones modales
    const [modalProductos, setModalProductos] = useState(false);
    const [modalCasa, setModalCasa] = useState(false);
    const [modalSeccion, setModalSeccion] = useState(false);
    const [modalItemList, setModalItemList] = useState(false);
    const [modalCargarArchivo, setModalCargarArchivo] = useState(false);
    const [modalParametrizacion, setModalParametrizacion] = useState(false);
    const [modalEliminarItems, setModalEliminarItems] = useState(false);
    const [modalEditarItems, setModalEditaItems] = useState(false);
    // Controles para loading
    const [loadingList, setLoadingList] = useState(false);
    const [objectList, setObjectList] = useState({});

    const empresaSANAOKI = '8,11';
    // Funciones para combobox
    function renderCapaList() {
        return capaList.map((dt, i) => (
            <MenuItem
                label={translate('faparamfyb.fields.capa')}
                value={dt.id}
                key={i}
                name={dt.capa}
            >
                {dt.capa}
            </MenuItem>
        ));
    }

    // Funciones generales
    function onClean() {
        setCapa(-1);
        setDesde(moment().format('YYYY-MM-DD'));
        setHasta(moment().format('YYYY-MM-DD'));
        setFaItemsCategoriaList([]);
    }

    function onCompleteField(obj) {
        setObjParametrizacion(obj);
        setCapa(capaList.find((x) => x.capa === obj.capa)?.id);
        setDesde(obj.fechaInicio);
        setHasta(obj.fechaFin);
        setCategoria(obj.categoria);
    }

    const [load, setLoad] = useState(0);
    // Custom componentes lists
    const BooleanCheck = ({ record = {}, source }) => {
        const obj = faItemsCategoriaList.find((x) => x.id === record.id);
        function changeEstado() {
            const requestBody = {};
            requestBody.empresa = sucursal;
            requestBody.categoria = capa;
            requestBody.fechaInicio = obj.fechaInicio;
            requestBody.fechaFin = obj.fechaFin;
            requestBody.item = obj.codigo;
            if (obj.estado === 'A') {
                requestBody.estado = 'I';
            } else {
                requestBody.estado = 'A';
            }
            setLoad(true);
            fetch(`${VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CATEGORIA_UPDATE_ESTADO}`, {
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
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                    refreshItemCategoriaList();
                    setLoad(false);
                });
        }

        return load === true ? <CircularProgress className={classes.circularProgress} color="inherit" size={20} /> : <Checkbox checked={record.estado === 'A'} onClick={() => changeEstado()} color="primary"/>;
    };

    const ButtonAcciones = ({ record = {}, source }) => {
        function onEdit() {
            const obj = faItemsCategoriaList.find((x) => x.id === record.id);
            const requestBody = {};
            requestBody.empresa = sucursal;
            requestBody.categoria = capa;
            requestBody.fechaInicio = obj.fechaInicio;
            requestBody.fechaFin = obj.fechaFin;
            requestBody.item = obj.codigo;
            fetch(`${VITAL_CARD_FA_PARAMETRIZACION_ITEMS_DELETE_ITEMS}`, {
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
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                    refreshItemCategoriaList();
                });
        }
        function onEditRow() {
            setModalEditaItems(true);
            const obj = faItemsCategoriaList.find((x) => x.id === record.id);
            setObjectList(faItemsCategoriaList.find((x) => x.id === record.id));
        }

        return <>
            <Grid container spacing={2}>
                <Grid item xs={6}>
                    <ButtonGroup variant="text" size="small" color="primary">
                        <Tooltip title="Eliminar item">
                            <Button startIcon={<DeleteIcon/>} onClick={onEdit}></Button>
                        </Tooltip>
                    </ButtonGroup>
                </Grid>
                <Grid item xs={6}>
                    <ButtonGroup variant="text" size="small" color="primary">
                        <Tooltip title="Editar item">
                            <Button startIcon={<EditIcon/>} onClick={ onEditRow }></Button>
                        </Tooltip>
                    </ButtonGroup>
                </Grid>
            </Grid>
        </>;
    };

    const ButtonDrop = ({ record = {}, source }) => <>
        <Grid container spacing={2}>
            <Grid item xs={12}>
                <ButtonGroup variant="text" size="small" color="primary">
                    <Tooltip title="Eliminar item">
                        <Button startIcon={<DeleteIcon/>} onClick={onEdit}></Button>
                    </Tooltip>
                </ButtonGroup>
            </Grid>
        </Grid>
    </>;

    // Llamados al API
    const getCapaList = () => {
        // eslint-disable-next-line no-shadow
        const param = { empresa: empresa === 1 ? empresa.toString().concat(',', empresaSANAOKI) : empresa, sucursal };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_CAPAS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setCapaList(json.capas);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                dispatch(setShowModalEmpreSucur(false));
            });
    };

    const getItemCategoriaList = () => {
        if (capa === -1 || capa === null || capa === '' || capa === undefined) {
            notify('!! Error !! Ingrese la Capa/Categoria.', notifyLevel.INFO);
            return;
        }

        const filter = {};
        filter.empresa = empresa === 1 ? empresa.toString().concat(',', empresaSANAOKI) : empresa;
        if (categoria) {
            filter.categoria = objParametrizacion.categoria;
        } else {
            filter.categoria = capa;
        }
        filter.sucursal = sucursal;
        filter.fechaInicio = desde;
        filter.fechaFin = hasta;
        const params = new URLSearchParams(filter);
        setLoadingList(true);
        setFaItemsCategoriaList([]);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CATEGORIA}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.itemsCategoria && json.itemsCategoria.length > 0) {
                    setFaItemsCategoriaList(json.itemsCategoria);
                } else {
                    notify('No se encontraron resultados', notifyLevel.INFO);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingList(false);
            });
    };

    const refreshItemCategoriaList = () => {
        const filter = {};
        filter.empresa = empresa === 1 ? empresa.toString().concat(',', empresaSANAOKI) : empresa;
        if (categoria) {
            filter.categoria = objParametrizacion.categoria;
        } else {
            filter.categoria = capa;
        }
        filter.sucursal = sucursal;
        filter.fechaInicio = desde;
        filter.fechaFin = hasta;
        const params = new URLSearchParams(filter);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CATEGORIA}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.itemsCategoria && json.itemsCategoria.length > 0) {
                    setFaItemsCategoriaList(json.itemsCategoria);
                } else {
                    notify('No se encontraron resultados', notifyLevel.INFO);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const onProductos = () => {
        if (!empresa) {
            notify('!! Error !! Se debe escoger un valor para la Empresa.', notifyLevel.INFO);
            return;
        }
        if (capa === -1 || capa === null || capa === '' || capa === undefined) {
            notify('!! Error !! Se debe escoger un valor para la Capa/Categoria.', notifyLevel.INFO);
            return;
        }
        if (desde === null || desde === '' || desde === undefined) {
            notify('!! Error !! Se debe escoger Fecha Desde donde parametrizar.', notifyLevel.INFO);
            return;
        }
        if (hasta === null || hasta === '' || hasta === undefined) {
            notify('!! Error !! Se debe escoger Fecha Hasta donde parametrizar.', notifyLevel.INFO);
            return;
        }
        setModalProductos(true);
    };

    const onItems = () => {
        if (!empresa) {
            notify('!! Error !! Se debe escoger un valor para la Empresa.', notifyLevel.INFO);
            return;
        }
        if (capa === -1 || capa === null || capa === '' || capa === undefined) {
            notify('!! Error !! Se debe escoger un valor para la Capa/Categoria.', notifyLevel.INFO);
            return;
        }
        if (desde === null || desde === '' || desde === undefined) {
            notify('!! Error !! Se debe escoger Fecha Desde donde parametrizar.', notifyLevel.INFO);
            return;
        }
        if (hasta === null || hasta === '' || hasta === undefined) {
            notify('!! Error !! Se debe escoger Fecha Hasta donde parametrizar.', notifyLevel.INFO);
            return;
        }
        setModalItemList(true);
    };

    const onCasa = () => {
        if (!empresa) {
            notify('!! Error !! Se debe escoger un valor para la Empresa.', notifyLevel.INFO);
            return;
        }
        if (capa === -1 || capa === null || capa === '' || capa === undefined) {
            notify('!! Error !! Se debe escoger un valor para la Capa/Categoria.', notifyLevel.INFO);
            return;
        }
        if (desde === null || desde === '' || desde === undefined) {
            notify('!! Error !! Se debe escoger Fecha Desde donde parametrizar.', notifyLevel.INFO);
            return;
        }
        if (hasta === null || hasta === '' || hasta === undefined) {
            notify('!! Error !! Se debe escoger Fecha Hasta donde parametrizar.', notifyLevel.INFO);
            return;
        }
        setModalCasa(true);
    };

    const onSeccion = () => {
        if (!empresa) {
            notify('!! Error !! Se debe escoger un valor para la Empresa.', notifyLevel.INFO);
            return;
        }
        if (capa === -1 || capa === null || capa === '' || capa === undefined) {
            notify('!! Error !! Se debe escoger un valor para la Capa/Categoria.', notifyLevel.INFO);
            return;
        }
        if (desde === null || desde === '' || desde === undefined) {
            notify('!! Error !! Se debe escoger Fecha Desde donde parametrizar.', notifyLevel.INFO);
            return;
        }
        if (hasta === null || hasta === '' || hasta === undefined) {
            notify('!! Error !! Se debe escoger Fecha Hasta donde parametrizar.', notifyLevel.INFO);
            return;
        }
        setModalSeccion(true);
    };

    const onLoadFile = () => {
        if (!empresa) {
            notify('!! Error !! Se debe escoger un valor para la Empresa.', notifyLevel.INFO);
            return;
        }
        if (capa === -1 || capa === null || capa === '' || capa === undefined) {
            notify('!! Error !! Se debe escoger un valor para la Capa/Categoria.', notifyLevel.INFO);
            return;
        }
        if (desde === null || desde === '' || desde === undefined) {
            notify('!! Error !! Se debe escoger Fecha Desde donde parametrizar.', notifyLevel.INFO);
            return;
        }
        if (hasta === null || hasta === '' || hasta === undefined) {
            notify('!! Error !! Se debe escoger Fecha Hasta donde parametrizar.', notifyLevel.INFO);
            return;
        }
        setModalCargarArchivo(true);
    };

    return <>
        <DialogBranchCompany onLoadFarmacys={() => {
            getCapaList();
        }} />

        <Grid container spacing={2}>
            <Grid item md={12} xs={12}>
                <Card className={classes.root}>
                    <CardContent>
                        <Typography className={classes.title} gutterBottom>{translate('faparamfyb.fields.parametros')}</Typography>
                        <Grid container spacing={2}>
                            <Grid item md={6}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel htmlFor="sc">{translate('faparamfyb.fields.capa')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        value={capa}
                                        onChange={(e) => setCapa(e.target.value)}
                                        id="sc">
                                        <MenuItem value={-1}>
                                            <em>Seleccione</em>
                                        </MenuItem>
                                        { renderCapaList()}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={6}>
                                <Button
                                    variant="contained"
                                    color="default"
                                    size={'small'}
                                    onClick={() => onClean()}
                                    style={{ fontSize: '11px' }}
                                    fullWidth>
                                    { translate('faparamfyb.actions.limpiarBloques')}
                                </Button>
                            </Grid>
                            <Grid item md={5}>
                                <TextFieldUi
                                    label={translate('faparamfyb.fields.desde')}
                                    type={'date'}
                                    size={'small'}
                                    value={desde}
                                    onChange={(e) => setDesde(e.target.value)}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}/>
                            </Grid>
                            <Grid item md={1}>
                                <Button
                                    variant="contained"
                                    color="default"
                                    onClick={() => setModalParametrizacion(true)}
                                    fullWidth>
                                    {translate('+')}
                                </Button>
                            </Grid>
                            <Grid item md={1}>
                                <Button
                                    variant="contained"
                                    color="default"
                                    onClick={() => setModalEliminarItems(true)}
                                    fullWidth>
                                    {translate('-')}
                                </Button>
                            </Grid>
                            <Grid item md={5}>
                                <TextFieldUi
                                    label={translate('faparamfyb.fields.hasta')}
                                    type={'date'}
                                    size={'small'}
                                    value={hasta}
                                    onChange={(e) => setHasta(e.target.value)}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}/>
                            </Grid>
                            <Grid item md={6}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size={'small'}
                                    onClick={() => getItemCategoriaList()}
                                    style={{ fontSize: '11px' }}
                                    fullWidth>
                                    { translate('faparamfyb.actions.consultar')}
                                </Button>
                            </Grid>
                            <Grid item md={6}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size={'small'}
                                    onClick={() => onLoadFile()}
                                    style={{ fontSize: '11px' }}
                                    fullWidth>
                                    { translate('faparamfyb.actions.cargarItem')}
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
                                    { translate('faparamfyb.actions.cargarItem')}
                                </Button>
                            </Grid>
                            <Grid item md={2}>
                                <Button
                                    variant="contained"
                                    color="secondary"
                                    size={'small'}
                                    fullWidth
                                    onClick={() => onProductos()}
                                    style={{ fontSize: '11px' }}>
                                    { translate('faparamfyb.actions.cargarPorducto')}
                                </Button>
                            </Grid>
                            <Grid item md={2}>
                                <Button
                                    variant="contained"
                                    color="secondary"
                                    size={'small'}
                                    fullWidth
                                    onClick={() => onCasa()}
                                    style={{ fontSize: '11px' }}>
                                    { translate('faparamfyb.actions.cargarCasa')}
                                </Button>
                            </Grid>
                            <Grid item md={2}>
                                <Button
                                    variant="contained"
                                    color="secondary"
                                    size={'small'}
                                    fullWidth
                                    onClick={() => onSeccion()}
                                    style={{ fontSize: '11px' }}>
                                    { translate('faparamfyb.actions.cargarSeccion')}
                                </Button>
                            </Grid>

                        </Grid>
                    </CardContent>
                </Card>
            </Grid>

            <Grid item md={12} xs={12}>
                <Card className={classes.root}>
                    <CardContent>
                        <Typography className={classes.title} gutterBottom>{translate('faparamfyb.fields.itemsPorCategoria')}</Typography>
                        <Grid container spacing={2}>
                            <Grid item md={12}>
                                <div style={divListStyles}>
                                    {loadingList ? <Loading/> : <div>
                                        <div style={ faItemsCategoriaList.length > 0
                                            ? {
                                                flex: '1 1 auto',
                                                overflowX: 'hidden',
                                                height: '475px',
                                            } : null}>
                                            <ListContextProvider value={{
                                                data: keyBy(faItemsCategoriaList, 'id'),
                                                ids: faItemsCategoriaList.map(({ id }) => id),
                                                currentSort: { field: 'id', order: 'DESC' },
                                                basePath: '/',
                                                selectedIds: [],
                                            }}>
                                                <Datagrid>
                                                    <TextField source="item" label={translate('faparamfyb.fields.item')} sx={{ wordBreak: 'break-word', flex: 0.5 }} />
                                                    <TextField source="desProducto" label={translate('faparamfyb.fields.producto')} sx={{ wordBreak: 'break-word', flex: 1 }} />
                                                    <TextField source="presentacion" label={translate('faparamfyb.fields.presentacion')} sx={{ wordBreak: 'break-word', flex: 1 }} />
                                                    {/* <TextField source="casa" label={translate('faparamfyb.fields.casa')}/>
                                                    <TextField source="seccion" label={translate('faparamfyb.fields.categoria')}/> */}
                                                    <TextField source="desCategoria" label={translate('faparamfyb.fields.capa')} sx={{ wordBreak: 'break-word', flex: 1 }} />
                                                    <TextField source="fechaInicio" label={translate('faparamfyb.fields.desde')} sx={{ wordBreak: 'break-word', flex: 0.7 }} />
                                                    <TextField source="fechaFin" label={translate('faparamfyb.fields.hasta')} sx={{ wordBreak: 'break-word', flex: 0.7 }} />
                                                    <BooleanCheck source="estado" label={translate('faparamfyb.fields.estado')} sx={{ flex: 0.5 }} />
                                                    <TextField source="seccContab" label={translate('faparamfyb.fields.seccion')} sx={{ wordBreak: 'break-word', flex: 1 }} />
                                                    <ButtonAcciones label={translate('faparamfyb.fields.acciones')} sx={{ flex: 0.5 }}/>
                                                </Datagrid>
                                            </ListContextProvider >
                                        </div>
                                    </div>}
                                </div>
                            </Grid>
                            <Grid item md={12}>
                                {faItemsCategoriaList.length > 0 ? `${faItemsCategoriaList.length} registros` : 'No existen resultados'}
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>

        <ModalParametrizacionList
            openModal={modalParametrizacion}
            closeModal={() => setModalParametrizacion((false))}
            empresa={empresa}
            onSelect={(obj) => onCompleteField(obj)}
        />
        <ModalProductos
            openModal={modalProductos}
            closeModal={() => setModalProductos(false)}
            empresa={empresa}
            capa={capa}
            desde={desde}
            hasta={hasta}
            onRefresh={() => refreshItemCategoriaList()}
        />
        <ModalCasas
            openModal={modalCasa}
            closeModal={() => setModalCasa(false)}
            empresa={empresa}
            capa={capa}
            desde={desde}
            hasta={hasta}
            onRefresh={() => refreshItemCategoriaList()}
        />
        <ModalSecciones
            openModal={modalSeccion}
            closeModal={() => setModalSeccion(false)}
            empresa={empresa}
            capa={capa}
            desde={desde}
            hasta={hasta}
            onRefresh={() => refreshItemCategoriaList()}
        />

        <ModalItemList
            openModal={modalItemList}
            closeModal={() => setModalItemList((false))}
            empresa={empresa}
            sucursal={sucursal}
            capa={capa}
            desde={desde}
            hasta={hasta}
            onRefresh={() => refreshItemCategoriaList()}
        />

        <ModalCargarArchivo
            openModal={modalCargarArchivo}
            closeModal={() => setModalCargarArchivo((false))}
            empresa={sucursal}
            capa={capa}
            desde={desde}
            hasta={hasta}
            onRefresh={() => refreshItemCategoriaList()}
        />

        <ModalEliminarItems
            openModal={modalEliminarItems}
            closeModal={() => setModalEliminarItems((false))}
            capaList={capaList}
            empresaInit={empresa}
            onRefresh={() => refreshItemCategoriaList()}
        />
        <ModalEditarItems
            openModal={modalEditarItems}
            closeModal={() => setModalEditaItems((false))}
            itemList={objectList}
            empresaInit={sucursal}
            onRefresh={() => refreshItemCategoriaList()}
        />

    </>;
};
export default ParamFybMain;

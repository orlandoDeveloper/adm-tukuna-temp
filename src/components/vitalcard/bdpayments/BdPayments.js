import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Card,
    CardContent,
    Grid,
    TextField as TextFieldUi,
} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import { useDispatch, useSelector } from 'react-redux';
import { makeStyles } from '@material-ui/core/styles';
import {
    Datagrid, ListContextProvider, Pagination, useTranslate, TextField, useNotify, Loading,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import {
    VITAL_CARD_PRC_INCXCP_TIPO_FACTURA,
    VITAL_CARD_PRC_INCXCP_GRUPO_CLIENTES,
    VITAL_CARD_GET_PAGOS_DIGITALES,
} from '../../../api-router/api-router';
import OutlinedDiv from '../../shared/outines/OutlinedDiv';
import simpleGet from '../../../services/simpleGet';
import paramsExtension from '../../../tools/paramsExtension';
import { notifyLevel } from '../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: 10,
        backgroundColor: theme.palette.background.paper,
    },
}));

const BdPayments = () => {
    const classes = useStyles();
    const translate = useTranslate();
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const dispatch = useDispatch();

    // Datos para paginar y buscar clientes
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(5);
    const [total, setTotal] = useState(0);
    const [nombre, setNombre] = useState('');

    // Listas de datos para consultas
    const [tipoFacturaList, setTipoFacturaList] = useState([]);
    const [grupoClienteList, setGrupoClienteList] = useState([]);
    // En este componente, la lista de clientes se usa para mostrar las billeteras digitales
    const [clienteList, setClienteList] = useState([]);

    // Variables
    const [tipoFactura, setTipoFactura] = useState(null);
    const [grupoCliente, setGrupoCliente] = useState(null);
    const [selectedClientId, setSelectedClientId] = useState([]);
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const [isLoading, setIsLoading] = useState(false);
    // Funciones
    const getTipoFarmacias = () => {
        const param = { empresa: idEmpresa, sucursal: idSucursal };
        simpleGet(paramsExtension(VITAL_CARD_PRC_INCXCP_TIPO_FACTURA, param)).then((response) => {
            if (response.tiposFacturas) {
                setTipoFacturaList(response.tiposFacturas);
                dispatch(setShowModalEmpreSucur(false));
            }
        });
    };

    const getGrupoClientes = (tf) => {
        simpleGet(`${VITAL_CARD_PRC_INCXCP_GRUPO_CLIENTES}/?tipoFactura=${tf}`).then((response) => {
            if (response.gruposClientes) {
                setGrupoClienteList(response.gruposClientes);
            }
        });
    };

    const getClientes = () => {
        setIsLoading(true);
        const tipo = 'MANUAL';
        const params = new URLSearchParams({
            tipoProceso: tipo,
        });

        fetch(`${VITAL_CARD_GET_PAGOS_DIGITALES}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then((json) => {
                const raw = json.adBilleterasDigitalesList ?? (Array.isArray(json) ? json : []);
                const list = Array.isArray(raw) ? raw : [];
                const filtered = nombre
                    ? list.filter((item) => {
                        const text = (item.nombre_billetera_digital || item.descripcion || '').toUpperCase();
                        return text.includes(nombre.toUpperCase());
                    })
                    : list;
                setTotal(filtered.length);
                setClienteList(filtered);
            })
            .catch(() => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    useEffect(() => {
        if (grupoCliente) {
            getClientes();
        }
    }, [page, perPage, nombre, grupoCliente]);

    const onToggleItemTable = (id) => {
        const isClientSelected = selectedClientId.findIndex((codigo) => codigo === id) !== -1;
        if (isClientSelected) {
            const nuevos = selectedClientId.filter((codigo) => codigo !== id);
            setSelectedClientId(nuevos);
        } else {
            setSelectedClientId([id]);
            const index = clienteList.findIndex((item) => item.codigo === id);
            setClient(clienteList[index]);
        }
    };

    return (
        <>
            <DialogBranchCompany onLoadFarmacys={getTipoFarmacias} />
            <Card className={classes.root}>
                <CardContent>
                    <OutlinedDiv>
                        <Grid container spacing={2}>
                            <Grid item md={6} xs={6}>
                                <Autocomplete
                                    id="combo-box-tipo-factura"
                                    value={tipoFactura}
                                    options={tipoFacturaList}
                                    variant="filled"
                                    onChange={(event, newValue) => {
                                        setTipoFactura(newValue);
                                        if (newValue && newValue.id) {
                                            getGrupoClientes(newValue.id);
                                            setGrupoCliente(null);
                                            setClienteList([]);
                                            setSelectedClientId([]);
                                        } else {
                                            setGrupoClienteList([]);
                                            setClienteList([]);
                                            setGrupoCliente(null);
                                            setSelectedClientId([]);
                                        }
                                    }}
                                    getOptionLabel={(option) => `${option.id} - ${option.descripcion}`}
                                    renderInput={(params) => (
                                        <TextFieldUi
                                            {...params}
                                            label={translate('incxcp.fields.tipoFactura')}
                                            size="small"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item md={6} xs={6}>
                                <Autocomplete
                                    id="combo-box-grupo-cliente"
                                    value={grupoCliente}
                                    options={grupoClienteList}
                                    onChange={(event, newValue) => {
                                        setGrupoCliente(newValue);
                                        if (newValue && newValue.id) {
                                            getClientes(newValue.id);
                                            setSelectedClientId([]);
                                        } else {
                                            setClienteList([]);
                                            setSelectedClientId([]);
                                        }
                                    }}
                                    getOptionLabel={(option) => `${option.descripcion} - ${option.codigoContable}`}
                                    renderInput={(params) => (
                                        <TextFieldUi
                                            {...params}
                                            label={translate('incxcp.fields.grupoCliente')}
                                            size="small"
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    </OutlinedDiv>
                    <div style={{ marginTop: 20 }}>
                        <OutlinedDiv label="Billeteras digitales">
                            <Grid container spacing={2}>
                                <Grid item md={12} xs={12}>
                                    <TextFieldUi
                                        id="bdpayments-nombre-billetera"
                                        label="Nombre"
                                        size="small"
                                        variant="filled"
                                        value={nombre}
                                        onChange={(e) => setNombre(e.target.value)}
                                    />
                                </Grid>
                                <Grid item md={12} xs={12}>
                                    {isLoading ? (
                                        <Loading />
                                    ) : (
                                        <ListContextProvider
                                            value={{
                                                data: keyBy(clienteList, 'codigo'),
                                                ids: clienteList.map(({ codigo }) => codigo),
                                                currentSort: { field: 'codigo', order: 'ASC' },
                                                basePath: '/',
                                                selectedIds: selectedClientId,
                                            }}
                                        >
                                            <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                                <TextField source="nombre_billetera_digital" label="Nombre" />
                                                <TextField source="descripcion" label="Descripción" />
                                                <TextField source="codigo_jde" label="Código JDE" />
                                                <TextField source="activa" label="Activa" />
                                            </Datagrid>
                                            <Pagination
                                                page={page}
                                                perPage={perPage}
                                                setPage={setPage}
                                                setPerPage={setPerPage}
                                                total={total}
                                            />
                                        </ListContextProvider>
                                    )}
                                </Grid>
                            </Grid>
                        </OutlinedDiv>
                    </div>
                </CardContent>
            </Card>
        </>
    );
};

export default BdPayments;

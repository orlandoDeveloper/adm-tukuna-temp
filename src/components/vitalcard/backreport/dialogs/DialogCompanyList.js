import * as React from 'react';
import {
    Datagrid, ListContextProvider, Loading, Pagination, TextField, useNotify, useTranslate,
} from 'react-admin';
import Button from '@material-ui/core/Button';
import { useDispatch, useSelector } from 'react-redux';
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FilledInput,
    FormControl,
    Grid, InputAdornment,
    TextField as TextFieldUi,
    Tooltip,
} from '@material-ui/core';
import keyBy from 'lodash/keyBy';
import IconCancel from '@material-ui/icons/Cancel';
import SelectAllIcon from '@material-ui/icons/SelectAll';
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import StoreIcon from '@material-ui/icons/Store';
import SearchIcon from '@material-ui/icons/Search';
import CircularProgress from '@material-ui/core/CircularProgress';
import OutlinedDiv from '../../../commons/outlinediv/OutlinedDiv';
import { VITAL_CARD_CXC_FARMACYS } from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';
import { setSelectedAccount, setSelectedCompany } from '../ReportBackgroundSlice';

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
}));

const DialogAcountList = (props) => {
    const { disabledB } = props;
    const user = JSON.parse(localStorage.getItem('user'));
    const dispatch = useDispatch();
    const translate = useTranslate();
    const classes = useStyles();
    const notify = useNotify();
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const nameEmpresa = useSelector((state) => state.dialogBranchCompany.nombreEmresa);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const [nombreEmpresa, setNombreEmpresa] = useState('');
    const [dataEmpresas, setDataEmpresas] = useState([]);

    const [open, setOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(5);
    const [total, setTotal] = useState(0);
    const [selectedCompanyIds, setSelectedCompanyIds] = useState([]);
    const [loading, setLoading] = useState(undefined);
    const [isLoadingButton, setIsLoadingButton] = useState(false);

    useEffect(() => {
        if (open) {
            setSelectedCompanyIds([]);
            cargarCuentas();
        }
    }, [open, page, perPage, nombreEmpresa]);

    function cargarCuentas() {
        const filter = { empresa: idEmpresa, sucursal: idSucursal };
        if (nombreEmpresa !== '') { filter.nombre = nombreEmpresa; }

        const filterString = JSON.stringify(filter);
        const params = new URLSearchParams({
            filter: filterString,
            page: nombreEmpresa !== '' ? 0 : page,
            size: perPage,
        });
        setLoading(true);
        fetch(`${VITAL_CARD_CXC_FARMACYS}?${params.toString()}`, {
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
                setDataEmpresas(json.farmacias);
                setLoading(false);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    }

    const cuentasDialog = (e) => {
        setOpen(true);
    };
    const handleCloseClick = (e) => {
        setOpen(false);
        setSelectedCompanyIds([]);
        e.stopPropagation();
    };

    const onToggleItemTable = (rowId) => {
        setSelectedCompanyIds([rowId]);
    };

    const handlerSelectClick = (e) => {
        if (selectedCompanyIds.length === 0) {
            return;
        }
        const account = dataEmpresas.find((item) => item.id === selectedCompanyIds[0]);
        dispatch(setSelectedCompany(account));
        setOpen(false);
    };
    const Micomponente = (props) => {
        console.log('Props', props);
        // props.record.empresa = nameEmpresa;
        return <TextField {...props} ></TextField>;
    };

    return <>
        <Tooltip title="Selección de farmacia" placement="right">
            <Button
                size="large"
                variant="contained"
                color="primary"
                disabled={disabledB}
                onClick={cuentasDialog}
                className={classes.margin}
                startIcon={<StoreIcon />}
            />
        </Tooltip>
        <Dialog open={open} maxWidth="lg" fullWidth={true} >
            <DialogTitle>Lista de Farmacias</DialogTitle>
            <DialogContent dividers>
                <OutlinedDiv label='Selección de farmacia'>
                    <div>
                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <FormControl variant="filled" hiddenLabel>
                                    <FilledInput
                                        onChange={(event) => {
                                            setNombreEmpresa(event.target.value);
                                        }}
                                        // inputProps={{ style: { textTransform: 'uppercase' } }}
                                        // style={{ textTransform: 'none' }}
                                        value={nombreEmpresa}
                                        id="reference-many-search"
                                        endAdornment={
                                            <InputAdornment position="end">
                                                <SearchIcon color="disabled" />
                                            </InputAdornment>}
                                        placeholder={translate('ra.action.search')}
                                        margin="dense"
                                    />
                                </FormControl>
                                {/* <TextFieldUi id="a" label="Empresa" */}
                                {/*    fullWidth={true} */}
                                {/*    size="small" */}
                                {/*    value ={nombreEmpresa} */}
                                {/*    onChange={(e) => setNombreEmpresa(e.target.value) */}
                                {/*    } */}
                                {/*    InputLabelProps={{ shrink: true }} */}
                                {/* /> */}
                            </Grid>
                        </Grid>
                    </div>
                    <br/>
                    {dataEmpresas.length === 0 && loading ? <Loading /> : <ListContextProvider value={{
                        data: keyBy(dataEmpresas, 'id'),
                        ids: dataEmpresas.map(({ id }) => id),
                        currentSort: { field: 'id', order: 'DESC' },
                        basePath: '/',
                        selectedIds: selectedCompanyIds,
                    }}>
                        <Datagrid
                            hasBulkActions={true}
                            onToggleItem={onToggleItemTable}
                            onSelect={(e) => undefined}
                        >
                            <TextField source="id" label="Código" headerClassName={classes.tableHeader} />
                            <Micomponente source="empresa" headerClassName={classes.tableHeader}/>
                            <TextField defaultValue={nameEmpresa} headerClassName={classes.tableHeader} />
                            <TextField source="nombre" label="Farmacia" headerClassName={classes.tableHeader}/>
                        </Datagrid>
                        <Pagination
                            page={page}
                            perPage={perPage}
                            setPage={setPage}
                            setPerPage={setPerPage}
                            total={total}
                        />
                    </ListContextProvider > }
                </OutlinedDiv>
            </DialogContent>
            <DialogActions>
                <Button
                    type="button"
                    color='primary'
                    variant="contained"
                    disabled={selectedCompanyIds.length === 0}
                    startIcon={isLoadingButton ? <CircularProgress size={'24px'}/> : <SelectAllIcon/>}
                    style={{ textTransform: 'none' }}
                    onClick={handlerSelectClick}
                >
                    Seleccionar
                </Button>
                <Button
                    variant="contained"
                    style={{ textTransform: 'none' }}
                    onClick={handleCloseClick}
                >
                    Salir  <IconCancel />
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogAcountList;

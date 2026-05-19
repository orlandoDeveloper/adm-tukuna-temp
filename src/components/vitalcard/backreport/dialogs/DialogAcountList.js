import * as React from 'react';
import {
    Datagrid, ListContextProvider, Loading, Pagination, TextField, useNotify, useTranslate,
} from 'react-admin';
import Button from '@material-ui/core/Button';
import CompareIcon from '@material-ui/icons/Compare';
import { useDispatch } from 'react-redux';
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FilledInput,
    FormControl,
    Grid,
    InputAdornment,
    TextField as TextFieldUi, Tooltip,
} from '@material-ui/core';
import keyBy from 'lodash/keyBy';
import IconCancel from '@material-ui/icons/Cancel';
import SelectAllIcon from '@material-ui/icons/SelectAll';
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import CircularProgress from '@material-ui/core/CircularProgress';
import SearchIcon from '@material-ui/icons/Search';
import OutlinedDiv from '../../../commons/outlinediv/OutlinedDiv';
import { VITAL_CARD_CXC_ACOUNT } from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';
import { setSelectedAccount } from '../ReportBackgroundSlice';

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
    const dispatch = useDispatch();
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const notify = useNotify();
    const classes = useStyles();
    const [nombreCuenta, setNombreCuenta] = useState('');
    const [dataCuentas, setDataCuentas] = useState([]);
    const [loading, setLoading] = useState(undefined);

    const [open, setOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(5);
    const [total, setTotal] = useState(0);
    const [selectedAccountIds, setSelectedAccountIds] = useState([]);

    const [isLoadingButton, setIsLoadingButton] = useState(false);

    useEffect(() => {
        if (open) {
            setSelectedAccountIds([]);
            cargarCuentas();
        }
    }, [open, page, perPage, nombreCuenta]);

    function cargarCuentas() {
        const filter = {};
        if (nombreCuenta !== '') { filter.cuenta = nombreCuenta; }
        const filterString = JSON.stringify(filter);

        const params = new URLSearchParams({
            filter: filterString,
            page: nombreCuenta !== '' ? 0 : page,
            size: perPage,
        });

        setLoading(true);
        fetch(`${VITAL_CARD_CXC_ACOUNT}?${params.toString()}`, {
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
                setDataCuentas(json.cuentas);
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
        setSelectedAccountIds([]);
        e.stopPropagation();
    };

    const onToggleItemTable = (rowId) => {
        const isAcountSelected = selectedAccountIds.findIndex((acount) => acount === rowId) !== -1;
        if (isAcountSelected) {
            const acounts = selectedAccountIds.filter((acount) => acount !== rowId);
            setSelectedAccountIds(acounts);
        } else setSelectedAccountIds([rowId]);
    };

    const handlerSelectClick = (e) => {
        if (selectedAccountIds.length === 0) {
            return;
        }
        const account = dataCuentas.find((item) => item.id === selectedAccountIds[0]);
        dispatch(setSelectedAccount(account));
        setOpen(false);
        setNombreCuenta('');
    };

    return <>
        <Tooltip title="Selección de cuenta" placement="right">
            <Button
                size="large"
                variant="contained"
                color="primary"
                onClick={cuentasDialog}
                className={classes.margin}
                startIcon={<CompareIcon />}
            />
        </Tooltip>
        <Dialog open={open} maxWidth="lg" fullWidth={true} >
            <DialogTitle>Lista de Cuentas</DialogTitle>
            <DialogContent dividers>
                <OutlinedDiv label='Selección de cuenta'>
                    <div>
                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <FormControl variant="filled" hiddenLabel>
                                    <FilledInput
                                        onChange={(event) => {
                                            setNombreCuenta(event.target.value);
                                        }}
                                        // inputProps={{ style: { textTransform: 'uppercase' } }}
                                        // style={{ textTransform: 'none' }}
                                        value={nombreCuenta}
                                        id="reference-many-search"
                                        endAdornment={
                                            <InputAdornment position="end">
                                                <SearchIcon color="disabled" />
                                            </InputAdornment>}
                                        placeholder={translate('ra.action.search')}
                                        margin="dense"
                                    />
                                </FormControl>
                            </Grid>
                        </Grid>
                    </div>
                    <br/>

                    {dataCuentas.length === 0 && loading ? <Loading />
                        : <ListContextProvider value={{
                            data: keyBy(dataCuentas, 'id'),
                            ids: dataCuentas.map(({ id }) => id),
                            currentSort: { field: 'id', order: 'DESC' },
                            basePath: '/',
                            selectedIds: selectedAccountIds,
                        }}>
                            <Datagrid
                                hasBulkActions={true}
                                onToggleItem={onToggleItemTable}
                                onSelect={(e) => undefined}
                            >
                                <TextField source="id" label="Banco" headerClassName={classes.tableHeader}/>
                                <TextField source="cuenta" label="Cuenta" headerClassName={classes.tableHeader}/>
                                <TextField source="mensaje" label="Banco" headerClassName={classes.tableHeader}/>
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
                    startIcon={isLoadingButton ? <CircularProgress size={'24px'}/> : <SelectAllIcon/>}
                    disabled={selectedAccountIds.length === 0}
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

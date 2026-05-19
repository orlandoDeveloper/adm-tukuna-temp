import * as React from 'react';
import {
    Dialog, DialogActions,
    DialogContent,
    DialogTitle,
    FilledInput,
    FormControl,
    Grid,
    InputAdornment,
    Tooltip,
} from '@material-ui/core';
import Button from '@material-ui/core/Button';
import StoreIcon from '@material-ui/icons/Store';
import SearchIcon from '@material-ui/icons/Search';
import {
    Datagrid, ListContextProvider, Loading, Pagination, TextField, useNotify, useTranslate,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import CircularProgress from '@material-ui/core/CircularProgress';

import SelectAllIcon from '@material-ui/icons/SelectAll';
import IconCancel from '@material-ui/icons/Cancel';
import AccountCircleIcon from '@material-ui/icons/AccountCircle';

import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { useDispatch, useSelector } from 'react-redux';
import OutlinedDiv from '../../../commons/outlinediv/OutlinedDiv';
import { setSelectedCompany } from '../../backreport/ReportBackgroundSlice';
import { VITAL_CARD_IN_DC_EMPLOYES, VITAL_CARD_IN_DC_FARMACYS } from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';
import { setSelectedEmployee } from '../ReportDifferencesCashSlice';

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

const DialogEmployesList = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const notify = useNotify();
    const dispatch = useDispatch();
    const classes = useStyles();
    const [open, setOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(5);
    const [total, setTotal] = useState(0);
    const { isButtonDisabled } = props;

    const [nombreEmpleado, setNombreEmpleado] = useState('');
    const [dataEmployes, setDataEmployes] = useState([]);
    const [selectedEmployeeIds, setSelectedEmployeeIds] = useState([]);

    const [loading, setLoading] = useState(undefined);
    const [isLoadingButton, setIsLoadingButton] = useState(false);

    const [textEmployee, setTextEmployee] = useState('');
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);

    useEffect(() => {
        searchEmployes();
    }, []);

    useEffect(() => {
        if (idEmpresa !== 0) {
            searchEmployes();
        }
    }, [page, perPage, textEmployee]);

    const employesDialog = (e) => {
        setOpen(true);
    };

    const handlerSelectClick = (e) => {
        if (selectedEmployeeIds.length === 0) {
            return;
        }
        const employee = dataEmployes.find((item) => item.id === selectedEmployeeIds[0]);
        dispatch(setSelectedEmployee(employee));
        setSelectedEmployeeIds([]);
        setTextEmployee('');
        setOpen(false);
    };

    const handleCloseClick = (e) => {
        setOpen(false);
        setSelectedEmployeeIds([]);
        e.stopPropagation();
    };

    const onToggleItemEmployee = (rowId) => {
        const isEmployeeSelected = selectedEmployeeIds.findIndex((item) => item === rowId) !== -1;

        if (isEmployeeSelected) {
            setSelectedEmployeeIds([]);
        } else {
            setSelectedEmployeeIds([rowId]);
        }
    };

    function searchEmployes() {
        setLoading(true);
        const filter = {
            empresa: idEmpresa,
        };

        if (textEmployee !== '') {
            // eslint-disable-next-line no-restricted-globals
            const isNumber = !isNaN(textEmployee);

            if (isNumber) {
                filter.codigo = textEmployee;
            } else {
                filter.nombre = textEmployee;
            }
        }

        const params = new URLSearchParams({
            filter: JSON.stringify(filter),
            page: page - 1,
            size: perPage,
        });
        fetch(`${VITAL_CARD_IN_DC_EMPLOYES}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                setTotal(response.headers.get('size'));
                setLoading(false);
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
                setLoading(false);
            });
    }

    return <>
        <Tooltip title="Selección de empleado" placement="right">
            <Button
                size="large"
                variant="contained"
                color="primary"
                disabled={isButtonDisabled}
                onClick={employesDialog}
                className={classes.margin}
                startIcon={<AccountCircleIcon />}
            />
        </Tooltip>
        <Dialog open={open} maxWidth="lg" fullWidth={true} >
            <DialogTitle>Lista de Empleados</DialogTitle>
            <DialogContent dividers>
                <OutlinedDiv label='Selección de empleados'>
                    <div>
                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <FormControl variant="filled" hiddenLabel>
                                    <FilledInput
                                        onChange={(event) => {
                                            setTextEmployee(event.target.value);
                                        }}
                                        value={textEmployee}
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
                    {dataEmployes.length === 0 && loading ? <Loading />
                        : <ListContextProvider value={{
                            data: keyBy(dataEmployes, 'id'),
                            ids: dataEmployes.map(({ id }) => id),
                            currentSort: { field: 'id', order: 'DESC' },
                            basePath: '/',
                            selectedIds: selectedEmployeeIds,
                        }}>
                            <Datagrid
                                hasBulkActions={true}
                                onToggleItem={onToggleItemEmployee}
                            >
                                <TextField source="id" headerClassName={classes.tableHeader} />
                                <TextField source="descripcion" headerClassName={classes.tableHeader} />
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
                    style={{ textTransform: 'none' }}
                    disabled={selectedEmployeeIds.length === 0}
                    startIcon={isLoadingButton ? <CircularProgress size={'24px'}/> : <SelectAllIcon/>}
                    onClick={handlerSelectClick}
                >
                    Seleccione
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

export default DialogEmployesList;

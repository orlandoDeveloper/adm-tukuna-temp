import React, { useEffect, useState } from 'react';
import {
    Button, Dialog, DialogActions, DialogContent, DialogTitle,
} from '@material-ui/core';
import IconCancel from '@material-ui/icons/Cancel';
import keyBy from 'lodash/keyBy';
import {
    Datagrid, ListContextProvider, Loading, Pagination, TextField, useQuery, useTranslate,
} from 'react-admin';
import FormControl from '@material-ui/core/FormControl';
import FilledInput from '@material-ui/core/FilledInput';
import InputAdornment from '@material-ui/core/InputAdornment';
import SearchIcon from '@material-ui/icons/Search';
import { PagesStates } from '../states';

const EmployeeSelectDialog = (props) => {
    const translate = useTranslate();
    const { pageState } = props;
    const { callbackSelection } = props;
    const { empresa } = props;
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(15);
    const [nombre, setNombre] = useState('');
    const [codioEmpl, setCodioEmpl] = useState(null);
    const [nombreEmpl, setNombreEmpl] = useState(null);
    const {
        data, total, loading, error, loaded,
    } = useQuery({
        type: 'getList',
        resource: 'empleados',
        payload: {
            pagination: { page, perPage },
            sort: { field: 'id', order: 'ASC' },
            filter: { empresa, nombre: nombreEmpl, codigo: codioEmpl },
        },
    });

    useEffect(() => {
        if (nombre !== '') {
            // eslint-disable-next-line no-restricted-globals
            const isNumber = !isNaN(nombre);
            if (isNumber) {
                setCodioEmpl(parseInt(nombre.toString(), 10));
            } else {
                setNombreEmpl(nombre);
            }
        }
        return (() => setCodioEmpl(null));
    }, [nombre]);

    if (pageState === PagesStates.hide) {
        return <></>;
    }

    const onClickClose = () => {
        callbackSelection({
            id: 'close',
            pageSte: PagesStates.hide,
        });
    };

    function onToggleItem(id) {
        const record = data?.filter((item) => item.id === id)[0];
        callbackSelection({
            id: 'select',
            pageSte: PagesStates.hide,
            record,
        });
    }

    const onKeyUp = (e) => {
        if (e.keyCode === 27) {
            onClickClose();
        }
    };

    return (
        <Dialog open={pageState === PagesStates.show} onKeyUp={onKeyUp} maxWidth={'md'} fullWidth={true}>
            <DialogTitle>
                Lista de Empleados
            </DialogTitle>
            <DialogContent dividers>
                <FormControl variant="filled" hiddenLabel>
                    <FilledInput
                        onChange={(event) => setNombre(event.target.value)
                        }
                        value={nombre}
                        id="reference-many-search"
                        endAdornment={
                            <InputAdornment position="end">
                                <SearchIcon color="disabled" />
                            </InputAdornment>}
                        placeholder={translate('ra.action.search')}
                        margin="dense"
                    />
                </FormControl>
                {
                    !loading
                        ? <section> <ListContextProvider value={{
                            data: keyBy(data, 'id'), // KeyBy generate a dictionary as {<id>: {id: <id>, ...}}
                            ids: data?.map((item) => item.id),
                            currentSort: { field: 'id', order: 'ASC' },
                            basePath: '/automatic-vales',
                            selectedIds: [],
                            total,
                            loading,
                            page,
                            perPage,
                            setPage,
                            setPerPage,
                            loaded,
                        }}>
                            <Datagrid hasBulkActions={true} rowClick={onToggleItem} onToggleItem={onToggleItem} loaded={true} hover={false}>
                                <TextField source="id" label={translate('automaticVales.selectionView.code')}/>
                                <TextField source="descripcion" label={translate('automaticVales.selectionView.employeeName')}/>
                            </Datagrid>
                            <Pagination rowsPerPageOptions={[5, 10, 25]}/>
                        </ListContextProvider >
                        </section> : <Loading /> }
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={onClickClose}
                    variant="contained"
                    size="small"
                >{translate('automaticVales.selectionView.cancel')}<IconCancel />
                </Button>
            </DialogActions>
        </Dialog>
    );
};
export default EmployeeSelectDialog;

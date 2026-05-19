import React, { useState } from 'react';
import {
    Button, Dialog, DialogActions, DialogContent, DialogTitle,
} from '@material-ui/core';
import keyBy from 'lodash/keyBy';
import IconCancel from '@material-ui/icons/Cancel';
import {
    Datagrid, ListContextProvider, Loading, Pagination, TextField, useQuery, useTranslate,
} from 'react-admin';
import FormControl from '@material-ui/core/FormControl';
import FilledInput from '@material-ui/core/FilledInput';
import InputAdornment from '@material-ui/core/InputAdornment';
import SearchIcon from '@material-ui/icons/Search';
import { states } from './states';

const SelectPharmacies = (props) => {
    const { selection } = props;
    const { dialogState } = props;
    const { callbackSelection } = props;
    const translate = useTranslate();
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(15);
    const [nombre, setNombre] = useState(null);

    const {
        data,
        total,
        loading,
        loaded,
    } = useQuery({
        type: 'getList',
        resource: 'promofarmacias',
        payload: {
            pagination: {
                page,
                perPage,
            },
            sort: {
                field: 'id',
                order: 'ASC',
            },
            filter: {
                empresa: selection.empresa,
                farmacia: nombre,
            },
        },
    });

    const elements = ['id', 'nombre'];

    function onToggleItem(id) {
        const record = data?.filter((item) => item.id === id)[0];
        callbackSelection({
            id: 'select',
            pageSte: states.hideDialog,
            record,
        });
    }

    const onClickClose = () => {
        callbackSelection({
            id: 'close',
            pageSte: states.hideDialog,
        });
    };

    const onKeyUp = (e) => {
        if (e.keyCode === 27) {
            onClickClose();
        }
    };

    return (
        <>
            <Dialog open={dialogState === states.showDialog} maxWidth={'md'} fullWidth onKeyUp={onKeyUp}>
                <DialogTitle> Selección de Sucursales</DialogTitle>
                <DialogContent dividers>
                    <FormControl variant="filled" hiddenLabel>
                        <FilledInput
                            onChange={(event) => {
                                setNombre(event.target.value);
                            }}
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
                            ? <ListContextProvider value={{
                                data: keyBy(data, 'id'), // KeyBy generate a dictionary as {<id>: {id: <id>, ...}}
                                ids: data?.map((item) => item.id),
                                currentSort: {
                                    field: 'id',
                                    order: 'ASC',
                                },
                                basePath: '/',
                                selectedIds: [],
                                total,
                                loading,
                                page,
                                perPage,
                                setPage,
                                setPerPage,
                                loaded,
                            }}>
                                <Datagrid hasBulkActions={true} rowClick={onToggleItem} onToggleItem={onToggleItem}>
                                    {
                                        elements.map((element, index) => <TextField key={index} source={element}
                                            label={translate(`budget.${element}`)}/>)
                                    }
                                </Datagrid>
                                <Pagination rowsPerPageOptions={[5, 10, 15]}/>
                            </ListContextProvider> : <Loading/>
                    }
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={onClickClose}
                        variant="contained"
                        size="small"
                    >{translate('budget.cancel')}<IconCancel/>
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default SelectPharmacies;

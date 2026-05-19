import React, { useState } from 'react';
import {
    Datagrid, ListContextProvider, Loading, Pagination, TextField, useQuery, useTranslate,
} from 'react-admin';
import {
    Button, Dialog, DialogActions, DialogContent, DialogTitle, FilledInput,
} from '@material-ui/core';
import keyBy from 'lodash/keyBy';
import IconCancel from '@material-ui/icons/Cancel';
import PropTypes from 'prop-types';
import FormControl from '@material-ui/core/FormControl';
import InputAdornment from '@material-ui/core/InputAdornment';
import SearchIcon from '@material-ui/icons/Search';
import { withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import { states } from './states';

const stylesDialog = (theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
    closeButton: {
        position: 'absolute',
        right: theme.spacing(1),
        top: theme.spacing(1),
        color: theme.palette.grey[500],
    },
});

const SelectAccountDialog = (props) => {
    const { selection } = props;
    const { dialogState } = props;
    const { callbackSelection } = props;
    const translate = useTranslate();
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [cuenta, setCuenta] = useState('');
    const [banco, setBanco] = useState('');

    const {
        data,
        total,
        loading,
        error,
        loaded,
    } = useQuery({
        type: 'getList',
        resource: 'inrdpcuentas',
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
                sucursal: selection.sucursal,
                cuenta: cuenta !== '' ? cuenta : null,
                banco: banco !== '' ? banco : null,
            },
        },
    });

    if (dialogState === states.hideDialog) {
        return <></>;
    }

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

    const elements = ['mensaje', 'codigo', 'cuenta'];

    const DialogTitle = withStyles(stylesDialog)((props) => {
        const {
            children, classes, onClose, ...other
        } = props;
        return (
            <MuiDialogTitle disableTypography className={classes.root} {...other}>
                <Typography variant="h6">{children}</Typography>
                {onClose ? (
                    <IconButton aria-label="close" className={classes.closeButton} onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                ) : null}
            </MuiDialogTitle>
        );
    });

    return <>
        <Dialog open={dialogState === states.showDialog} maxWidth={'md'} fullWidth>
            <DialogTitle style={{ display: 'block', paddingRight: '2px' }} onClose={onClickClose}>
                Cuentas
            </DialogTitle>
            <DialogContent dividers>
                <FormControl variant="filled" hiddenLabel style={{ paddingRight: '1em' }}>
                    <FilledInput
                        onChange={(event) => {
                            setBanco(event.target.value);
                        }}
                        value={banco}
                        id="reference-many-search"
                        endAdornment={
                            <InputAdornment position="end">
                                <SearchIcon color="disabled"/>
                            </InputAdornment>}
                        placeholder={`${translate('in_rdp.bank')}`}
                        margin="dense"
                    />
                </FormControl>
                <FormControl variant="filled" hiddenLabel>
                    <FilledInput
                        onChange={(event) => {
                            setCuenta(event.target.value);
                        }}
                        value={cuenta}
                        id="reference-many-search"
                        endAdornment={
                            <InputAdornment position="end">
                                <SearchIcon color="disabled"/>
                            </InputAdornment>}
                        placeholder={`${translate('in_rdp.cuenta')}`}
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
                                        label={translate(`in_rdp.${element}`)}/>)
                                }
                            </Datagrid>
                            <Pagination rowsPerPageOptions={[5, 10]}/>
                        </ListContextProvider> : <Loading/>
                }
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={onClickClose}
                    variant="contained"
                    size="small"
                >{translate('in_rdp.cancel')}<IconCancel/>
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

SelectAccountDialog.propTypes = {
    dialogState: PropTypes.string.isRequired,
    selection: PropTypes.object.isRequired,
    callbackSelection: PropTypes.func.isRequired,
};

export default SelectAccountDialog;

import React, { useEffect, useState } from 'react';
import Button from '@material-ui/core/Button';
import {
    Dialog, DialogActions, DialogContent, DialogTitle, Grid, TextField as TextFieldUi,
} from '@material-ui/core';
import {
    Datagrid, ListContextProvider, Pagination, TextField,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import IconCancel from '@material-ui/icons/Cancel';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';

const DialogShowDifferentsList = (props) => {
    const [open, setOpen] = useState(false);
    return (
        <Dialog open={open} maxWidth="md" fullWidth={true} >
            <DialogTitle>Empleados</DialogTitle>
            <DialogContent dividers>
                <OutlinedDiv label='Listado de empleados'>

                    <ListContextProvider value={{
                        currentSort: { field: 'id', order: 'DESC' },
                        basePath: '/employees',
                        selectedIds: [],
                    }}>
                        <Datagrid hasBulkActions={true}
                            onToggleItem={onToggleItemTable} >
                            <TextField source="descripcion" />
                            <TextField source="id" />
                        </Datagrid>

                    </ListContextProvider >

                </OutlinedDiv>
            </DialogContent>
            <DialogActions>
            </DialogActions>
        </Dialog>);
};

export default DialogShowDifferentsList;

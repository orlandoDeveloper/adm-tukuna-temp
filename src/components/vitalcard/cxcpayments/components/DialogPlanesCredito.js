import * as React from 'react';

import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle, Grid,
} from '@material-ui/core';
import {
    Datagrid, ListContextProvider, Pagination, TextField,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import { useState } from 'react';

const DialogPlanesCredito = ({
    openModal, closeModal, dataList, onSelected, selected, setSelected,
}) => {
    const [selectedId, setSelectedId] = useState([]);
    const [isEnabledSelect, setIsEnabledSelect] = useState(true);

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const record = selectedId.filter((data) => data !== id);
            setSelectedId(record);
            setIsEnabledSelect(true);
        } else {
            setSelectedId([id]);
            const index = dataList.findIndex((data) => data.id === id);
            setSelected(dataList[index]);
            setIsEnabledSelect(false);
        }
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'sm'} onClose={closeModal}>
            <DialogTitle>Planes de credito</DialogTitle>
            <DialogContent dividers>

                {dataList.length ? <ListContextProvider value={{
                    data: keyBy(dataList, 'id'),
                    ids: dataList.map(({ id }) => id),
                    currentSort: { field: 'id', order: 'DESC' },
                    basePath: '/',
                    selectedIds: selectedId,
                }}>
                    <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                        <TextField source="descripcion" />
                    </Datagrid>
                </ListContextProvider > : null}

            </DialogContent>
            <DialogActions>
                <Button type="button" color='primary' variant="contained" style={{ width: 'auto' }} disabled={isEnabledSelect} onClick={onSelected}>Seleccionar</Button>
                <Button onClick={closeModal} variant="contained">Salir</Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogPlanesCredito;

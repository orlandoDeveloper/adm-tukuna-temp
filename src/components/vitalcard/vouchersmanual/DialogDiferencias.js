import * as React from 'react';
import {
    Datagrid, TextField, ListContextProvider, DateField, useTranslate, useNotify, NumberField,
} from 'react-admin';
import {
    Button, Dialog, DialogActions, DialogContent,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import keyBy from 'lodash/keyBy';
import IconCancel from '@material-ui/icons/Cancel';
import { useEffect } from 'react';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import { setdataDateDebits } from '../automaticdebit/DebitAutomaticSlice';
import { setCentroCostosSlice } from '../../shared/centroCostos/slices/CentroCostosSlice';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: 10,
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
        width: '100%',
    },
    button: {
        marginTop: '20px',
    },
}));

const DialogDiferencias = ({
    title, dataList, openModal, closeModal,
}) => {
    const translate = useTranslate();
    console.log(dataList);
    return <>
        <Dialog open={openModal} fullWidth onClose={closeModal}
            maxWidth={'md'}>
            <DialogContent>
                <OutlinedDiv label={title}>
                    <ListContextProvider value={{
                        data: keyBy(dataList, 'cod'),
                        ids: dataList.map(({ cod }) => cod),
                        currentSort: { field: 'id', order: 'DESC' },
                        basePath: '/',
                        selectedIds: [],
                    }}>
                        <Datagrid >
                            <DateField source="fecha" label={translate('invdc.fields.date')} options={{ timeZone: 'UTC', format: 'dd-MM-yyyy' }}/>
                            <TextField source="secuencia" label={translate('invdc.fields.secuencia')}/>
                            <NumberField source="ldcjaFaltante" label={translate('invdc.fields.ldcjaFaltante')} options={{ minimumFractionDigits: 2 }}/>
                            <NumberField source="ldcjaSobrante" label={translate('invdc.fields.ldcjaSobrante')} options={{ minimumFractionDigits: 2 }}/>
                            <NumberField source="ldcjaRegistrado" label={translate('invdc.fields.ldcjaRegistrado')} options={{ minimumFractionDigits: 2 }}/>
                            <NumberField source="ldcjaRemitido" label={translate('invdc.fields.ldcjaRemitido')} options={{ minimumFractionDigits: 2 }}/>
                            <TextField source="usuarioModifica" label={translate('invdc.fields.usuarioModifica')}/>
                            <DateField source="fechaModifica" label={translate('invdc.fields.fechaModifica')} showTime />
                        </Datagrid>
                    </ListContextProvider >
                </OutlinedDiv>
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={closeModal}
                    variant="contained"
                    size="small"
                >
                    {translate('invdc.fields.salir')}  <IconCancel />
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogDiferencias;

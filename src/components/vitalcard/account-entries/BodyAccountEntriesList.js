import React, { useState } from 'react';
import {
    Datagrid, DateField, Filter, List, NumberField, NumberInput, TextField, useTranslate,
} from 'react-admin';
import { Card, CardContent } from '@material-ui/core';
import { states } from './states';
import DetailAccountEntries from './DetailAccountEntries';
import StringOrNumberToCheckboxField from '../../shared/StringOrNumberToCheckboxField';

const PostFilter = (props) => {
    const translate = useTranslate();
    return (
        <Filter {...props}>
            <NumberInput min={1} label={translate('accountEntries.accountEntry')} source="asiento" alwaysOn/>
        </Filter>
    );
};
const BodyAccountEntriesList = (props) => {
    const { selection } = props;
    const translate = useTranslate();
    const [dialogStaate, setDialogStaate] = useState(states.hideDialog);
    const [accountEntry, setAccountEntry] = useState(null);

    const onRowClick = (id, basePath, record) => {
        setDialogStaate(states.showDialog);
        record.empresa = selection.empresa;
        setAccountEntry(record);
    };
    /**
     * Funcion que recibe states.hideDialog para ocultar el Dialog
     */
    const callbackComponent = (state) => {
        setDialogStaate(state);
    };
    return (
        <>
            {
                dialogStaate === states.showDialog
                    ? <DetailAccountEntries dialogState={dialogStaate} record={accountEntry} callbackComponent={callbackComponent}/> : null
            }
            <Card>
                <CardContent>
                    <List
                        empty={false}
                        optimized
                        bulkActionButtons={false}
                        exporter={false}
                        hasCreate={false}
                        hasEdit={false}
                        basePath="/"
                        resource="asientos"
                        {...props}
                        filters={<PostFilter/>}
                        filterDefaultValues={{
                            empresa: selection.empresa,
                            sucursal: selection.sucursal,
                            desde: selection.desde,
                            hasta: selection.hasta,
                        }}
                    >
                        <Datagrid rowClick={onRowClick}>
                            <TextField source="asiento" label={translate('accountEntries.accountEntry')}/>
                            <TextField source="asientoDescripcion" label={translate('accountEntries.accountType')}/>
                            <TextField source="facturaDescripcion" label={translate('accountEntries.invoiceDescription')} />
                            <TextField source="interfacep" label={translate('accountEntries.interface')} />
                            <DateField options={{ timeZone: 'UTC', format: 'dd-MM-yyyy' }} source="fecha" label={translate('accountEntries.date')} />
                            <DateField options={{ timeZone: 'UTC', format: 'dd-MM-yyyy' }} source="fechaContabil" label={translate('accountEntries.fechaContablizaado')} />
                            <DateField options={{ timeZone: 'UTC', format: 'dd-MM-yyyy' }} source="fechaGeneracion" label={translate('accountEntries.GeneratedAt')} />
                            <NumberField source="totalAsiento" label={translate('accountEntries.amountAccountEntry')} />
                            <TextField source="usuario" label={translate('accountEntries.user')} />
                            <StringOrNumberToCheckboxField canBeClicked={false} source={'bien'} canBeSent={false} label={translate('accountEntries.state')} />
                        </Datagrid>
                    </List>
                </CardContent>
            </Card>
        </>
    );
};
export default BodyAccountEntriesList;

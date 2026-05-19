import * as React from 'react';
import keyBy from 'lodash/keyBy';
import {
    Datagrid, ListContextProvider, TextField, useTranslate, DateField,
} from 'react-admin';

const ModificacionesProcess = ({ data }) => {
    const translate = useTranslate();
    return <>
        <div style={ data.length > 0
            ? {
                display: 'flex',
                flex: '1 1 auto',
                overflowY: 'scroll',
                overflowX: 'hidden',
                height: '200px',
            } : null}>
            <ListContextProvider value={{
                data: keyBy(data, 'id'),
                ids: data.map(({ id }) => id),
                currentSort: { field: 'id', order: 'ASC' },
                basePath: '/process',
                selectedIds: [],
            }}>
                <Datagrid>
                    <DateField source="fechaTransaccion" label={translate('process.fields.fechaTransaccion')} options={{ timeZone: 'UTC' }} sortable={false}/>
                    <TextField source="meanTipoModificacion" label={translate('process.fields.tipoModificacion')} sortable={false}/>
                    <TextField source="cupo" label={translate('process.fields.cupo')} sortable={false}/>
                    <TextField source="observacion" label={translate('process.fields.observation')} sortable={false}/>
                    <TextField source="causal" label={translate('process.fields.causal')} sortable={false}/>
                    <TextField source="usuario" label={translate('process.fields.usuario')} sortable={false}/>
                </Datagrid>
            </ListContextProvider >
        </div>
    </>;
};

export default ModificacionesProcess;

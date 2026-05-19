import * as React from 'react';

import {
    TextField, Datagrid, List, ReferenceField, Filter, SearchInput, DateInput, ReferenceManyField, TextInput,
} from 'react-admin';

const StatementFilter = (props: any) => (
    <Filter {...props}>
        <TextInput source="numeroTarjeta" alwaysOn />
        <DateInput source="tarjetaOrigen" alwaysOn />
    </Filter>
);

const StatementList = (props) => (
    <List filters={<StatementFilter />} {...props} basePath="statements" resource="statements" perPage={10} sort={{ field: 'fechaEmision', order: 'DESC' }}>
        <Datagrid>
            <Datagrid>
                <TextField source="fechaEmision"/>
                <TextField source="tarjetaOrigen"/>
                <TextField source="convenio"/>
                <TextField source="cupoAsignado"/>
                <TextField source="cupoUtilizado"/>
                <TextField source="fechaMaximaPago"/>
                <TextField source="totalPagar"/>
            </Datagrid>
        </Datagrid>
    </List>
);

export default StatementList;

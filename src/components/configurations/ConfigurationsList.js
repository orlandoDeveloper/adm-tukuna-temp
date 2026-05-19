import * as React from 'react';

import {
    ShowButton, TextField, Datagrid, Filter, ReferenceInput, SelectInput, TextInput, List,
} from 'react-admin';

const ConfigurationsList = (props) => (
    <List {...props} basePath="configurations" resource="configurations" >
        <Datagrid>
            <TextField source="id" />
            <TextField source="name" />
        </Datagrid>
    </List>
);
export default ConfigurationsList;

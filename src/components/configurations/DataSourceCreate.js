import * as React from 'react';

import {
    Create, ReferenceInput, SelectInput, SimpleForm,
} from 'react-admin';

const DataSourceCreate = (...props) => (
    <Create {...props}>
        <SimpleForm>
            <ReferenceInput source="id" reference="configurations" allowEmpty >
                <SelectInput optionText="name" />
            </ReferenceInput>
        </SimpleForm>
    </Create>
);

export default DataSourceCreate;

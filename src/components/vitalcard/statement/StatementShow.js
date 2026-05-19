import * as React from 'react';

import {
    DateField,
    ReferenceField,
    Show,
    SimpleShowLayout,
    TextField,
} from 'react-admin'; // eslint-disable-line import/no-unresolved

const StatementShow = (props) => (
    <Show {...props} basePath='statements' resource='statements'>
        <SimpleShowLayout>
            <TextField source="tarjetaOrigen" />
            <TextField source="fechaEmision" />
        </SimpleShowLayout>
    </Show>
);

export default StatementShow;

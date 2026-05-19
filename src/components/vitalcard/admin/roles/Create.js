import React from 'react';

import {
    Create, SimpleForm, useTranslate, TextInput, required, useNotify, useRedirect, TopToolbar, ListButton,
} from 'react-admin';
import {
    Card, CardContent,
} from '@material-ui/core';
import DataProvider from '../../../../providers/dataProvider';

const CreateRole = (props) => {
    const translate = useTranslate();
    const notify = useNotify();
    const redirect = useRedirect();

    const Actions = ({ basePath }) => (
        <TopToolbar>
            <ListButton basePath={basePath} />
        </TopToolbar>
    );

    const save = (props) => {
        const params = {};
        params.data = props;
        DataProvider.create('roles', params)
            .then((result) => {
                if (result.status === 200) {
                    notify('Rol registrado exitosamente', 'info');
                    redirect('/roles');
                } else {
                    notify('Error al intentar registrar rol', 'error');
                }
            })
            .catch((error) => {
                notify(`El rol ${translate(`admin.${error.body.errorCode}`)}`, error);
            });
    };

    return (
        <Card>
            <CardContent>
                <Create {...props} actions={<Actions />} title={translate('telephony.telephonyProvider.create')}>
                    <SimpleForm redirect={false} save={save}>
                        <TextInput label="Rol" source="name" validate={[required()]}/>
                        <TextInput label="Descripción" source="description" validate={[required()]}/>
                    </SimpleForm>
                </Create>
            </CardContent>
        </Card>
    );
};
export default CreateRole;

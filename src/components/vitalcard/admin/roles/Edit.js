import React, { useEffect, useState } from 'react';

import {
    Edit, SimpleForm, useTranslate, TextInput, required, useNotify, useRedirect, TopToolbar,
    ListButton, Toolbar, SaveButton, BooleanInput, useShowController,
} from 'react-admin';
import {
    Card, CardContent,
} from '@material-ui/core';
import CircularProgress from '@material-ui/core/CircularProgress';
import DataProvider from '../../../../providers/dataProvider';

const EditRole = (props) => {
    const { record } = useShowController(props);
    const translate = useTranslate();
    const notify = useNotify();
    const redirect = useRedirect();
    const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);
    const [isValidate, setIsValidate] = useState(true);

    useEffect(() => {
        if (record !== undefined) {
            setIsValidate(record.name.toLowerCase() === 'admin');
        }
    }, [props]);

    const EditActions = ({ basePath }) => (
        <TopToolbar>
            <ListButton basePath={basePath} />
        </TopToolbar>
    );

    const EditToolbar = (props) => (
        <Toolbar {...props} >
            <SaveButton disabled={isLoadingGenerate} startIcon={isLoadingGenerate ? <CircularProgress size={'20px'}/> : null}/>
        </Toolbar>
    );

    const save = (props) => {
        const params = {};
        params.data = props;
        setIsLoadingGenerate(true);
        DataProvider.updateCustom('roles', params)
            .then((result) => {
                if (result.status === 200) {
                    notify('Rol actualizado exitosamente', 'info');
                    redirect('/roles');
                } else {
                    notify('Error al intentar actualizar el rol', 'error');
                }
            })
            .finally(() => {
                setIsLoadingGenerate(false);
            });
    };

    return (
        <Card>
            <CardContent>
                <Edit {...props} actions={<EditActions />} title={translate('telephony.telephonyProvider.edit')}>
                    <SimpleForm redirect={false} save={save} toolbar={<EditToolbar />}>
                        <TextInput label="Rol" source="name" validate={[required()]} disabled={isValidate} />
                        <TextInput label="Descripción" source="description" validate={[required()]} disabled={isValidate} />
                        <BooleanInput label="Activo" source="enable" disabled={ isValidate } />

                    </SimpleForm>
                </Edit>
            </CardContent>
        </Card>
    );
};
export default EditRole;

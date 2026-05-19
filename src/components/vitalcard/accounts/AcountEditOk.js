import React, { useEffect, useState } from 'react';
import {
    useTranslate,
    useNotify,
    useRedirect,
    useEditController, fetchEnd, SimpleForm, Edit, TextInput, TopToolbar, ListButton, SelectInput,
} from 'react-admin';
import { Card, CardContent, Grid } from '@material-ui/core';
import { useDispatch } from 'react-redux';
import { VITAL_CARD_PRC_MONEDAS } from '../../../api-router/api-router';

const AccountEditOk = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const redirect = useRedirect();
    const dispatch = useDispatch();
    const [providerData, setProviderData] = useState([]);

    useEffect(() => {
        console.log({ props });
        getMoneyList();
    }, [props]);

    async function getMoneyList() {
        fetch(`${VITAL_CARD_PRC_MONEDAS}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                console.log({ json });
                setProviderData(json.monedas);
            }).finally(() => {
                dispatch(fetchEnd());
            });
    }

    const EditActions = ({ basePath }) => (
        <TopToolbar>
            <ListButton basePath={basePath} />
        </TopToolbar>
    );

    const MySelectInput = (props) => (
        <SelectInput {...props} />
    );

    return (
        <Card>
            <CardContent>
                <Edit {...props} actions={<EditActions />} title={'Cuentas Contables'}>
                    <SimpleForm redirect={false} >
                        <Grid container fullWidth spacing={3}>
                            <Grid item sm={3}>
                                <TextInput label="Cuenta"
                                    source="cuenta"
                                    // validate={selectNivel.level !== 2 ? [required()] : []}
                                    fullWidth={true}/>
                            </Grid>
                            <Grid item sm={3}>
                                <MySelectInput
                                    label="Monedas"
                                    variant={'filled'}
                                    optionValue="id"
                                    optionText="descripcion"
                                    fullWidth
                                    InputLabelProps={{ shrink: true }}
                                    // validate={selectNivel.level !== 1 ? required() : null}
                                    source="monedas"
                                    choices={providerData} />
                            </Grid>
                        </Grid>

                    </SimpleForm>

                </Edit>
            </CardContent>
        </Card>
    );
};

export default AccountEditOk;

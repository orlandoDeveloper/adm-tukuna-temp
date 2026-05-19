import React, { useEffect, useState } from 'react';
import {
    Create, fetchEnd,
    ListButton,
    required,
    SelectInput,
    SimpleForm,
    TextInput,
    TopToolbar,
    useNotify,
    useRedirect,
    useTranslate,
} from 'react-admin';
import { makeStyles } from '@material-ui/styles';
import { Card, Grid } from '@material-ui/core';
import CardContent from '@material-ui/core/CardContent';
import simpleGet from '../../../../services/simpleGet';
import paramsExtension from '../../../../tools/paramsExtension';
import DataProvider from '../../../../providers/dataProvider';
import OutlinedDiv from '../../../shared/outines/OutlinedDiv';
import { validateNumber, validatePercent } from './validations';
import { VITAL_CARD_PRC_PROVEEDOR_TELEFONIA } from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '10px',
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        margin: theme.spacing(1),
        width: '100%',
    },
    checkBox: {
        margin: theme.spacing(1),
        width: '100%',
        marginTop: '20px',
    },
}));

export const CreateParametrization = (props) => {
    const errorExpected = 'in_param_telefonia.operation.error';
    const resultExpected = 'in_param_telefonia.operation.ok';
    const translate = useTranslate();
    const [isLoad, setIsLoad] = useState(false);
    const [providerData, setProviderData] = useState([]);

    const notify = useNotify();
    const redirect = useRedirect();

    useEffect(() => {
        if (!isLoad) {
            setIsLoad(true);
            const param = {
                filter: {},
                page: 0,
                size: 25,
            };
            simpleGet(paramsExtension(VITAL_CARD_PRC_PROVEEDOR_TELEFONIA, param))
                .then(
                    (result) => {
                        if (result.status) {
                            setProviderData([]);
                        } else if (result.proveedores?.length > 0) {
                            setProviderData(result.proveedores);
                        } else {
                            setProviderData([]);
                        }
                    },
                );
        }
    }, []);

    // Crear data para visualizar los dias
    const options = [];
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < 8; i++) {
        options.push({ id: i, name: translate(`telephony.telephonyProvider.day${i}`) });
    }

    const MyTextInput = (props) => (
        <Grid item sm={4}>
            <TextInput {...props} />
        </Grid>
    );
    const MySelectInput = (props) => (
        <Grid item sm={6}>
            <SelectInput {...props} />
        </Grid>
    );
    const save = (props) => {
        if (props.valorDesde >= props.valorHasta) {
            notify(translate('telephony.telephonyProvider.rangoDH'), notifyLevel.ERROR);
            return;
        }

        const params = {};
        // Se establece manualmente el codigo del proveedor
        props.proveedorId = props.proveedor;
        props.activo = 'S';
        params.data = props;
        DataProvider.create('parametrosTelefonia', params).then(
            (result) => {
                if (result.json.excepcion.id === errorExpected) {
                    notify(translate('telephony.telephonyProvider.entityNotCreated'), notifyLevel.ERROR);
                }
                if (result.json.excepcion.id === resultExpected) {
                    notify(translate('telephony.telephonyProvider.entityCreated'), notifyLevel.INFO);
                    redirect('/telephony');
                }
            },
        );
    };

    const PostEditActions = ({ basePath }) => (
        <TopToolbar>
            <ListButton basePath={basePath} />
        </TopToolbar>
    );
    return (
        <Card>
            <OutlinedDiv>
                <CardContent>
                    <Create {...props} actions={<PostEditActions />} title={translate('telephony.telephonyProvider.create')}>
                        <SimpleForm redirect={false} save={save}>
                            <Grid container fullWidth spacing={3}>
                                <MySelectInput
                                    optionText="proveedor"
                                    fullWidth
                                    validate={required()}
                                    source="proveedor"
                                    choices={providerData}
                                />
                                <MySelectInput fullWidth={true} source="numeroDia" choices={options} label={translate('telephony.telephonyProvider.day')} />
                                <MyTextInput fullWidth={true} validate={validateNumber} type="number" label={translate('telephony.telephonyProvider.valueStartAt')} source="valorDesde" />
                                <MyTextInput fullWidth={true} validate={validateNumber} type="number" label={translate('telephony.telephonyProvider.valuedEndAt')} source="valorHasta" />
                                <MyTextInput fullWidth={true} validate={validatePercent} type="number" label={translate('telephony.telephonyProvider.percent')} source="porcentajeComision" />
                            </Grid>
                        </SimpleForm>
                    </Create>
                </CardContent>
            </OutlinedDiv>
        </Card>);
};

export default CreateParametrization;

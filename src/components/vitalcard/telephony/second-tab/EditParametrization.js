import * as React from 'react';
import {
    Edit, fetchEnd,
    ListButton,
    SaveButton,
    SelectInput,
    SimpleForm,
    TextInput,
    Toolbar,
    TopToolbar,
    useEditController,
    useNotify,
    useRedirect,
    useTranslate,
} from 'react-admin';
import { makeStyles } from '@material-ui/styles';
import { Card, Grid } from '@material-ui/core';
import CardContent from '@material-ui/core/CardContent';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import OutlinedDiv from '../../../shared/outines/OutlinedDiv';
import DataProvider from '../../../../providers/dataProvider';
import { validateNumber, validatePercent } from './validations';
import {
    setEmpresaId, setIsLoadingButton,
    setShowModalEmpreSucur,
    setSucursalId,
} from '../../../commons/branchcompany/DialogBranchCompanySlice';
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

export const ParamEdit = (props) => {
    console.log({ props });
    const resultExpected = 'in_param_telefonia.operation.ok';
    const errorExpected = 'in_param_telefonia.operation.error';
    const translate = useTranslate();
    const classes = useStyles();

    const notify = useNotify();
    const redirect = useRedirect();

    const { record, setTitle } = useEditController(props);
    const options = [];

    const dispatch = useDispatch();
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < 8; i++) {
        options.push({ id: i, name: translate(`telephony.telephonyProvider.day${i}`) });
    }

    const save = (props) => {
        if (props.valorDesde >= props.valorHasta) {
            notify(translate('telephony.telephonyProvider.rangoDH'), notifyLevel.ERROR);
            return;
        }
        const params = {};
        params.data = props;
        DataProvider.update('parametrosTelefonia', params).then(
            (result) => {
                if (result.data.excepcion.id === resultExpected) {
                    notify(translate('telephony.telephonyProvider.entityUpdated'), notifyLevel.INFO);
                    redirect('/telephony');
                }
                if (result.data.excepcion.id === errorExpected) {
                    notify(translate('telephony.telephonyProvider.entityNotUpdated'), notifyLevel.ERROR);
                }
            },
        );
    };
    const MyTextInput = (props) => (
        <Grid item sm={6}>
            <TextInput {...props} />
        </Grid>
    );

    const MyTextInput2 = (props) => (
        <Grid item sm={4}>
            <TextInput {...props} />
        </Grid>
    );
    const MySelectInput = (props) => (
        <Grid item sm={6}>
            <SelectInput {...props} />
        </Grid>
    );
    const PostEditActions = ({ basePath }) => (
        <TopToolbar>
            <ListButton basePath={basePath} />
        </TopToolbar>
    );
    const CustomToolbar = (props) => (
        <Toolbar {...props} classes={useStyles()}>
            <SaveButton />
        </Toolbar>
    );
    return (
        <Card>
            <OutlinedDiv>
                <CardContent>
                    <Edit {...props} actions={<PostEditActions />} title={translate('telephony.telephonyProvider.edit')}>
                        <SimpleForm toolbar={<CustomToolbar />} redirect={false} save={save} onSubmit={false}>
                            <Grid container fullWidth spacing={3}>
                                <MyTextInput fullWidth disabled label={translate('telephony.telephonyProvider.provider')} source="proveedor"/>
                                <MySelectInput fullWidth value={record?.numeroDia} choices={options} label={translate('telephony.telephonyProvider.day')} source="numeroDia"/>
                                <MyTextInput2 fullWidth validate={validateNumber} type="number" label={translate('telephony.telephonyProvider.valuedEndAt')} source="valorDesde" />
                                <MyTextInput2 fullWidth validate={validateNumber} type="number" label={translate('telephony.telephonyProvider.valueStartAt')} source="valorHasta" />
                                <MyTextInput2 fullWidth validate={validatePercent} type="number" label={translate('telephony.telephonyProvider.percent')} source="porcentajeComision" />
                            </Grid>
                        </SimpleForm>
                    </Edit>
                </CardContent>
            </OutlinedDiv>
        </Card>
    );
};

export default ParamEdit;

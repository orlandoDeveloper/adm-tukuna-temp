import * as React from 'react';
import {
    Datagrid, Filter, List, TextField, TextInput, EditButton, useTranslate, useNotify, useRefresh,
} from 'react-admin';
import Checkbox from '@material-ui/core/Checkbox';
import { VITAL_CARD_PRC_GUARDAR_TIPOS_VALES } from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';

const ValesFilter = (props) => (
    <Filter {...props}>
        <TextInput source="descripcion" alwaysOn/>
    </Filter>
);

export const BooleanCheck = ({ record = {}, source }) => {
    const theRecord = { ...record };
    const refresh = useRefresh();
    const notify = useNotify();
    const translate = useTranslate();

    if (record[source] === 'S') {
        theRecord[source] = true;
    } else {
        theRecord[source] = false;
    }
    function f() {
        theRecord[source] = !theRecord[source];
        if (record.valorXMes === 'S') {
            record.valorXMes = 'N';
        } else {
            record.valorXMes = 'S';
        }
        const tipoVale = { tipoVale: record };
        const user = JSON.parse(localStorage.getItem('user'));

        fetch(`${VITAL_CARD_PRC_GUARDAR_TIPOS_VALES}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(tipoVale),
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                notify(translate(`vales.${json.excepcion.id}`), notifyLevel.INFO);
                refresh();
            });
    }

    return <Checkbox checked={theRecord[source]} onClick={f} color="primary"/>;
};

const ValesList = (props) => {
    const translate = useTranslate();
    return <>
        <List filters={<ValesFilter />} {...props}
            bulkActionButtons={false}
            exporter={false}
            hasCreate={true}
            hasList={false}
            hasEdit={false}
            hasShow={false}
            resource="vales"
            basePath="/vales"
            perPage={5} sort={{}}
        >
            <Datagrid >
                <TextField source="descripcion" label={translate('vales.fields.description')}/>
                <BooleanCheck source="valorXMes" label={translate('vales.fields.valuePerMonth')}/>
                <TextField source="conceptoRol" label={translate('vales.fields.roleConcept')}/>
                <EditButton />
            </Datagrid>
        </List>
    </>;
};

export default ValesList;

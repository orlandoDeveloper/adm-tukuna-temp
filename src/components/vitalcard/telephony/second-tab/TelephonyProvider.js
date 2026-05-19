import React from 'react';
import {
    Datagrid, DateField, EditButton, FunctionField, List, TextField, useTranslate,
} from 'react-admin';
import StringOrNumberToCheckboxField from '../../../shared/StringOrNumberToCheckboxField';

const TelephonyProvider = (props) => {
    const translate = useTranslate();

    function transformNumberAsDay(record, source) {
        let result;
        const numberDay = record[source];
        // 0 => TODOS, 7 => SABADO
        if (numberDay >= 0 && numberDay <= 7) {
            result = `telephony.telephonyProvider.day${numberDay}`;
        } else {
            result = 'telephony.telephonyProvider.dayDontMatch';
        }
        return result;
    }

    const onChangeState = (callback) => {
        console.log(callback);
    };

    return (
        <List empty={false}
            {...props}
            title={' '}
            optimized
            bulkActionButtons={false}
            exporter={false}
            hasCreate={true}
            hasList={false}
            hasEdit={false}
            hasShow={false}
            sort={{ field: 'fecha', order: 'DESC' }}
            resource='parametrosTelefonia'
            basePath="/parametrosTelefonia">
            <Datagrid >
                <StringOrNumberToCheckboxField
                    source="activo"
                    canBeClicked={true}
                    canBeSent={true}
                    changeState={onChangeState}/>
                <TextField source="proveedor" label={translate('telephony.telephonyProvider.provider')}/>
                <TextField source="valorDesde" label={translate('telephony.telephonyProvider.valueStartAt')}/>
                <TextField source="valorHasta" label={translate('telephony.telephonyProvider.valuedEndAt')}/>
                <FunctionField source="numeroDia" label={translate('telephony.telephonyProvider.day')} render={((record, source) => `${translate(transformNumberAsDay(record, source))}`)} />
                <TextField source="porcentajeComision" label={translate('telephony.telephonyProvider.percent')}/>
                <TextField source="usuario" label={translate('telephony.telephonyProvider.user')}/>
                <DateField source="fecha" label={translate('telephony.telephonyProvider.date')} options={{ timeZone: 'UTC' }}/>
                <EditButton/>
            </Datagrid>
        </List>
    );
};

export default TelephonyProvider;
// <EditTelephonyParametrization source={'id'} />

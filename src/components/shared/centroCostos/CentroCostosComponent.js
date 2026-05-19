import React, { useEffect, useState } from 'react';
import {
    FormDataConsumer, ReferenceInput,
    required,
    SelectInput,
    SimpleForm,
    useTranslate,
} from 'react-admin';
import { useDispatch } from 'react-redux';
import { setCentroCostosSlice } from './slices/CentroCostosSlice';

const CentroCostosComponent = (props) => {
    const [centroCostrosLocalId, setCentroCostrosLocal] = useState(0);
    const translate = useTranslate();
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(setCentroCostosSlice(centroCostrosLocalId));
    /* return () => {
            dispatch(setCentroCostosSlice(0));
        }; */
    }, [centroCostrosLocalId]);

    return <SimpleForm toolbar={null} onSubmit={undefined}>
        <FormDataConsumer>
            {({
                formData, ...rest
            }) => {
                if (formData.id) {
                    setCentroCostrosLocal(formData.id);
                }
                return (
                    <ReferenceInput basePath="/centercoste"
                        label={translate('shared.component.centroCostos.selectorCombo')}
                        source="id" reference="centercoste"
                        allowEmpty>
                        <SelectInput
                            fullWidth={true}
                            validate={required()}
                            source="centroCostos"
                        />
                    </ReferenceInput>
                );
            }}
        </FormDataConsumer>
    </SimpleForm>;
};

export default CentroCostosComponent;

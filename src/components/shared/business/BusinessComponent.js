import React, { useEffect, useState } from 'react';
import {
    FormDataConsumer, ReferenceInput, required, SelectInput, SimpleForm, useTranslate,
} from 'react-admin';
import { useDispatch } from 'react-redux';
import { TextField } from '@material-ui/core';
import { setBusinessSlice } from './slices/BusinessSlice';
import { VITAL_CARD_SELECT_BUSINEES } from '../../../api-router/api-router';

const BusinessComponent = (props) => {
    const [empresaId, setEmpresaIdLocal] = useState(0);
    const [esquemas, setEsquemas] = useState();
    const translate = useTranslate();
    const dispatch = useDispatch();

    const loadEsquemas = async (event) => {
        const user = JSON.parse(localStorage.getItem('user'));
        await fetch(`${VITAL_CARD_SELECT_BUSINEES}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        }).then((response) => {
            if (!response.ok) throw Error(response.status);
            return response.json();
        }).then((json) => {
            setEsquemas(json.esquemas);
        }).catch((error) => {
            throw (error);
        });
    };

    useEffect(() => {
        loadEsquemas();
    }, []);

    useEffect(() => {
        dispatch(setBusinessSlice(empresaId));
        return () => {
            dispatch(setBusinessSlice(undefined));
        };
    }, [empresaId]);
    return (
        <SimpleForm toolbar={null}>
            <ReferenceInput
                onChange={(event) => {
                    const esquema = esquemas.find((element) => element.id === event.target.value);
                    setEmpresaIdLocal(esquema.empresa);
                }}
                label={'Seleccione'}
                source="id" reference="selectbusinees">
                <SelectInput
                    optionText="descripcion"
                    fullWidth
                    validate={required()}
                    source="id"
                    InputLabelProps={{ shrink: true }}
                />
            </ReferenceInput>
        </SimpleForm>
    );
};

export default BusinessComponent;

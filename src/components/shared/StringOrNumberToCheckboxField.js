import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { green, red } from '@material-ui/core/colors';
import {
    useNotify, useRecordContext, useRefresh, useTranslate,
} from 'react-admin';
import { Checkbox, CircularProgress } from '@material-ui/core';
import { withStyles } from '@material-ui/core/styles';
import simplePost from '../../services/simplePost';
import DataProvider from '../../providers/dataProvider';
import { VITAL_CARD_PRC_CAMBIAR_ESTADO, VITAL_CARD_PRC_GUARDAR_EMPLIQUIDADO, VITAL_CARD_FUNDATIONS_ACTIVE_INACTIVE_ONE } from '../../api-router/api-router';
import { notifyLevel } from '../../configuration/commons';

const requestOk = 'indcl.empl.ok';
const resultExpected = 'in_param_telefonia.operation.ok';
const budgetOk = 'budget.process.updateok';
const fundationtOk = 'incf.funfar.actualizacion_de_estado_de_farmacias_para_fundaciones_exitosa';
const GreenCheckbox = withStyles({
    root: {
        color: green[400],
        '&$checked': {
            color: green[600],
        },
    },
    checked: {},
})((props) => <Checkbox color="default" {...props} />);

const RedCheckbox = withStyles({
    root: {
        color: red[600],
        '&$checked': {
            color: red[600],
        },
    },
    checked: {},
})((props) => <Checkbox color="default" {...props} />);

/**
 * Componente para presentar en un DataGrid - reemplaza el checkbox por defecto y lo hace interactivo con las
 * acciones (click) en el frontal
 * @param props.label etiqueta
 * @param props.record Conjunto de datos
 * @param props.source propiedad que se va a transformar
 * @param props.changeState funcion que recibe datos desde el componente padre
 * @param props.canBeClicked especifica si puede ser actualizado, requiere de personalizacion de metodo de envio de datos al endpoint
 * @param props.canBeSent Especifica si debe enviarse a un service para actualizacion en linea
 * @returns {JSX.Element} checkbox
 * @constructor
 * TODO permitir el uso generico
 */

const valueConverter = [
    {
        from: 'A',
        to: 'I', // bandera para determinar si es de funcionalidad budget, luego se convierte en N
    },
    {
        from: 'I',
        to: 'A',
    },
    {
        from: 'S',
        to: 'N',
    },
    {
        from: 'N',
        to: 'S',
    },
];
const StringOrNumberToCheckboxField = (props) => {
    const valuesForChecked = ['S', 1, 'A'];
    const record = useRecordContext(props);
    const { optionalCallback } = props;
    const [isChecked, setIsChecked] = useState(false);
    const [isRowRaw, setRowRaw] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [isSending, setIsSending] = useState(false);
    useEffect(() => {
        // Se elimina el if por escenario:
        // Actualiza un elemento,, lueogo se cambia de pantalla, luego regrea a la funcionalidad
        // El registro se muestra con el estado previo al actualizado... se evidencia el cambio
        // luego del segundo cambio de estado :
        // T1 => Check a una registro
        // T2 => cambio funcionalidad
        // T3 => No se evidencia el Check realizado en el T1
        // T4 => cambio de funcionalidad, se evidencia el check realizado en el T2
        if (valuesForChecked.includes(record[props.source])) {
            setIsChecked(true);
        } else {
            setIsChecked(false);
        }
    });

    const onChangeInternalState = () => {
        const entity = props.record;
        props.changeState(entity);

        if (!props.canBeSent) {
            // setIsChecked(!isChecked);
            return;
        }

        /// validate types
        if (typeof entity[props.source] === 'string') {
            const value = valueConverter.filter((element) => element.from === entity[props.source]);
            if (!value.length) throw Error('No value to convert as boolean');
            if (value.length > 1) throw Error('Too many values to convert as boolean');
            entity[props.source] = value[0].to;
        }

        if (typeof entity[props.source] === 'boolean') {
            entity[props.source] = !entity[props.source];
        }

        if (entity[props.source] === undefined || entity[props.source] === null) {
            entity[props.source] = 'S';
        }

        /**
         * TODO esta parte debe ser modificada para poder usarse genericamente
         *  Opciones:
         *  1 - basado en el source de los propos crear un switch e ir gregando las opciones
         *  no es muy dinamico pero es solucion rapida
         *  2 - Utilizar UseQuery del framework react - admin // se deben recibir mas propiedades
         */

        setIsSending(true);
        switch (props.resource) {
        case 'parametrosTelefonia':
            const params = {};
            params.data = entity;
            DataProvider.update('parametrosTelefonia', params).then(
                (result) => {
                    if (result.data.excepcion?.id === resultExpected) {
                        setIsChecked(!isChecked);
                        setIsUpdate(true);
                        setIsSent(false);
                    } else {
                        setIsUpdate(false);
                        setIsSent(true);
                    }
                },
            ).catch((err) => {
            }).finally(() => {
                setIsSending(false);
            });
            break;
        case 'empLiquidados':
            const body = {
                empLiquidado: entity,
            };
            simplePost(VITAL_CARD_PRC_GUARDAR_EMPLIQUIDADO, body).then((result) => {
                if (result.excepcion?.id === requestOk) {
                    setIsChecked(!isChecked);
                    setIsUpdate(true);
                    setIsSent(false);
                } else {
                    setIsUpdate(false);
                    setIsSent(true);
                }
            }).catch((err) => {
            }).finally(() => {
                setIsSending(false);
            });
            break;
        case 'fundaciones':
            const parametros = {
                estado: entity.activa,
                fundacion: props.dataAux,
                empresa: props.idEmpresa,
                fechaActivo: new Date(),
                farmacia: entity.farmacia,
            };
            simplePost(VITAL_CARD_FUNDATIONS_ACTIVE_INACTIVE_ONE, parametros).then((result) => {
                console.log('Result', result);
                if (result.excepcion?.id === budgetOk) {
                    setIsChecked(!isChecked);
                    setIsUpdate(true);
                    setIsSent(false);
                } else {
                    setIsUpdate(false);
                    setIsSent(true);
                }
                optionalCallback(isChecked);
            }).catch((err) => {
                console.error(err);
            }).finally(() => {
                setIsSending(false);
            });
            break;
        case 'presupuesto':
            if (entity.estado === 'I') {
                entity.estado = 'N';
            }
            if (entity.estado === 'S') {
                entity.estado = 'A';
            }
            const data = {
                punto: entity,
            };
            simplePost(VITAL_CARD_PRC_CAMBIAR_ESTADO, data).then((result) => {
                if (result.excepcion?.id === budgetOk) {
                    setIsChecked(!isChecked);
                    setIsUpdate(true);
                    setIsSent(false);
                } else {
                    setIsUpdate(false);
                    setIsSent(true);
                }
                console.log('result', result);
                optionalCallback(result.actualizados);
            }).catch((err) => {
                console.error(err);
            }).finally(() => {
                setIsSending(false);
            });
            break;
        default:
            console.warn('No se ha establecido el endpoint para actualizar el elemento');
            setIsSending(false);
            setIsUpdate(false);
            break;
        }
    };

    if (isSending) {
        return <CircularProgress/>;
    }

    if (isSent) {
        return <RedCheckbox
            checked={isChecked}
            label={props.label}
            onClick={ (e) => {
                onChangeInternalState();
            } } />;
    }
    if (isUpdate) {
        return <GreenCheckbox
            checked={isChecked}
            label={props.label}
            onClick={ (e) => {
                onChangeInternalState();
            } } />;
    }

    if (props.canBeClicked) {
        return <Checkbox
            value="checkedA"
            checked={isChecked}
            color={'primary'}
            label={props.label}
            onClick={ (e) => {
                onChangeInternalState();
            } }
        />;
    }
    return <Checkbox
        value="checkedA"
        checked={isChecked}
        color={'primary'}
        label={props.label}
    />;
};

StringOrNumberToCheckboxField.propTypes = {
    label: PropTypes.string,
    record: PropTypes.object,
    source: PropTypes.string.isRequired,
    changeState: PropTypes.func,
    canBeClicked: PropTypes.bool.isRequired,
    canBeSent: PropTypes.bool.isRequired,
};

export default StringOrNumberToCheckboxField;

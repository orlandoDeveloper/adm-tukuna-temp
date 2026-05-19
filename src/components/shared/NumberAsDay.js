import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { red } from '@material-ui/core/colors';
import { useRecordContext } from 'react-admin';
import { Checkbox, TextField } from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';

const requestOk = 'indcl.empl.ok';

const useStyles = makeStyles({
    underline: {
        '&&&:before': {
            borderBottom: 'none',
        },
        '&&:after': {
            borderBottom: 'none',
        },
    },
});
/**
 * Componente para presentar en un DataGrid - reemplaza el checkbox por defecto y lo hace interactivo con las
 * acciones (click) en el frontal
 * @param props.label etiqueta
 * @param props.record Conjunto de datos
 * @param props.source propiedad que se va a transformar
 * @param props.changeState funcion que recibe datos desde el componente padre
 * @param props.canBeClicked especifica si puede ser actualizado, requiere de personalizacion de metodo de envio de datos al endpoint
 * @returns {JSX.Element} checkbox
 * @constructor
 * TODO permitir el uso generico
 */
const NumberAsDay = (props) => {
    const record = useRecordContext(props);
    const [isRowRaw, setRowRaw] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [dayValue, setDayValue] = useState('');
    const styles = useStyles();
    useEffect(() => {
    // only one render handle
        if (!isRowRaw) {
            switch (record[props.source]) {
            case 0: setDayValue('TODOS'); break;
            case 1: setDayValue('DOMINGO'); break;
            case 2: setDayValue('LUNES'); break;
            case 3: setDayValue('MARTES'); break;
            case 4: setDayValue('MIERCODES'); break;
            case 5: setDayValue('JUEVES'); break;
            case 6: setDayValue('VIERNES'); break;
            case 7: setDayValue('SABADO'); break;
            default: console.log();
            }
            setRowRaw(true);
        }
    }, [isRowRaw, isSent, isUpdate, isSending]);

    // const onChangeInternalState = () => {
    //     const entity = props.record;
    //     props.changeState(entity);
    //     if (entity[props.source] === 'S') {
    //         entity[props.source] = 'N';
    //     } else {
    //         entity[props.source] = 'S';
    //     }
    //     /**
    //      * TODO esta parte debe ser modificada para poder usarse genericamente
    //      * Opciones: basado en el source de los propos crear un switch e ir gregando las opciones
    //      * no es muy dinamico pero es solucion rapida
    //      */
    //     const body = {
    //         empLiquidado: entity,
    //     };
    //
    //     simplePost(VITAL_CAR_PRC_GUARDAR_EMPLIQUIDADO, body).then((result) => {
    //         if (result.excepcion.id === requestOk) {
    //             setIsChecked(!isChecked);
    //             setIsUpdate(true);
    //             setIsSent(false);
    //         } else {
    //             setIsChecked(isChecked);
    //             setIsSent(true);
    //             setIsUpdate(false);
    //         }
    //     }).finally(() => {
    //         setIsSending(false);
    //     });
    // };
    //
    // if (isSending) {
    //     return <LinearProgress/>;
    // }
    //
    // if (isSent) {
    //     return <RedCheckbox
    //         checked={isChecked}
    //         onClick={ (e) => {
    //             setIsSending(true);
    //             e.stopPropagation();
    //             onChangeInternalState();
    //         } } />;
    // }
    // if (isUpdate) {
    //     return <GreenCheckbox
    //         checked={isChecked}
    //         onClick={ (e) => {
    //             setIsSending(true);
    //             e.stopPropagation();
    //             onChangeInternalState();
    //         } } />;
    // }
    //
    // if (props.canBeClicked) {
    //     return <Checkbox
    //         value="checkedA"
    //         checked={isChecked}
    //         color={'primary'}
    //         onClick={ (e) => {
    //             e.stopPropagation();
    //             setIsSending(true);
    //             onChangeInternalState();
    //         } }
    //     />;
    // }
    return <TextField value={dayValue}
        inputProps={{
            underline: {
                '&:before': {
                    borderBottom: '2px solid green',
                },
                '&:hover:not($disabled):not($focused):not($error):before': {
                    borderBottom: '2px solid blue',
                },
                '&:after': {
                    borderBottom: '3px solid purple',
                },
            },
            disabled: {},
            focused: {},
            error: {},
        }}
        onClick={() => {
            console.log('props', props);
        }
        } />;
};

NumberAsDay.propTypes = {
    label: PropTypes.string,
    record: PropTypes.object,
    source: PropTypes.string.isRequired,
    changeState: PropTypes.func,
    canBeClicked: PropTypes.bool.isRequired,
};

export default NumberAsDay;
